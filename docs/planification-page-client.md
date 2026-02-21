# Planification — Page client « Menu QR »

**Document** : chef de projet  
**Cible** : `client-page-descriptions.md`  
**Mode** : étape par étape, jusqu’au résultat attendu

---

## 1. Objectif du projet

- **Livrable final** : le fichier `client-page-descriptions.md` doit refléter exactement le **résultat attendu** que tu indiqueras.
- **Contrainte** : pas de régression — chaque modification doit être validée ou compensée (ex. autre fichier / version) si risque de casser l’existant.

---

## 2. Résultat attendu (à compléter)

*À remplir quand tu m’auras donné la cible (ex. : « je veux que le doc décrive aussi… », « je veux une version dev / une version client », « je veux que ce soit découpé en… », etc.).*

- [ ] **Résultat attendu** : _[à définir]_
- [ ] **Contraintes / exclusions** : _[optionnel]_
- [ ] **Public du document** : _[ex. dev front, design, client final]_

---

## 3. État des lieux (actuel)

| Élément | État |
|--------|------|
| **Fichier** | `docs/client-page-descriptions.md` existe |
| **Contenu** | Spécifications UI/UX mobile-first « Menu QR » (structure, design cartes, panier, WhatsApp, états, accessibilité, détails premium) |
| **Structure** | 7 sections numérotées (0–7) + sous-parties A–E où pertinent |
| **Style** | Principes → Layout → Composants → Comportements → États → Accessibilité → Détails premium |

**Points déjà couverts** : principes (1 page, lisible 2 s, pouce-friendly, pas de compte), header, barre sticky, nav catégories, sections produits, bottom bar, 2 styles de cartes produit, panier (bottom sheet), format message WhatsApp, états (loading, erreur, vide, hors ligne), accessibilité, détails premium.

---

## 4. Phases et tâches (ordre d’exécution)

Les tâches sont faites **une par une** ; on valide avant de passer à la suivante.

### Phase 0 — Cadrage (avant de toucher au doc)

| # | Tâche | Responsable | Livrable | Statut |
|---|--------|-------------|----------|--------|
| 0.1 | Recueillir et formaliser le **résultat attendu** | Chef de projet / Toi | Section 2 de ce doc complétée | ⬜ |
| 0.2 | Définir le **public** du document (dev, design, client…) | Id. | Id. | ⬜ |
| 0.3 | Lister les **écarts** entre état actuel et résultat attendu | Id. | Liste d’écarts (ajouts, suppressions, réorganisations) | ⬜ |
| 0.4 | Valider la liste d’écarts (pas de malentendu) | Toi | Go / no-go pour Phase 1 | ⬜ |

---

### Phase 1 — Préparation du contenu

| # | Tâche | Dépend de | Livrable | Statut |
|---|--------|-----------|----------|--------|
| 1.1 | Rédiger / adapter les **nouveaux blocs** de texte (hors du fichier final) | 0.4 | Brouillons ou notes pour chaque ajout | ⬜ |
| 1.2 | Définir la **nouvelle structure** du doc si changement (sections, ordre) | 0.4 | Plan de structure (titres + ordre) | ⬜ |
| 1.3 | Identifier les **passages à supprimer ou déplacer** (pour éviter régression) | 0.3, 1.2 | Liste des modifs (avec numéros de section/ligne si utile) | ⬜ |
| 1.4 | Validation du contenu et de la structure avant édition | Toi | Go pour Phase 2 | ⬜ |

---

### Phase 2 — Édition du document

| # | Tâche | Dépend de | Livrable | Statut |
|---|--------|-----------|----------|--------|
| 2.1 | Appliquer les **suppressions / déplacements** dans `client-page-descriptions.md` | 1.4 | Fichier mis à jour (sans les parties retirées/déplacées) | ⬜ |
| 2.2 | Intégrer les **nouveaux blocs** selon la structure validée | 2.1, 1.1, 1.2 | Fichier avec tout le contenu cible | ⬜ |
| 2.3 | Harmoniser **titres, numérotation, mise en forme** (listes, tableaux, code) | 2.2 | Doc cohérent et lisible | ⬜ |
| 2.4 | Relire pour **cohérence** (pas de références cassées, pas de doublons) | 2.3 | Checklist cohérence OK | ⬜ |

---

### Phase 3 — Contrôle et livraison

| # | Tâche | Dépend de | Livrable | Statut |
|---|--------|-----------|----------|--------|
| 3.1 | **Relecture finale** : le doc correspond au « résultat attendu » | 2.4 | Validation contenu | ⬜ |
| 3.2 | Vérifier **pas de régression** (rien d’important supprimé sans tracé) | 2.1, 1.3 | Note de régression (ou « aucune ») | ⬜ |
| 3.3 | Mettre à jour ce **planning** : statuts à jour, éventuelles notes | 3.1, 3.2 | Ce fichier à jour | ⬜ |
| 3.4 | **Clôture** : considérer le livrable livré | Toi | Go pour fin de projet | ⬜ |

---

## 5. Règles de travail (pour éviter les régressions)

- **Une étape à la fois** : on ne fait pas Phase 2 avant d’avoir validé Phase 0 et Phase 1 (ou accord explicite pour sauter une étape).
- **Modifs ciblées** : chaque édition dans `client-page-descriptions.md` est décrite (ce qu’on change et pourquoi).
- **Si risque de régression** : soit on adapte la modification pour l’éviter, soit on crée une **version alternative** (ex. `client-page-descriptions-v2.md`) ou on documente la suppression dans ce planning.
- **Pas de fichier de test** : aucun fichier dédié « test » ou « démo » n’est créé tant que tu ne le demandes pas.

---

## 6. Prochaine action

1. **Toi** : me donner le **résultat attendu** pour `client-page-descriptions.md` (ce que tu veux avoir à la fin).
2. **Moi** : compléter la section 2 (Résultat attendu), puis exécuter la Phase 0 (0.1 → 0.4) et te proposer la liste d’écarts pour validation.
3. Ensuite on enchaîne Phase 1, 2, 3 **étape par étape** comme ci-dessus.

Dès que tu as décrit le résultat attendu, on peut démarrer la Phase 0.
