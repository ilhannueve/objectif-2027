# Masters et IAE — format d’import (cap-prepa.masters, version 1)

Ce document décrit le fichier JSON que l’application importe dans **Masters et IAE → Données → Importer le catalogue**.
Il sert à préparer les lots suivants du catalogue (par exemple avec ChatGPT) **sans modifier l’application**.

- Schéma JSON généré automatiquement : `chatgpt/MASTERS_SCHEMA.json` (source de vérité : `src/core/masters.ts`).
- Exemple complet et valide : `chatgpt/MASTERS_CATALOGUE_2027.json` (les deux fiches réelles intégrées, tous les champs écrits).
- Les données personnelles (favoris, avancement, notes, pièces, profil) ne figurent **jamais** dans ce fichier. Elles ont leur propre format de sauvegarde (`cap-prepa.masters-perso`, schéma `chatgpt/MASTERS_PERSO_SCHEMA.json`) et ne doivent pas être versionnées.

## Règles de saisie

1. **Ne rien inventer.** Un champ non vérifié reste `null`, `"inconnu"` ou `"a-verifier"`. Pas d’heure, de lien, de tarif ou de date déduits d’une campagne précédente.
2. Chaque information vient d’une **source officielle** listée dans `sources` (fiche de la formation, Mon Master, eCandidat, eCandidatures, portail de l’école…), avec sa date de consultation.
3. Une **date inconnue** s’écrit `"date": null` avec `"precision": "inconnue"` et `"statut": "a-verifier"`. Elle apparaît dans « Dates à vérifier », sans compte à rebours ni alerte.
4. Une condition simplement **conseillée** (ex. « B2 conseillé ») va dans `note`, jamais dans `exige`.
5. L’**année d’entrée** (`anneeEntree`) est distincte du **niveau final** (`niveauFinal`). Une AST2 ou une 4e année d’IEP ne devient jamais une entrée en M2.
6. La **nature du diplôme** (`diplome.type`) distingue diplôme national de master, grade de master, autre titre, ou `a-verifier`.

## Identifiants stables

`id` = `établissement.parcours.campus.année-d’entrée.voie.campagne`, en minuscules, chiffres, points et tirets (`^[a-z0-9]+([.-][a-z0-9]+)*$`).

Exemple : `tsm.administration-des-entreprises.toulouse.m2.initiale.2027`

Garder le **même identifiant** d’un import à l’autre pour mettre à jour une fiche : la nouvelle version remplace l’ancienne, et les favoris, notes et suivis de l’utilisateur sont conservés. Un identifiant différent pour le même établissement, parcours, campus, année, voie et campagne est signalé comme **doublon possible**.

## Structure

```jsonc
{
  "format": "cap-prepa.masters",        // obligatoire, valeur exacte
  "version": 1,                          // obligatoire
  "campagne": "2027",                    // facultatif
  "exporteLe": "2026-12-20",             // facultatif (AAAA-MM-JJ)
  "description": "…",                    // facultatif
  "formations": [ /* fiches ci-dessous */ ]
}
```

### Une fiche (`formations[]`)

| Champ | Type | Valeurs / remarques |
|---|---|---|
| `id` | texte | identifiant stable (voir ci-dessus) |
| `etablissement` | objet | `id`, `nom`, `type` : `iae`, `universite`, `ecole`, `ipag`, `iep`, `institut`, `autre` ou `null` |
| `parcours` | objet | `id`, `intitule`, `mention` (ou `null`) |
| `campus` | objet | `ville`, `region` (ou `null`) |
| `anneeEntree` | texte | `M1`, `M2`, `AST1`, `AST2`, `IEP-4A`, `IEP-cycle-master`, `autre` |
| `niveauFinal` | texte | `bac+5`, `bac+6`, `autre` ou `null` |
| `diplome` | objet | `type` : `master-national`, `grade-master`, `autre-titre`, `a-verifier` ; `libelle` |
| `voie` | texte | `initiale`, `alternance`, `continue`, `plusieurs` ou `null` |
| `campagne` | texte | année sur 4 chiffres, ex. `"2027"` |
| `domaines` | liste | thématiques de la formation (servent au filtre Discipline et à la recherche) |
| `acces.externe` | texte | `ouvert`, `ferme`, `inconnu` (candidats extérieurs à l’établissement) |
| `acces.modalites` | texte | ex. « Sélection sur dossier puis entretien. » ou `null` |
| `acces.disciplinesAdmises` | liste ou `null` | `null` = non vérifié |
| `acces.disciplinesNote` | texte ou `null` | précision libre |
| `acces.conditions[]` | liste | voir ci-dessous |
| `alternance` | objet | par année du diplôme : `{ "M1": "non", "M2": "oui" }` ; valeurs `oui`, `non`, `inconnu` ; année absente = non vérifié |
| `frais.candidature`, `frais.scolarite` | objets | `montant` en euros (nombre) ou `null`, `note` |
| `tests[]` | liste | `nom`, `statut` (`exige`, `facultatif`, `inconnu`), `dispense`, `note` |
| `portail` | objet | `nom` (Mon Master, eCandidat, eCandidatures, portail propre…), `url` ou `null`, `note` |
| `lienCandidature` | lien ou `null` | seulement si le lien direct est connu : active le bouton « Ouvrir la candidature » |
| `echeances[]` | liste | voir ci-dessous |
| `sources[]` | liste (≥ 1) | `id`, `url`, `titre`, `consulteLe` (AAAA-MM-JJ ou `null`) |
| `verifieLe` | date ou `null` | date du dernier contrôle de la fiche |
| `statutFiche` | texte | `controlee` ou `a-completer` |
| `remarques` | texte ou `null` | affiché tel quel (jamais interprété comme HTML) |

