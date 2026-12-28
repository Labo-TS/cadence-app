# Cadence

« Cadence » est le suivi de muscu à la maison, outil personnel de Tom (étudiant en L3 STAPS entraînement sportif). Répondre en français, avec des mots simples, et le guider pas à pas pour les installations. Pour une décision de cadrage, lui poser des questions interactives.

## Principe
Outil léger : ne pas tout tracer ni tout programmer. La muscu est suivie série par série, la course se fait au ressenti.

## Fichiers
- `index.html` : toute l'appli (HTML, CSS et JS dans un seul fichier, sans dépendance). Écrans Semaine, Séance, Programme, Progression.
- `logo.svg` : logo choisi par Tom, un C en sept morceaux pour les sept jours (six verts, un turquoise). Il sert à l'icône (`icone-180.png`, `icone-512.png`), à l'écran de lancement (`lancement-iphone14.png`) et en haut de l'écran Semaine. `favicon.ico` et `favicon-64.png` : onglet du navigateur.
- `manifest.webmanifest` : installation en plein écran. Si l'icône change, augmenter le `?v=` dans `index.html` et ici.
- `widget-test.js` : widget iPhone avec de fausses séances. Aperçu correct sur l'iPhone 14 de Tom ; rangée de carrés à recentrer, icônes à ajouter.
- `garmin-test.js` : lecture des 3 dernières courses. Test réussi sur son iPhone.

