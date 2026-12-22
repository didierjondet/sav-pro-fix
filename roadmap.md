# Roadmap

- [x] Impression SAV : magasin seul sans client, bandeaux client/magasin distincts, reformulation de panne ultra-concise ; tests et exemples imprimés vérifiés, IA déployée (parcours connecté non vérifiable sur ce projet).

- [x] Remplacer les anciennes adresses officielles de contact Fixway par fixwaypro@gmail.com sur le site et les formulaires, sans changer les comptes de connexion.

- [ ] Parcours devis : temps réel (publication quotes), statut/pastille acceptés, impression à la transformation en SAV (plan approuvé, en cours)
- [ ] Règle de suppression des magasins inactifs : régler la valeur 90 jours en base (requête annulée précédemment ; UI + fonction déjà écrites)
- [x] Stripe : nettoyer doublons packs SMS (désactiver 10€/70, 40€/250, 35€/500)
- [x] Stripe : colonne sms_packages.stripe_price_id + création produits/prix Stripe pour les 5 packs
- [x] Stripe : fonction sync-stripe-product (Super Admin → Stripe, temps réel)
- [x] Stripe : purchase-sms-package utilise stripe_price_id
- [x] Stripe : appel de la réplication depuis SubscriptionPlansManager et gestionnaire packs SMS

- [x] Saisie d'un SAV depuis le smartphone (QR, formulaire mobile, lecture IA des codes, impression sur ordinateur)
- [x] Feuille de clôture : grand encadré rouge prêt non rendu (matériel, caution, photos) + coupures de page propres
- [x] Retour de prêt : photos ordi + téléphone (bouton rouge QR), servant de référence au prêt suivant
- [x] QR de retour de prêt sur le document de restitution (page publique /pret/retour/:token, sans connexion)
- [x] Questionnaire d'accueil + « qu'est-ce qui vous bloque » enregistrés par magasin
- [x] Super Admin : page Inscriptions & conversion (entonnoir, réponses, export)
- [ ] Relances e-mail J+1/J+3/J+7 — bloqué : clé du fournisseur d'e-mail (Brevo refusée 401)
- [ ] Démarrage simplifié (SAV d'exemple, vue simplifiée par défaut) — à valider avec l'utilisateur
- [x] Nom de magasin unique (base + écrans)
- [x] Étapes du bot mises à jour en direct + validation manuelle par le rond
- [x] Choix d'activité à la création + mode découverte (exemples fictifs) + passage à la vraie boutique
- [x] Avertissement rouge d'inactivité repoussé après le mode découverte
- [ ] Devis et rendez-vous d'exemple dans le mode découverte (à faire si souhaité)

- [x] Documents SAV : QR mobile, photos/vidéos/documents, réception sans doublon ; tests et parcours navigateur avec données simulées validés, fonction déployée. Parcours réel connecté non vérifiable (session indisponible pour ce Supabase externe).
