# Mots fléchés – Edition spéciale Flanc et allié.e.s

Petit jeu web (HTML, CSS et JavaScript, sans installation) pour remplir la grille sur téléphone.

## Mettre en ligne avec GitHub Pages

1. Créez un dépôt sur GitHub (par exemple `mots-fleches-flanc`), public.
2. Déposez-y **tous les fichiers de ce dossier**, en gardant le dossier `assets` :
   `index.html`, `style.css`, `app.js`, `data.js`, `assets/…`
   (bouton « Add file » › « Upload files », puis « Commit changes »).
3. Dans le dépôt : **Settings › Pages** › Source : « Deploy from a branch », branche `main`, dossier `/ (root)` › **Save**.
4. Au bout d'une minute, l'adresse du jeu s'affiche en haut de la page Pages,
   du type `https://votre-pseudo.github.io/mots-fleches-flanc/`. C'est le lien à envoyer.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page |
| `style.css` | les couleurs et la mise en page |
| `app.js` | le jeu (saisie, effacement, zoom, phrase mystère, vérification d'un mot) |
| `data.js` | la grille, sa solution, les définitions et les cases de la phrase mystère |
| `assets/` | les flèches, les deux visuels du personnage et les polices (`assets/fonts`) |

La solution est dans `data.js` (nécessaire pour le bouton de vérification) : un joueur qui lit le code peut la trouver.
Chaque joueur retrouve sa grille en cours s'il revient sur la page avec le même téléphone.
Pour corriger une définition, modifiez le texte `"clue"` correspondant dans `data.js`.
