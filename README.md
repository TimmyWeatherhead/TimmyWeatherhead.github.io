# Page d'accueil de Timmy Weatherhead

La page servie à <https://timmyweatherhead.github.io/>. Elle montre les matières du
[site de cours](https://timmyweatherhead.github.io/site-cours/), avec leur nombre de cours, et présente l'auteur.

- **Aucune construction :** GitHub Pages sert les fichiers tels quels, sans dépendance. Playwright ne sert qu'aux contrôles.
- **Nombres à jour :** la page s'ouvre avec le catalogue gardé à la dernière visite, puis lit celui du site de cours et se redessine s'il a changé. À la première visite, s'il ne répond pas, les matières et leurs liens restent affichés, sans les nombres.
- **Entrée par classe :** la page propose aussi les classes du catalogue. La classe touchée est gardée dans le navigateur, et le site de cours s'ouvre dessus.
- **Reprendre :** quand un cours est commencé, une ligne sous le plan y ramène, à la partie lue. La progression est lue dans le navigateur, rien n'est envoyé.
- **Projet industriel :** les étapes d'abord ; une ligne à dérouler choisit le projet, et elles se redessinent. Le site de cours fournit les données (`projets-industriels.json`) ; sans elles, les étapes restent affichées.
- **Partager :** une icône de l'en-tête ouvre la fenêtre de partage du téléphone, ou quatre icônes sur ordinateur (lien, LinkedIn, WhatsApp, e-mail). Ce sont de simples liens : rien n'est envoyé avant un clic.
- **Thème partagé :** le thème et la taille du texte sont ceux choisis sur le site de cours.
- **Application installée :** elle s'ouvre sur cette page et contient aussi le site de cours, qui fournit le manifeste. `sw.js` garde la page sur l'appareil, pour la lire sans réseau. Un fichier ajouté à la page s'ajoute à `src/domain/offlineCopy.js` (un test le vérifie).

## Organisation

| Dossier | Rôle |
| --- | --- |
| `src/domain` | Matière, classe, cours commencé, plan des cours, choix d'affichage : les règles, sans dépendance |
| `src/application` | Montrer le plan des cours, le cours à reprendre et les classes |
| `src/infrastructure` | Lire le catalogue, garder les choix dans le navigateur |
| `src/ui` | Dessiner le plan, les classes et le bouton de thème |
| `index.html`, `styles` | Textes et mise en page |
| `tools/screens`, `tools/fades` | Contrôles d'affichage et de changement de page, dans les mêmes couches |

## Tests

Avec Node 22 ou plus : `npm test`

**L'accueil est toujours adapté à l'écran.** `npm ci`, puis `npm run screens` ouvre la page dans Chrome, du petit téléphone à l'écran 4K, et change aussi la fenêtre de taille sans recharger. Le contrôle échoue si :

- la page glisse sur le côté ;
- le premier écran laisse une bande vide ou dépasse ;
- une partie n'utilise pas la largeur ;
- les étapes d'un projet industriel ne se voient pas toutes d'un coup ;
- un texte est coupé, ou le menu passe sur deux lignes.

Il essaie une première visite, un cours commencé, le grand texte et l'absence de réseau. Les règles sont dans `tools/screens/domain/homeDisplay.js`, les tailles dans `tools/screens/screens.json`, et les données du site de cours sont une copie, dans `tools/screens/data`.

**Les pages changent en douceur.** `npm run fades` filme l'aller et le retour vers le site de cours, dans les deux thèmes. Il échoue si l'écran a un éclair ou si la page est remplacée d'un coup.

GitHub Actions lance les tests et ces deux contrôles à chaque envoi (`.github/workflows/ci.yml`). Sur `main`, la page n'est publiée que si tout est vert. La source de GitHub Pages est « GitHub Actions » (Settings, Pages) : avec « Deploy from a branch », GitHub publierait sans attendre les contrôles.

Police Inter, sous licence SIL Open Font License (`fonts/LICENSE-Inter.txt`).
