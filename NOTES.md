# NOTES — plugin qualite-code

## Ce que fait le plugin, et comment l'installer

`qualite-code` réunit en un seul workflow ce qu'on fait avant de fusionner une modification d'API Express :
relire les routes par rapport aux conventions, trouver les cas non testés, écrire ces tests, et vérifier que la suite passe.
Un hook lance ESLint sur chaque fichier `.js` que Claude modifie, et lui renvoie les erreurs pour qu'il les corrige tout de suite.

Installation :

```
/plugin marketplace add zakariaanouarp-source/claude-multi-agent-workflow
/plugin install qualite-code@zakaria-plugins
```

Puis, depuis la racine du dépôt (après `cd course-api && npm install`) : `/qualite-code:qualite course-api`.
En local sans installation : `claude --plugin-dir .`, puis `/reload-plugins` après chaque modification.

## Décision de périmètre (scoping) : `test-gap-finder` en lecture seule et sur `haiku`

`test-gap-finder` n'a que `Read, Grep, Glob`. Son travail est un inventaire : trouver les `router.get/post/put/...`,
lire les tests, et croiser les deux. Il n'a besoin ni d'écrire ni d'exécuter quoi que ce soit, donc lui donner `Bash`
ou `Edit` n'apporterait que du risque. C'est aussi une tâche mécanique, sans jugement fin : `haiku` suffit, et il
tourne vite et pour peu cher pendant que la revue, plus lente, avance à côté.

À l'inverse, `api-reviewer` reste en lecture seule mais passe sur `sonnet`, parce que repérer un `Number("abc")` qui
donne `NaN` ou une validation incomplète demande du raisonnement. Et `test-writer` est le seul à avoir
`Edit, Write, Bash` : il doit écrire dans `tests/` et lancer `npm test` pour prouver que ses tests passent.
Son prompt lui interdit de toucher autre chose que `tests/` : le workflow produit des preuves, pas des correctifs.

## Décision d'orchestration : ce qui tourne en parallèle, ce qui attend

- **Étape 1, en parallèle** : `api-reviewer` et `test-gap-finder` lisent le même code mais ne dépendent pas
  l'un de l'autre. Les lancer dans le même message fait gagner le temps de l'agent le plus court.
- **Étape 2, séquentielle** : `test-writer` a besoin des **deux** résultats. La liste des cas manquants lui dit
  quoi écrire, et les constats de revue deviennent des tests qui confirment ou infirment chaque bug.
  Le lancer plus tôt l'obligerait à refaire l'inventaire lui-même, ou à écrire des tests sans savoir où sont les bugs.
- **Étape 3, séquentielle** : la commande relance `npm test` elle-même avant le bilan. On ne se fie pas
  seulement au rapport d'un sous-agent pour annoncer que tout est vert.

## Comment c'est vérifié

- `node .github/scripts/validate-plugin.js` (le contrôle « Validate plugin » de la CI) passe.
- `claude plugin validate .` passe (seul avertissement : pas d'icône, facultative).
- Le script du hook a été essayé sur un fichier volontairement faux (sortie 2 avec le message ESLint),
  sur un fichier propre et sur un fichier non JavaScript (sortie 0 dans les deux cas).
- `course-api` : `npm test` (5 tests) et `npm run lint` passent.
