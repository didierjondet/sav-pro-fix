-- Performance : les contrôles d'accès (magasin de l'utilisateur, super admin, utilisateur connecté)
-- étaient recalculés pour CHAQUE ligne lue. On les enveloppe dans (SELECT ...) pour qu'ils
-- soient calculés une seule fois par requête. Les règles d'accès restent strictement identiques.
CREATE OR REPLACE FUNCTION pg_temp.wrap_rls_calls(t text) RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE f text;
BEGIN
  IF t IS NULL THEN RETURN NULL; END IF;
  -- Remettre à plat les appels déjà enveloppés (évite un double enveloppement)
  t := regexp_replace(t, '\(\s*SELECT\s+auth\.uid\(\)\s+AS\s+uid\s*\)', 'auth.uid()', 'gi');
  FOREACH f IN ARRAY ARRAY['get_current_user_shop_id','is_super_admin','is_shop_admin'] LOOP
    t := regexp_replace(t, '\(\s*SELECT\s+(public\.)?' || f || '\(\)\s+AS\s+' || f || '\s*\)', f || '()', 'gi');
  END LOOP;
  -- Envelopper tous les appels sans argument
  t := regexp_replace(t, '\m(public\.)?(get_current_user_shop_id|is_super_admin|is_shop_admin)\(\)', '(SELECT public.\2())', 'g');
  t := regexp_replace(t, '\mauth\.uid\(\)', '(SELECT auth.uid())', 'g');
  RETURN t;
END;
$fn$;

DO $$
DECLARE r record; q text; w text; stmt text;
BEGIN
  FOR r IN
    SELECT tablename, policyname, qual, with_check
    FROM pg_policies WHERE schemaname = 'public'
  LOOP
    q := pg_temp.wrap_rls_calls(r.qual);
    w := pg_temp.wrap_rls_calls(r.with_check);
    IF q IS NOT DISTINCT FROM r.qual AND w IS NOT DISTINCT FROM r.with_check THEN
      CONTINUE;
    END IF;
    stmt := format('ALTER POLICY %I ON public.%I', r.policyname, r.tablename);
    IF q IS NOT NULL THEN stmt := stmt || ' USING (' || q || ')'; END IF;
    IF w IS NOT NULL THEN stmt := stmt || ' WITH CHECK (' || w || ')'; END IF;
    EXECUTE stmt;
  END LOOP;
END $$;

DROP FUNCTION pg_temp.wrap_rls_calls(text);