### Condition (`acces.conditions[]`)

| Champ | Remarques |
|---|---|
| `id` | unique dans la fiche |
| `type` | `diplome`, `discipline`, `langue`, `test`, `dossier`, `autre` |
| `libelle` | texte affiché |
| `statut` | `confirmee` (lue sur la source) ou `a-verifier` |
| `obligatoire` | `true`, `false` ou `null` |
| `exige` | pour un diplôme seulement : `{ "niveau": "bac+4" | null, "ects": 240 | null }`, sinon `null`. C’est la seule partie comparée au profil (M1 en cours → « sous réserve ») |
| `note` | précision (ex. « B2 conseillé, pas un seuil obligatoire ») |
| `sourceId` | identifiant d’une entrée de `sources`, ou `null` |

### Échéance (`echeances[]`)

| Champ | Remarques |
|---|---|
| `id` | unique dans la fiche |
| `type` | `ouverture`, `cloture`, `scores`, `ecrits`, `entretiens`, `resultats`, `autre` |
| `libelle` | libellé personnalisé ou `null` |
| `date` | AAAA-MM-JJ ou `null` |
| `dateFin` | fin d’une période ou `null` |
| `heure` | HH:MM **seulement si écrite sur la source**, sinon `null` |
| `precision` | `jour`, `periode`, `mois`, `inconnue` |
| `statut` | `confirmee` ou `a-verifier` |
| `sourceId` | identifiant d’une entrée de `sources`, ou `null` |

L’état des candidatures est **calculé** à partir de `ouverture` et `cloture` (jours civils de Paris, jour de clôture inclus) : à venir, ouverte, close, ou dates à vérifier.

## Contrôles à l’import

Avant toute modification, l’application affiche un aperçu : créations, modifications (champs concernés), fiches identiques, doublons possibles et conflits. Rien n’est changé tant que l’import n’est pas confirmé.

Un import est **refusé en entier** (rien n’est modifié) si :
- le JSON est illisible, ou `format` / `version` ne correspondent pas ;
- un champ obligatoire manque ou a une valeur hors liste ;
- une date n’existe pas (ex. `2027-02-30`), une heure est mal écrite, une heure est donnée sans date ;
- un lien n’est pas une adresse `http(s)` complète (refus de `javascript:`, `data:`, `file:`, identifiants dans l’URL…) ;
- un identifiant est mal formé ou présent deux fois dans le fichier ;
- une condition ou une échéance cite une source absente de la fiche ;
- une clôture précède l’ouverture, ou une période se termine avant de commencer.

Sont signalés sans bloquer : doublon possible (case « Ne pas importer les doublons possibles » cochée par défaut), fiche importée **vérifiée avant** la fiche actuelle, échéance qui **perd sa date**, date confirmée sans source, date qui semble appartenir à une campagne antérieure.

Une sauvegarde automatique des données Masters est faite avant chaque import et chaque restauration (Réglages → Sauvegardes automatiques).

## Exemple minimal d’une fiche (date inconnue)

```json
{
  "format": "cap-prepa.masters",
  "version": 1,
  "formations": [
    {
      "id": "etablissement.parcours.ville.m2.initiale.2027",
      "etablissement": { "id": "etablissement", "nom": "Nom officiel de l’établissement", "type": null },
      "parcours": { "id": "parcours", "intitule": "Intitulé exact du parcours", "mention": null },
      "campus": { "ville": "Ville", "region": "Région" },
      "anneeEntree": "M2",
      "niveauFinal": "bac+5",
      "diplome": { "type": "a-verifier", "libelle": null },
      "voie": "initiale",
      "campagne": "2027",
      "domaines": [],
      "acces": { "externe": "inconnu", "modalites": null, "disciplinesAdmises": null, "disciplinesNote": null, "conditions": [] },
      "alternance": {},
      "frais": { "candidature": { "montant": null, "note": null }, "scolarite": { "montant": null, "note": null } },
      "tests": [],
      "portail": { "nom": null, "url": null, "note": null },
      "lienCandidature": null,
      "echeances": [
        { "id": "cloture", "type": "cloture", "libelle": null, "date": null, "dateFin": null, "heure": null, "precision": "inconnue", "statut": "a-verifier", "sourceId": null }
      ],
      "sources": [ { "id": "fiche", "url": "https://adresse-officielle-de-la-fiche", "titre": "Titre de la page officielle", "consulteLe": "AAAA-MM-JJ" } ],
      "verifieLe": null,
      "statutFiche": "a-completer",
      "remarques": null
    }
  ]
}
```

Les valeurs ci-dessus sont des emplacements à remplacer : ce n’est pas une formation réelle. L’exemple complet et réel est dans `chatgpt/MASTERS_CATALOGUE_2027.json`.
