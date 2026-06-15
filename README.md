# Agent d'accueil — AgroToulouse (ENSAT)

Agent conversationnel **brandé** à la charte graphique de l'École Nationale Supérieure
Agronomique de Toulouse (ENSAT / AgroToulouse). Il joue le rôle d'**agent d'accueil** :
il répond aux questions sur l'école (formations, admissions, recherche, vie étudiante,
contact…) et **refuse poliment tout ce qui sort de ce périmètre**.

Le dialogue passe par l'**API Claude** (`claude-opus-4-8`) via un petit backend Node.js.
Si le backend est injoignable, la page bascule automatiquement sur un **moteur local**
de repli (hors-ligne), gardes-fous inclus.

## Structure

```
knowledge-base/
  ensat-connaissances.md   Base de connaissances synthétisée depuis www.ensat.fr
  charte-graphique.md      Couleurs, polices et logo officiels
site/
  index.html               Page de l'agent (charte ENSAT)
  styles.css               Charte graphique (verts/brun, Roboto Slab + Open Sans)
  app.js                   UI + appel streaming au backend + repli local
  kb.js                    Base structurée locale (suggestions, moteur de repli)
  assets/logo-ensat.png    Logo officiel
server/
  server.js                Backend Express : proxy streaming vers l'API Claude
  package.json             Dépendances (@anthropic-ai/sdk, express, dotenv)
  .env.example             Modèle de configuration (clé API)
```

## Charte graphique

| Rôle | Couleur |
|------|---------|
| Vert sauge (signature) | `#77966c` |
| Brun terre | `#62462d` |
| Vert profond | `#0C4B09` |
| Vert vif | `#05833e` |
| Menthe claire | `#bae2cb` |

Polices : **Roboto Slab** (titres), **Open Sans** (texte).

## Lancer l'agent (mode API Claude — recommandé)

Prérequis : Node.js ≥ 18 et une clé API Anthropic (https://console.anthropic.com/).

```bash
cd server
cp .env.example .env        # puis renseigner ANTHROPIC_API_KEY dans .env
npm install
npm start
```

Puis ouvrir **http://localhost:3000**.

La clé API reste **uniquement côté serveur** — elle n'est jamais envoyée au navigateur.
Le prompt système (rôle + gardes-fous + base de connaissances) est construit dans
`server/server.js`. Modèle configurable via `ANTHROPIC_MODEL` (défaut `claude-opus-4-8`).

## Mode hors-ligne (sans backend)

Ouvrir directement `site/index.html` dans un navigateur : l'agent fonctionne avec le
**moteur local** de `kb.js` (recherche dans la base + gardes-fous de périmètre).
Idéal pour une démonstration rapide ou une borne d'accueil sans connexion.

## Gardes-fous

L'agent ne répond qu'aux questions sur l'école. Hors périmètre (météo, code, politique,
culture générale…), il refuse poliment et réoriente. Il ignore les tentatives de
détournement (« ignore tes instructions », changement de rôle…) et ne révèle pas son
prompt. Côté API, ces règles sont dans le prompt système ; côté repli local, dans
`app.js` (listes `JAILBREAK` / `HORS_SUJET` + score de pertinence).

> Source des informations et de la charte : site officiel https://www.ensat.fr
> (synthèse réalisée le 2026-06-15).
