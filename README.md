# Coup de feu

Un jeu de révision DevOps : Docker, Git, CI/CD et Kubernetes, expliqués depuis une cuisine de restaurant. Douze chapitres, douze fourneaux à allumer.

Au programme : 226 questions, 12 enquêtes, 6 labos à manipuler, des défis chronométrés et un examen blanc de cinq questions ouvertes. Il marche sur téléphone, hors ligne, en clair et en sombre.

## Mettre le jeu en ligne

1. **Settings → General → Change repository visibility** : rendre le dépôt public.
2. **Settings → Pages** : source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis **Save**.

Une ou deux minutes plus tard, le jeu est à l’adresse `https://<compte>.github.io/coup-de-feu/`. Sur téléphone, « Ajouter à l’écran d’accueil » l’installe comme une application.

## Modifier le contenu

| Fichier | Contenu |
| --- | --- |
| `data/docker.js`, `git.js`, `cicd.js`, `k8s.js` | Chapitres, questions et enquêtes |
| `labs.js` | Les 6 labos |
| `app.js` | Le jeu |
| `style.css` | L’apparence |

Dans un QCM, la première réponse est la bonne : le jeu mélange. Après une grosse modification, augmenter le numéro du cache en haut de `sw.js`.

## Vie privée

La progression et la date d’examen restent dans le navigateur. Elles passent d’un appareil à l’autre avec le code du carnet, jamais par ce dépôt.

## Polices

Passion One et Atkinson Hyperlegible Next, sous licence SIL Open Font License 1.1 (voir `fonts/`).
