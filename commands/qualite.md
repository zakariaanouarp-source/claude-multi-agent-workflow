---
description: Lance le workflow qualité complet sur une API Express (revue + repérage des trous de tests en parallèle, puis écriture des tests, puis bilan).
argument-hint: "[dossier de l'API, par défaut course-api]"
---

# Workflow qualité de code

Dossier cible : `$ARGUMENTS` (si vide, utilise `course-api`). Toutes les étapes travaillent dans ce dossier.
Avant de commencer, charge le skill `conventions-api` : c'est la référence commune des agents.

## Étape 1 — En parallèle (indépendantes)
Lance ces deux sous-agents **dans le même message**, pour qu'ils tournent en même temps. Aucun n'a besoin du résultat de l'autre :

- `api-reviewer` : « Revois toutes les routes du dossier cible par rapport à son CLAUDE.md et au skill conventions-api. Rends ton tableau de constats. »
- `test-gap-finder` : « Liste les endpoints du dossier cible et les cas de test manquants (succès, 400, 404). Rends ton tableau. »

Attends que les **deux** aient répondu avant de continuer.

## Étape 2 — Dépendante de l'étape 1
Lance `test-writer` avec, dans son prompt :
- le tableau complet de `test-gap-finder` (les cas à couvrir) ;
- les constats de gravité haute ou moyenne de `api-reviewer` (chacun devient un test qui doit le prouver ou l'infirmer).

Demande-lui d'écrire les tests dans `tests/` du dossier cible, de lancer `npm test` et de rendre son rapport.

## Étape 3 — Dépendante de l'étape 2 (toi, sans sous-agent)
1. Relance `npm test` dans le dossier cible pour confirmer le résultat annoncé.
2. Rends un bilan court, en français :
   - nombre de constats de revue (par gravité) ;
   - tests ajoutés, et combien passent / sont en `todo` ;
   - les bugs confirmés par un test, avec le fichier à corriger ;
   - la prochaine action conseillée (une seule).

Ne corrige pas le code applicatif dans ce workflow : il produit des constats et des tests. La correction se fait ensuite, à la demande.
