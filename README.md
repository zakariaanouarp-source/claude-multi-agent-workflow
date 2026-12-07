# qualite-code — plugin Claude Code

Un plugin de **qualité de code** pour API Express : un seul workflow fait relire les routes, repère les tests manquants, écrit ces tests et lance la suite. Un hook lint chaque fichier JavaScript que Claude modifie.

Ce dépôt est à la fois **le plugin** et **la marketplace** qui le propose. Il est testé sur l'API d'exemple de `course-api/`.

## Installation

Dans Claude Code (2.1.275 ou plus récent) :

```
/plugin install qualite-code --marketplace zakariaanouarp-source/claude-multi-agent-workflow
```

Ou en deux étapes :

```
/plugin marketplace add zakariaanouarp-source/claude-multi-agent-workflow
/plugin install qualite-code@zakaria-plugins
```

Pour l'essayer depuis un clone, sans l'installer :

```bash
cd course-api && npm install && cd ..
claude --plugin-dir .
```

## Utilisation

```
/qualite-code:qualite course-api
```

| Étape | Qui | Mode |
|---|---|---|
| 1 | `api-reviewer` relit les routes · `test-gap-finder` liste les cas non testés | en parallèle |
| 2 | `test-writer` écrit les tests manquants et lance `npm test` | attend l'étape 1 |
| 3 | la commande relance `npm test` et rend un bilan | attend l'étape 2 |

## Contenu

| Élément | Fichier | Rôle |
|---|---|---|
| Manifeste | `.claude-plugin/plugin.json` | nom `qualite-code`, version |
| Marketplace | `.claude-plugin/marketplace.json` | catalogue `zakaria-plugins` |
| Agent | `agents/api-reviewer.md` | revue des conventions, lecture seule, `sonnet` |
| Agent | `agents/test-gap-finder.md` | carte endpoints ↔ tests, lecture seule, `haiku` |
| Agent | `agents/test-writer.md` | écrit les tests et les lance, `sonnet` |
| Commande | `commands/qualite.md` | le workflow ci-dessus |
| Skill | `skills/conventions-api/SKILL.md` | règles 400/404/erreur JSON et style des tests |
| Hook | `hooks/hooks.json` + `scripts/lint-on-edit.js` | ESLint après chaque `Edit`/`Write` d'un `.js` |

Choix de conception : voir [NOTES.md](NOTES.md). Consignes d'origine du cours : [docs/consignes-cours.md](docs/consignes-cours.md).

## Versions

La version est dans `.claude-plugin/plugin.json` (et rappelée dans `marketplace.json`). Augmentez-la à chaque publication pour que `/plugin update` propose la nouvelle version.
