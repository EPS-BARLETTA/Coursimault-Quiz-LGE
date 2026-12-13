# Quiz de mathématiques – C. Coursimault – LGE

Classeurs de quiz de répétition, un par classe, à partager avec les élèves.

- Page de garde : `index.html` (logo animé, bouton « Démarrer »)
- Choix de la classe : `classes.html`
- Un classeur par classe : `7C2/`, `5C4/`, `4C4/`
- Les quiz sont rangés dans le dossier de leur classe.

## Code d'accès

Les QCM s'ouvrent avec un code à 4 chiffres. Sur un même appareil, l'élève ne le saisit qu'une fois.
Le bouton « Verrouiller cet appareil » referme le classeur. Pour changer le code, remplacer l'empreinte
`EMPREINTE` dans `assets/verrou.js` **et** dans `assets/garde.js` par le résultat de :

```
echo -n NOUVEAUCODE | sha256sum
```

Remarque : il s'agit d'un verrou de classe (pour que les quiz ne soient pas ouverts sans le code),
pas d'une protection forte : une personne qui lit le code source peut le contourner.

## Ajouter un quiz

1. Déposer le fichier `.html` du quiz dans le dossier de la classe (ex. `7C2/ch4-fractions.html`).
2. Dans son `<head>`, juste après `<meta charset="utf-8">`, ajouter :
   `<script src="../assets/garde.js" data-classe="7C2"></script>`
3. Ajouter une ligne dans `assets/catalogue.js` (chapitre, titre, description).

## Ajouter une classe

Copier le dossier d'une classe (ex. `7C2/index.html`), changer `data-classe` et le titre,
puis ajouter la classe dans `assets/catalogue.js`.
