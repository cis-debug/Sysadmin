# SysAdmin Lab

Site de formation : systèmes et réseaux. HTML, CSS et JavaScript, sans dépendance.

## Mise en ligne sur GitHub Pages
1. Créer un dépôt public, par exemple `sysadmin-lab`.
2. Add file > Upload files : déposer `index.html`, `style.css`, `data.js`, `app.js`, `lab.js`, `README.md` à la racine.
3. Settings > Pages > Source : "Deploy from a branch", branche `main`, dossier `/ (root)`.
4. Après une à deux minutes : `https://VOTRE-PSEUDO.github.io/sysadmin-lab/`

## Ajouter du contenu
Tout est dans `data.js`. Un appel `C(...)` = un chapitre. Dans le quiz, la première réponse est la bonne (le site mélange).

## Progression
Enregistrée dans le navigateur. Utiliser Exporter / Importer pour changer d'appareil.

## VM Linux intégrée
L'émulateur v86 et son BIOS sont chargés depuis jsDelivr. L'image ISO n'est pas fournie :
télécharger `linux.iso` depuis les liens de la section Testing de https://github.com/copy/v86,
puis la choisir dans la page, ou la déposer dans `vm/linux.iso` du dépôt (vérifier sa licence avant de la publier).
