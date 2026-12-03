# Manettes d'Agde absentes du menu Tests

## Constat
- Les 10 manettes du lundi 30 novembre sont bien enregistrées chez Easycash Agde : SAV 2026-11-30-006 à 2026-11-30-015 (type interne, en attente).
- Chacun de ces SAV contient bien son test manette.
- Elles ont été testées depuis la création de SAV, avant l'arrivée du menu Tests. À l'époque, le test était enregistré seulement dans le SAV.
- Le menu Tests → Manettes ne lit que la nouvelle liste des tests, qui est vide pour Agde. Elles n'y apparaissent donc pas.

## Correction proposée
1. Reprendre une fois tous les tests manettes déjà enregistrés dans des SAV, pour tous les magasins, et les ajouter dans Tests → Manettes, déjà rattachés à leur SAV (badge du numéro de SAV, « Ouvrir le SAV », réimpression).
2. Garder la date d'origine du SAV, ainsi que la marque, le modèle et le numéro de série.
3. Ne rien créer en double : un SAV déjà rattaché à un test n'est pas repris.
4. Les SAV eux-mêmes ne sont pas modifiés.

## Détails techniques
- Migration : INSERT INTO controller_tests (shop_id, created_by, brand, model, serial, report, sav_case_id, created_at) SELECT depuis sav_cases où le test manette (clé controller_test) est présent, et NOT EXISTS controller_tests.sav_case_id = sav_cases.id.
- Vérification : compter les tests d'Agde (10 attendus) puis ouvrir Tests → Manettes.
