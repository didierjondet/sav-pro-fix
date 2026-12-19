# Nouveau SAV depuis l'historique produit et changement de statut rapide

## Ce que j'ai constaté

**Fenêtre « Nouveau SAV pour ce produit »**
- Elle ne reçoit rien de la fiche en cours : le client déjà choisi ou saisi dans le formulaire n'est pas transmis, elle ne connaît que le client de l'ancien dossier.
- « Autre client » est une simple liste déroulante, sans recherche, rangée par date de création (les plus récents d'abord) et non par nom.

**Changement de statut depuis une carte SAV**
- À chaque changement, le logiciel enchaîne une dizaine d'allers-retours avec le serveur, l'un après l'autre (relecture du dossier, du statut, du profil, pièces, commandes, historique, journal), puis recharge toute la liste des SAV. La carte ne change qu'à la toute fin : c'est la latence.
- Je n'ai pas pu retrouver le texte exact des cartes rouges (aucune erreur enregistrée de mon côté). Le correctif affichera un message clair et je vérifierai la cause pendant les essais.

## Ce qui va changer

### 1. Le client déjà rempli est conservé
- Depuis le formulaire de création (version complète et version simplifiée), la fenêtre proposera en premier, déjà coché : **« Client de la fiche en cours — Nom Prénom »**.
- Si c'est un client existant, il est rattaché directement. Si c'est un nouveau client saisi à la main, il est créé au moment de valider, avec le même contrôle de doublons que d'habitude.
- Les choix « Même client que l'ancien dossier », « Autre client » et « Sans client » restent disponibles.
- Même comportement quand on passe par « Voir l'historique » puis le bouton d'une ligne.

### 2. Recherche de client par nom ou téléphone
- « Autre client » devient un champ de recherche : on tape un nom, un prénom ou un numéro de téléphone (avec ou sans espaces), les résultats s'affichent au fur et à mesure.
- Les résultats sont classés par ordre alphabétique (nom puis prénom), avec le téléphone affiché à côté.

### 3. Changement de statut quasi instantané
- La carte change de statut **immédiatement** au clic.
- Un seul envoi au serveur est attendu ; l'historique, le journal et la synchronisation des commandes se font ensuite en arrière-plan, sans bloquer l'écran.
- La liste complète n'est plus rechargée après chaque changement.
- En cas d'échec, la carte revient à son ancien statut et un message explique la raison.
- Les règles actuelles ne changent pas : clôture, annulation, libération du stock, pièces commandées.

## Détails techniques
- `ProductHistoryBanner` et `ProductHistoryDrawer` : nouvelle prop facultative `currentCustomer` (`{ id? , firstName, lastName, phone, email, address }`), fournie par `SAVForm` et `SAVWizardDialog` ; transmise à `NewSAVFromProductDialog`.
- `NewSAVFromProductDialog` : mode `current` ajouté ; création du client via `useCustomers.createCustomer` si pas d'`id` ; liste déroulante remplacée par un champ de recherche (Command/Popover) sur `useAllCustomers`, filtre nom/prénom/téléphone normalisé, tri alphabétique local (`localeCompare('fr')`).
- `useSAVCases.updateCaseStatus` : mise à jour optimiste du cache `['sav-cases', shopId]` avec retour arrière ; statut précédent, `closure_history` et `shop_id` lus dans le cache ; statut final lu via les statuts du magasin déjà chargés ; nom de l'utilisateur pris dans le profil déjà chargé ; seul l'`update sav_cases` est attendu ; `sav_status_history`, journal d'audit et synchro `order_items` lancés ensuite en parallèle sans attente ; suppression du `refetch()` complet (le temps réel et la relecture périodique restent).
- Test ajouté pour la règle de recherche/tri des clients.
- Aucune modification de la base.
