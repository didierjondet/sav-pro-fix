# Tests téléphones : QR du rapport, alerte « site à risque », application de test installée par câble

## 1. QR code du rapport qui ne mène nulle part
Constat vérifié : Fixway reçoit bien les rapports (dernier le 27/11) avec un lien public `https://fixway.fr/diag/<code>` et la page publique existe.
Le document imprimé est fabriqué par DiagStation (logiciel installé sur l'ordinateur), pas par Fixway.
- Étape 1 : vérifier ce que contient le QR (scanner un rapport, ou lire le code de DiagStation) — cause la plus probable : le QR pointe vers une adresse locale de l'ordinateur ou est créé avant que Fixway ait renvoyé le lien.
- Correctif DiagStation : générer le QR uniquement avec le lien renvoyé par Fixway ; sinon, ne pas afficher de QR.
- Correctif Fixway : la page publique affiche un message clair si le rapport n'existe pas, au lieu d'une page vide.

## 2. Alerte « site à risque » à l'export
- Étape 1 : identifier quel navigateur/antivirus affiche l'alerte (Chrome « téléchargement dangereux », Windows SmartScreen, ou page d'avertissement).
- Causes probables : export ouvert en adresse temporaire « blob » ou http, ou fichier DiagStation non signé.
- Correctif Fixway : export du rapport servi en vrai fichier PDF téléchargé depuis fixway.fr (https), nom de fichier propre.
- Correctif DiagStation : signature du logiciel Windows (certificat de signature de code) et notarisation Apple pour Mac — supprime les alertes « logiciel non reconnu ». Coût : certificat Windows ~200–400 €/an, compte Apple Developer 99 €/an.

## 3. Application de test installée automatiquement (façon Piceasoft)
Ce que fait Piceasoft :
- Android : DiagStation installe déjà l'application par câble (ADB) — on peut aller plus loin : test écran tactile complet (grille à colorier), boutons volume/power, caméras avant/arrière, flash, vibreur, capteurs, NFC, empreinte.
- iPhone : Apple interdit l'installation hors App Store sauf avec un certificat. Piceasoft utilise un certificat d'entreprise ou un profil de développeur : le téléphone demande « faire confiance au développeur » — c'est le « certificat accepté ».
Proposition iPhone :
- Créer une petite application iOS de test (écran tactile complet, boutons, caméras, micro/HP, capteurs, Face ID/Touch ID via la demande d'authentification système).
- Installation depuis DiagStation par câble, signée avec un compte Apple Developer (99 €/an, jusqu'à 100 iPhone enregistrés par an) ou Apple Developer Enterprise (réservé aux grandes entreprises, accès difficile). Alternative durable : publier l'app sur l'App Store (gratuite, téléchargement via QR).
- Limite Face ID : une application peut seulement vérifier que Face ID fonctionne (réussite/échec de l'authentification), pas tester les composants matériels un par un — Piceasoft lit en plus des journaux système via le câble, ce qui demande un travail important côté DiagStation.

Ce chantier concerne surtout DiagStation (projet séparé). Côté Fixway : recevoir et afficher les nouveaux tests (écran, boutons, caméras, Face ID) dans le rapport et la liste Diags.

## Ordre proposé
1. Vérifier le QR et l'alerte (diagnostic), corriger côté Fixway ce qui en dépend.
2. Rédiger la fiche technique pour DiagStation (QR, signature des installateurs).
3. Étendre l'app Android (écran complet, boutons, caméras).
4. App iPhone signée installée par câble (après choix du compte Apple).

## Détails techniques
- Lien public : `src/lib/diagnostics.ts`, `diagnostics-ingest` renvoie `url` ; QR DiagStation doit utiliser cette réponse.
- Page `/diag/:token` (`PublicDiagnostic`) : état « rapport introuvable ».
- Nouveaux champs de tests transmis dans `payload` (aucune modification de schéma nécessaire, `failed_tests` + `payload` jsonb).
- iOS : installation par câble via libimobiledevice/ideviceinstaller depuis DiagStation, IPA signée (provisioning ad hoc) ; LocalAuthentication pour Face ID.
