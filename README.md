# Ball Star Prof (MesAppsEPS Prof)
Interface professeur de Ball Star, le challenge XP des sports de raquette et de combat.

Dépôt conseillé : `BallStar_Prof` → https://vinztoc.github.io/BallStar_Prof/ (même domaine que MesAppsEPS Prof : base locale « MesAppsEPS » partagée).

## Fonctions
1. **Réglages du jeu** (seul endroit où ils se modifient) : XP par match joué, victoire, bonus BallStar validé (et nombre maximum compté par match), bonus d'écart (3 paliers), seuils Argent / Or / Platine / Diamant / Star (v1.13), défis spéciaux (titre, description avec {n}, paliers 1★ / 2★ / 3★ ; ajout de défis jusqu'à 12, en choisissant la mesure : victoires d'affilée, adversaires différents, bonus validés, matchs joués, victoires avec le plus gros écart, matchs d'affilée avec un bonus, victoires au total, matchs observés — chaque défi ajouté a un avatar généré), seuils des 4 avatars légendaires (sur 3 étoiles × nombre de défis), bonus BallStar par activité (8 APSA, 10 bonus chacune par défaut), bonus imposé à la classe.
2. **Fichier de réglages pour les élèves** : `BallStar_Reglages_<code>.xlsx`. Il porte un code de contrôle : l'appli élève refuse un fichier modifié à la main.
3. **Import des fichiers élèves** (`NOM_Prenom_Classe_BallStar.xlsx`, plusieurs à la fois) : rattachement par nom, prénom et classe à la liste de MesAppsEPS Prof, sans doublon. Option « Créer les élèves absents ».
4. **Suivi de la classe** : classement, niveau, XP, matchs, V–D, bonus BallStar validés, étoiles de défis (sur 3 × nombre de défis), matchs confirmés.
5. **Fiche élève** (avec la façon dont chaque match a été saisi : direct ou après le match) : courbe d'XP avec les seuils de niveau, défis et leurs étoiles, observables, détail des matchs, suppression d'un match.
6. **Exports** : bilan de classe (.xlsx, feuilles Bilan et Matchs) et données Ball Star au format MesAppsEPS Prof.

## Équité du jeu
- L'XP affichée ici est **toujours recalculée avec les réglages du professeur** à partir des scores et des observables. Changer un barème ou trafiquer l'XP côté élève ne change rien au classement.
- **⚠ XP** : l'XP calculée par l'appli de l'élève diffère (fichier de réglages non importé, ou données modifiées).
- **✔ confirmé** : l'adversaire a enregistré le même match (même jour, score inversé). **≠ contesté** : il a enregistré un autre score contre cet élève ce jour-là.

## Fichiers
`index.html`, `ballstar-prof.js`, `prof.css`, `ballstar.css`, `bs-rules.js` (règles communes, **identique** dans BallStar_Eleves), `bs-art.js`, `bs-xlsx.js`, `eps-core.js` v2.3, `version.js`, `sw.js`, `manifest.webmanifest`, `icons/`.

## Mise à jour
`APP_VERSION` dans `version.js` et `VERSION` dans `sw.js`. Si les règles changent, recopier `bs-rules.js` dans les deux dépôts.

## Ajout au portail prof
Dans `apps.json` de `MesAppsEPS_Prof` (et copier `icons/icon-192-BallStar-Prof.png` dans `icons/` du portail) :
```json
{"id":"ballstar","nom":"Ball Star Prof","desc":"Réglages du challenge Ball Star, import des fichiers élèves et suivi de la progression","url":"https://vinztoc.github.io/BallStar_Prof/","icon":"icons/icon-192-BallStar-Prof.png","emoji":"⭐","couleur":"#ffe14a,#8f5bff","categorie":"Performances"}
```

## Installation
À l'ouverture, l'appli propose de s'installer sur l'ordinateur ou la tablette si ce n'est pas déjà fait (`bs-install.js`, commun aux deux applis).

