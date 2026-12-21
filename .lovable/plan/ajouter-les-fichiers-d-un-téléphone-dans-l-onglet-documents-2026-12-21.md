# Ajouter les fichiers d’un téléphone dans l’onglet Documents d’un SAV

## Parcours à ajouter

- Dans **SAV → Documents**, placer au-dessus de la zone de sélection existante le même bouton rouge **« Photos, vidéos ou documents depuis mon téléphone »** que celui déjà utilisé ailleurs dans les SAV.
- Réutiliser la même fenêtre avec QR code, état de connexion du téléphone, compteur de fichiers reçus et miniatures.
- Après le scan, conserver la page mobile sans connexion avec ses deux grandes actions :
  - **Prendre une photo ou une vidéo** ;
  - **Choisir un fichier**.
- Garder les envois successifs pendant 15 minutes, la limite de 30 fichiers, l’état d’envoi de chaque fichier et l’affichage en temps réel sur l’ordinateur.
- Ajouter automatiquement chaque fichier reçu à la liste des documents du SAV ouvert, sans rechargement ni nouvelle action du technicien. Les boutons existants de prévisualisation, téléchargement, impression et suppression devront fonctionner avec ces nouveaux fichiers.
- Ne modifier ni la liste des diagnostics, ni la mise en page du reste de l’onglet, ni les autres parcours utilisant ce QR.

## Formats et contrôles

- Photos : JPG, PNG et WebP, 5 Mo maximum par fichier.
- Vidéos : MP4, MOV et WebM, 50 Mo maximum par fichier.
- Documents : PDF, DOC, DOCX et TXT, 10 Mo maximum par fichier.
- Afficher sur le téléphone les formats et limites, avec un message précis en cas de format refusé, de fichier trop lourd ou d’échec d’envoi.
- Utiliser une icône vidéo ou document lorsqu’une miniature d’image n’est pas possible, sans changer la présentation des cartes existantes.
- Contrôler les formats et tailles à la fois sur le téléphone et dans la fonction serveur.

## Détails techniques

- Ajouter à `PhoneUploadButton` un mode facultatif lié à un `savCaseId`, afin de créer une session mobile destinée à ce seul dossier.
- Pour ce mode, faire vérifier par `mobile-sav-upload` que le dossier appartient bien au magasin de la session, puis enregistrer les fichiers dans `sav-attachments`, sous le chemin du magasin et du SAV.
- Conserver le stockage et les règles actuels pour la création de SAV et le retour de matériel prêté ; le retour de prêt reste notamment limité aux photos.
- Dans `SAVDocuments`, transformer les chemins reçus en pièces jointes existantes du dossier, enregistrer `sav_cases.attachments`, dédupliquer les notifications temps réel et mettre à jour immédiatement l’état local.
- Étendre les règles partagées de `mobileDocs.ts` avec un mode « documents du SAV », sans élargir les formats des autres usages.
- Aucun nouveau tableau de données ni changement de structure de base n’est nécessaire.

## Vérifications

- Ajouter des tests pour les formats acceptés, les tailles limites et la déduplication des fichiers reçus.
- Vérifier dans le navigateur le parcours complet avec une photo, une vidéo et un PDF : scan, envoi mobile, apparition en direct, prévisualisation et téléchargement depuis le SAV.
- Vérifier qu’un lien expiré ou invalide reste refusé et qu’un fichier d’un autre magasin ne peut pas être ciblé.
- Exécuter les tests, la compilation et le contrôle de types, puis déployer la fonction `mobile-sav-upload`.