## Décisions prises par Tom
- Couleurs 60 % noir, 30 % gris, 10 % accent : vert `#2ECC71` pour la muscu, turquoise `#22C7D6` pour la course.
- Widget : 7 carrés, du lundi au dimanche. Gris = rien, contour vert = muscu prévue, vert plein = muscu faite, turquoise plein = course faite, carré partagé en deux si les deux le même jour.
- Widget sur iPhone seulement : le widget sur Mac échoue (« connexion à l'iPhone impossible »). Sur Mac, l'outil s'ouvre depuis le Dock.
- 3 séances par semaine (Haut, Bas, Corps entier), chaque grand groupe travaillé 2 fois, jours choisis chaque semaine.
- 12 semaines : 4 d'endurance musculaire, puis 8 d'hypertrophie.
- Validation série par série avec minuteur de repos. Un RPE de 0 à 10 par séance, muscu et course.
- Séance manquée : Tom choisit de la reporter ou de la sauter.
- Courses jamais planifiées : importées de Garmin, Tom ajoute seulement son RPE.
- Conseils tirés de ses cours, auteur cité, à appliquer, modifier ou ignorer.
- Matériel : deux haltères réglables de 4 à 41,5 kg par 1,5 kg, élastiques, poids du corps. Ni banc ni barre de traction.
- Hébergement : GitHub Pages, depuis le dépôt public `Labo-TS/cadence-app` (branche `main`, dossier racine).
- Style sobre façon Apple : police du système, grands titres, barre du bas en icônes, fenêtres qui montent du bas et se ferment en glissant.
- Séance en liste : l'exercice en cours est ouvert, les autres sont repliés, le suivant s'ouvre tout seul.
- Connexion par e-mail et mot de passe. Tom saisit lui-même son mot de passe : ne jamais le lui demander.
- Refonte du visuel terminée : base, Séance, Semaine, Programme et Progression.

## Choix de Claude, à faire confirmer
- Les exercices de chaque séance. Aucun n'utilise encore les élastiques.
- Endurance : 15 à 20 reps, 45 s de repos (absent de ses cours). Hypertrophie : 8 à 12 reps (dans ses cours), 90 s de repos.
- Séries par semaine : 2, 3, 3, 2 puis 3, 3, 4, 2 puis 3, 4, 4, 2 (la dernière de chaque bloc est allégée).

## Règles de conseil (déjà codées)
- Monter d'abord les reps, puis la charge d'un cran. Si le cran dépasse 10 %, gagner 3 reps de plus avant de charger.
- RPE de 9 ou plus : garder la cible. Semaine allégée : aucun conseil.
- Deux séances de suite sous le minimum : un cran de moins.
- Changement de phase : charge estimée avec Epley (hors de ses cours, le signaler).
- Alertes : monotonie > 2 (Foster 2001), ratio charge aiguë / chronique > 1,5 (semaine passée / moyenne des 3 précédentes).

## Architecture
- Page sur GitHub Pages, données dans Supabase : projet « Cadence » (`xfcsugixksvpkpzvkako`, Paris, offre gratuite). Ne jamais toucher aux autres projets Supabase de Tom.
- Dépôt public : seule la clé « publishable » figure dans la page. Jamais de clé secrète ni d'adresse e-mail.
- Tables, avec règles RLS (chacun ne lit que ses lignes, rien sans connexion) : `etat` (tout l'objet `S`, une ligne par personne, `version` augmentée par la base), `sauvegardes` (l'état d'avant la première modification du jour, gardé 30 jours, écrit par la base seule), `courses` (courses Garmin, clé `user_id` + `garmin_id` contre les doublons ; pas encore utilisée).
- Synchronisation dans `index.html` : l'appli travaille toujours sur la copie de l'appareil (`localStorage`), puis envoie. L'envoi est refusé si la `version` a changé ; `fusion3` garde alors les changements des deux côtés, à partir du dernier état commun (`cadence-base`). `S` et `base` ne doivent jamais partager un objet.
- Prévu : le widget Scriptable lit la semaine dans Supabase, récupère les courses Garmin et les envoie à Supabase.
- Un projet gratuit est mis en pause après 7 jours presque sans activité : quelques requêtes par jour suffisent d'habitude. Supabase prévient par e-mail environ une semaine avant, et le projet se relance à la main.
- iOS décide du rythme de rafraîchissement du widget.

## Garmin (Personal API, lecture seule)
- Jeton : `POST https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token`, en-tête `Authorization: ApiKey <clé>`. Réponse en texte brut, valable 24 h.
- Courses : `GET /activitylist-service/activities/search/activities?start=0&limit=3&activityType=running`, en-tête `Authorization: Bearer <jeton>`. Champs utilisés : `startTimeLocal`, `duration` (s), `distance` (m).
- La clé est dans le trousseau de Scriptable (`garmin_cle_perso`) et dure un an au plus. Ne jamais la demander, l'afficher, l'écrire dans un fichier ou la publier sur GitHub.

## État actuel
- En ligne : https://labo-ts.github.io/cadence-app/. Un envoi sur `main` met la page à jour en quelques minutes.
- Installé sur l'écran d'accueil de l'iPhone de Tom, le nom « Cadence » s'affiche sous l'icône.
- Connexion et synchronisation en ligne, testées avec la vraie base et un compte d'essai supprimé ensuite. Le compte de Tom reste à créer dans Supabase, puis les inscriptions à fermer.
- Clé `localStorage` : `muscu-essai-v1`, objet `S`. Sans connexion, l'appli affiche des séances inventées, annoncées comme un exemple.
- Tous les écrans sont refaits et testés dans Chrome au format iPhone. Tom confirme que tout marche sur son iPhone (28 décembre 2026), pas encore essayé pendant une vraie séance.
- Progression : pour les exercices en reps, la comparaison reste dans une même phase (la cible baisse en hypertrophie, ce n'est pas une régression).
- Échelle RPE (`creerEchelleRPE`, reprise d'une autre appli de Tom) : barre verticale à glisser, 0 en bas, 10 en haut. Ne pas changer les mots, les couleurs (vert à rouge foncé, seule exception aux couleurs de Cadence), les notes entières, ni « Valider » éteint au départ. La séance ou la course est enregistrée d'abord, la note vient dans une deuxième fenêtre avec « Noter plus tard ».
- Clavier de l'iPhone : la partie visible rétrécit et glisse. `caler()` colle la fenêtre dessus (`visualViewport`, événements `resize` et `scroll`). Ne jamais la décaler d'une hauteur calculée à la main.
- Fenêtres à remplir (celles qui ont un champ) : une carte au milieu de l'écran, demandé par Tom pour « J'ai couru ». Les autres montent du bas. Durée et distance se règlent avec − et +, sans clavier.
- Un RPE manquant ne compte pas comme 0 : la monotonie et le ratio n'affichent pas de chiffre tant qu'il n'est pas noté.
- Kilos, reps et secondes ne se mélangent jamais (`fam()`) : si le matériel d'un exercice change de mesure, sa cible et sa courbe repartent.
- Supprimer une séance demande confirmation et remet les cibles qu'elle avait changées (`cible.log`, `l.avant`).
- Haltères au maximum (41,5 kg) : conseiller la descente lente, puis une variante plus dure (choix de Claude, à faire confirmer).
- Graphiques : vert et turquoise sont proches quand ils se touchent, donc toujours ajouter une icône et un chiffre.

## Prochaines étapes
1. Créer le compte de Tom, fermer les inscriptions, se connecter sur l'iPhone et le Mac.
2. Script Scriptable : lire les courses Garmin et les envoyer dans `courses`. Cadence affiche la course, Tom met seulement son RPE. Éviter les doublons avec une course saisie à la main.
3. Relier le widget à Supabase.
4. Installer l'outil dans le Dock du Mac.
