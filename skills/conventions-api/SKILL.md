---
name: conventions-api
description: Conventions et checklist qualité d'une API Express (validation 400, 404, format d'erreur JSON, accès aux données par le store, style des tests node:test + supertest). À utiliser pour relire, écrire ou tester une route Express.
---

# Conventions d'une API Express de qualité

Référence partagée par les agents `api-reviewer`, `test-gap-finder` et `test-writer`.
Si le projet a son propre `CLAUDE.md`, il prime sur ce skill.

## Routes
- Un fichier par ressource dans `routes/`, monté dans `server.js` sous son chemin de base.
- Les routes ne gardent aucun état : tout passe par `db/store.js`.
- Valider l'entrée dans la route :
  - champ obligatoire absent ou vide → `400` ;
  - `:id` non numérique (`Number(id)` donne `NaN`) → `400` ou `404`, mais jamais `500` ;
  - corps vide pour une mise à jour → `400`.
- Enregistrement introuvable → `404`.
- Succès : `200` (lecture, mise à jour), `201` (création, avec l'objet créé).
- Toute erreur répond en JSON : `{ "error": "message lisible" }`.

## Tests (`node:test` + `supertest`)
```js
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('POST /users returns 400 without email', async () => {
  const res = await request(app).post('/users').send({ name: 'Sans email' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});
```
- Un test par cas : succès, `400`, `404`.
- Chaque test repart des données de départ (`store.reset()`).
- Un test qui révèle un vrai bug reste dans la suite avec `{ todo: 'bug: …' }` jusqu'à la correction.

## Checklist rapide avant une fusion
- [ ] `npm test` passe.
- [ ] `npm run lint` ne signale aucune erreur.
- [ ] Chaque endpoint a ses cas succès / 400 / 404 testés.
- [ ] `docs/api.md` décrit chaque endpoint.