## Matchs observés (v1.5)
- Les lignes « Observation » (élève observateur) rapportent l'XP d'observateur (réglable : par match observé, par bonus noté) et ne comptent pas comme des matchs joués.
- Le match observé est attribué aux deux joueurs : par le QR code qu'ils ont scanné, ou automatiquement depuis le fichier de l'observateur s'ils ne l'ont pas fait (sans doublon grâce à l'identifiant du match).
- Tableau de classe : colonne « 👀 Observés » ; fiche élève : tableau des matchs observés ; bilan exporté : feuille « Observations ».

## Envoi vers Nuage
Retiré en v1.8 (l'envoi direct ne fonctionnait pas avec le serveur académique). Un ancien lien Nuage resté dans les réglages est effacé automatiquement. Les élèves passent par l'ENT NEO (lien NEO Pocket dans leur Bilan).

## Compatibilité des fichiers de réglages (v2.2 élève / v1.7 prof)
- Le code de contrôle « R2 » est calculé sur le contenu du fichier : un fichier de réglages reste valable d'une version à l'autre.
- Le fichier contient aussi l'ancien code, pour les applis élèves pas encore mises à jour.
- Les deux applis utilisent désormais la dernière version dès qu'il y a du réseau (service worker « réseau d'abord »).

## Échanges par QR code avec l'appli élève (v1.9, comme les autres applis)
- Réglages → « 📱 QR code des réglages pour les élèves » (QR « EPS-BS1 », code texte à copier en secours ; au-delà de 2 800 caractères, utiliser le fichier .xlsx).
- Import → « 📷 Scanner le bilan d'un élève » (QR « EPS-BB1 ») : élève reconnu par nom, prénom et classe (ajouté s'il est absent), aperçu des matchs avec l'XP recalculée, « Enregistrer et scanner le suivant ». Aucun doublon : un match reçu par QR puis par le fichier .xlsx de l'élève n'est compté qu'une fois.

## Interface (v1.10)
- En haut de page : « 👥 Charger la liste depuis MesAppsEPS » (relit la liste d'élèves de MesAppsEPS Prof, même base locale dans ce navigateur) et « ↩ Retour MesAppsEPS ». Le chargement d'un fichier de liste a été retiré de l'onglet Import.
- Classe : « 📊 Télécharger le bilan de classe (.xlsx) » (feuilles Bilan, Matchs, Observations ; feuille de partage sur iPhone / iPad si l'appli est installée).
- Réglages : « Télécharger le fichier de réglages » / « Importer un fichier de réglages ».

## Matchs corrigés (v1.11)
Quand un élève corrige un match (colonne « Modifié »), la version la plus récente remplace l'ancienne, qu'elle arrive par fichier .xlsx ou par bilan QR code.

## Sauvegarde automatique (v1.12)
Même principe que les autres applis prof (Gestion AS…) : le dossier de sauvegarde est celui choisi dans MesAppsEPS Prof (base « MesAppsEPS_cfg », clé « dossier ») ; on peut aussi le choisir ou le changer depuis Ball Star Prof.
- Écriture à chaque changement (import, QR code, suppression), vérification toutes les 30 s (réglages compris) et à la fermeture ; rien n'est écrit si rien n'a changé.
- Fichiers : `BallStar_Prof_sauvegarde_auto.xlsx` (matchs, format MesAppsEPS, réimportable), `BallStar_Prof_sauvegarde_AAAA-MM-JJ.xlsx` (7 derniers jours), `BallStar_Prof_reglages_auto.xlsx` (réglages, à réimporter par Réglages → « Importer un fichier de réglages »).
- État affiché en permanence sous l'en-tête (pastille cliquable) et dans la carte « 💾 Sauvegarde automatique » de l'onglet Classe.
- Ordinateur uniquement (Chrome / Edge) : sur tablette ou téléphone, le navigateur ne permet pas d'écrire dans un dossier.
