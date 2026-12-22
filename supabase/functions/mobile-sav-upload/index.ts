import { z } from "npm:zod@3";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { getValidMobileSession } from "../_shared/mobileSavSession.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Miroir de src/lib/mobileDocs.ts
const MB = 1024 * 1024;
const ALLOWED: Record<string, { ext: string; max: number }> = {
  "image/jpeg": { ext: "jpg", max: 5 * MB },
  "image/png": { ext: "png", max: 5 * MB },
  "image/webp": { ext: "webp", max: 5 * MB },
  "application/pdf": { ext: "pdf", max: 10 * MB },
};

const DOCUMENTS: typeof ALLOWED = {
  ...ALLOWED,
  "video/mp4": { ext: "mp4", max: 50 * MB },
  "video/quicktime": { ext: "mov", max: 50 * MB },
  "video/webm": { ext: "webm", max: 50 * MB },
  "application/msword": { ext: "doc", max: 10 * MB },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { ext: "docx", max: 10 * MB },
  "text/plain": { ext: "txt", max: 10 * MB },
};
const BodySchema = z.object({
  token: z.string().regex(/^[a-f0-9]{20,64}$/).optional(),
  loan_token: z.string().min(1).max(128).optional(),
  file: z.string().max(71 * MB).optional(),
  image: z.string().max(71 * MB).optional(),
  append: z.boolean().optional(),
  name: z.string().max(255).optional(),
}).refine((b) => !!(b.token || b.loan_token) && !!(b.file || b.image));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    if (req.method !== "POST") return json({ error: "Méthode non acceptée" }, 405);
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Données d’envoi invalides" }, 400);
    const body = parsed.data;
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    // Retour de prêt (QR du document de restitution) : jeton propre au prêt
    let loanShop: string | null = null;
    if (typeof body?.loan_token === "string") {
      const { data } = await admin.rpc("loaner_return_shop", { p_token: body.loan_token });
      loanShop = (data as string) || null;
      if (!loanShop) return json({ error: "Lien invalide ou matériel déjà restitué" }, 403);
    }
    const session = loanShop ? null : await getValidMobileSession(body?.token);
    if (!loanShop && !session) return json({ error: "Lien expiré ou invalide" }, 403);

    let targetId: string | null = null;
    let sessionPayload: Record<string, unknown> = {};
    if (session) {
      const { data: row, error } = await admin.from("mobile_sav_sessions").select("payload").eq("id", session.id).single();
      if (error) return json({ error: "Session indisponible" }, 500);
      sessionPayload = row?.payload && typeof row.payload === "object" ? row.payload : {};
      if (sessionPayload.document_sav_id) {
        const id = z.string().uuid().safeParse(sessionPayload.document_sav_id);
        if (!id.success || !body.append) return json({ error: "Destination invalide" }, 403);
        const { data: sav } = await admin.from("sav_cases").select("id").eq("id", id.data).eq("shop_id", session.shop_id).maybeSingle();
        if (!sav) return json({ error: "Destination invalide" }, 403);
        targetId = sav.id;
      }
      if (body.append && Array.isArray(sessionPayload.photos) && sessionPayload.photos.length >= 30)
        return json({ error: "30 fichiers maximum" }, 400);
    }
    const raw = typeof body?.file === "string" ? body.file : body?.image;
    const m = typeof raw === "string" ? raw.match(/^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/]*={0,2})$/) : null;
    const rule = m ? (targetId ? DOCUMENTS : ALLOWED)[m[1]] : undefined;
    if (loanShop && m?.[1] === "application/pdf") return json({ error: "Photos uniquement" }, 400);
    if (!m || !rule) return json({ error: targetId ? "Format non accepté (photo, vidéo ou document)" : "Format non accepté (JPG, PNG, WebP ou PDF)" }, 400);
    // Évite les tableaux intermédiaires pour les vidéos jusqu’à 50 Mo.
    let decoded: string;
    try { decoded = atob(m[2]); } catch { return json({ error: "Fichier invalide" }, 400); }
    if (!decoded.length) return json({ error: "Fichier vide" }, 400);
    const bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
    if (bytes.length > rule.max) return json({ error: m[1].startsWith("video/") ? "Vidéo trop lourde (50 Mo max)" : m[1].startsWith("image/") ? "Image trop lourde (5 Mo max)" : "Document trop lourd (10 Mo max)" }, 400);

    if (loanShop) {
      const p = `${loanShop}/loaner-return_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${rule.ext}`;
      const { error } = await admin.storage.from("part-attachments").upload(p, bytes, { contentType: m[1] });
      if (error) { console.error("[mobile-sav-upload]", error); return json({ error: "Envoi du fichier impossible" }, 500); }
      return json({ path: `sav:${p}` });
    }
    const path = `${session!.shop_id}/${targetId ? targetId + "/" : ""}sav-mobile_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${rule.ext}`;
    const bucket = targetId ? "sav-attachments" : "part-attachments";
    const { error } = await admin.storage.from(bucket).upload(path, bytes, { contentType: m[1] });
    if (error) { console.error("[mobile-sav-upload]", error); return json({ error: "Envoi du fichier impossible" }, 500); }

    // Mode « documents » : on ajoute le fichier à la session pour que l'ordinateur le reçoive en direct
    if (body?.append === true) {
      // Compare-and-swap pour ne pas perdre un fichier si deux téléphones envoient simultanément.
      let saved = false;
      for (let attempt = 0; attempt < 5; attempt++) {
        const { data: row, error: readError } = await admin.from("mobile_sav_sessions").select("payload").eq("id", session!.id).single();
        if (readError) break;
        const payload = row.payload || {};
        const photos = Array.isArray(payload.photos) ? payload.photos : [];
        if (photos.length >= 30) break;
        let update = admin.from("mobile_sav_sessions")
          .update({ payload: { ...payload, photos: [...photos, path] } })
          .eq("id", session!.id).gt("expires_at", new Date().toISOString()).in("status", ["waiting", "connected"]);
        update = row.payload === null ? update.is("payload", null) : update.eq("payload", JSON.stringify(row.payload));
        const { data, error: updateError } = await update.select("id");
        if (updateError) break;
        if (data?.length) { saved = true; break; }
      }
      if (!saved) {
        await admin.storage.from(bucket).remove([path]);
        return json({ error: "Envoi non enregistré (session pleine ou occupée). Réessayez." }, 409);
      }
    }
    return json({ path });
  } catch (e: any) {
    console.error("[mobile-sav-upload]", e);
    return json({ error: e?.message || "Erreur inconnue" }, 500);
  }
});
