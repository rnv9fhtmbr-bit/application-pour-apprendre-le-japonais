# Nihongo Journey — version 0.1

Application web d'apprentissage du japonais, en français. Cette première livraison comprend le socle React/TypeScript, une PWA, une base IndexedDB locale, les 46 hiragana et 46 katakana fondamentaux, un atelier de tracé libre, la synthèse vocale du navigateur, un quiz de reconnaissance et l'import/export JSON de la progression.

## Lancer le projet
```bash
npm install
npm run dev
```
Ouvrir l'URL affichée par Vite. Pour vérifier :
```bash
npm test
npm run build
```

## Choix et limites de cette version
- Le contenu des kana est séparé du code dans `public/data/*.json`.
- La progression est stockée localement avec Dexie/IndexedDB.
- La PWA met en cache les ressources de l'application.
- Le romaji peut être masqué à tout moment.
- La synthèse vocale dépend des voix japonaises disponibles sur l'appareil.
- L'atelier permet le tracé libre, mais ne valide pas encore l'ordre des traits ni la forme dessinée.
- Les kana fondamentaux sont fournis ; dakuten/handakuten, yōon et sokuon seront ajoutés au programme pédagogique du mois 3.
- Les animations officielles d'ordre des traits nécessitent des données de tracé fiables (par exemple des données SVG par caractère). Elles ne sont pas simulées ici.

## Prochaines étapes
1. Ajouter des animations de tracé fiables et un contrôle de l'ordre des traits.
2. Ajouter les leçons guidées des mois 1 à 3, avec dialogues, phonétique et évaluations.
3. Améliorer le SRS avec échéances, niveaux de confiance et sessions de révision.
4. Ajouter le module vocabulaire puis la grammaire.

## Pédagogie
Le romaji est un support temporaire. Les caractères doivent progressivement devenir le point d'entrée principal. Les lectures des kana sont données en transcription Hepburn simplifiée, sans prétendre enseigner ici l'accent de hauteur.
