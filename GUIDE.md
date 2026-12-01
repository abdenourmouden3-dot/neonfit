# NeonFit — Guide pas à pas

Tout est **gratuit** : Firebase (offre Spark, sans carte bancaire) + Netlify (offre gratuite).

---

## 0. Tester l'app sur ton ordinateur

Ouvre un terminal PowerShell **dans le dossier du projet**, puis :

```powershell
npm run dev
```

Ouvre l'adresse affichée (http://localhost:5173). Sans Firebase, l'app marche déjà en **mode local** :
les données restent sur cet appareil.

> Si `npm` n'est pas reconnu, ferme et rouvre le terminal (Node.js vient d'être installé).

---

## 1. Créer le projet Firebase (synchro téléphone ↔ ordinateur)

1. Va sur **https://console.firebase.google.com** et connecte-toi avec ton compte Google.
2. **Créer un projet** → nom : `neonfit` → tu peux **désactiver Google Analytics** → *Créer le projet*.
3. **Activer la connexion Google**
   - Menu de gauche : **Créer (Build) → Authentication → Commencer**.
   - Onglet *Mode de connexion* → **Google** → **Activer** → choisis ton e-mail d'assistance → *Enregistrer*.
4. **Créer la base de données**
   - **Créer → Firestore Database → Créer une base de données**.
   - Emplacement : **eur3 (Europe)** → *Suivant* → **Démarrer en mode production** → *Créer*.
   - Onglet **Règles** : efface tout, colle le contenu du fichier [`firestore.rules`](firestore.rules) → **Publier**.
     (Ces règles font que toi seul peux lire et écrire tes données.)
5. **Récupérer la configuration**
   - Roue ⚙️ en haut à gauche → **Paramètres du projet** → en bas, *Vos applications* → icône **`</>`** (Web).
   - Surnom : `neonfit` → **ne coche pas** Firebase Hosting → *Enregistrer l'application*.
   - Firebase affiche un bloc `const firebaseConfig = { apiKey: "...", ... }`.
   - Ouvre [`src/firebase-config.js`](src/firebase-config.js) et recopie chaque valeur entre les guillemets.

   Ces valeurs ne sont pas secrètes : c'est normal qu'elles soient dans le code. La sécurité vient des règles de l'étape 4.

---

## 2. Mettre l'app en ligne (GitHub Pages — gratuit, sans carte)

1. Construis la version finale : `npm run build` (crée le dossier `dist`).
2. Crée un compte sur **https://github.com** (bouton *Sign up*).
3. En haut à droite **+ → New repository** → nom : `neonfit` → **Public** → *Create repository*.
4. Sur la page du dépôt, clique sur le lien **« uploading an existing file »**.
5. Ouvre le dossier `dist` dans l'Explorateur, sélectionne **tout son contenu** (Ctrl+A) — pas le dossier
   lui-même — et glisse-le dans la page GitHub. Attends la fin, puis **Commit changes**.
6. **Settings → Pages** → *Source* : **Deploy from a branch** → Branch : **main**, dossier **/ (root)** → *Save*.
7. Après 1 à 2 minutes, ton app est en ligne sur **`https://TON-PSEUDO.github.io/neonfit/`**.

**Mettre à jour** : `npm run build`, puis refais l'étape 5 (glisser le contenu de `dist`, *Commit changes*).
Si tu actives Firebase, ajoute `TON-PSEUDO.github.io` dans les domaines autorisés (voir ci-dessous).

## 2 bis. Autre option : Netlify

1. Dans le terminal, construis la version finale :

   ```powershell
   npm run build
   ```

   Cela crée un dossier **`dist`** dans le projet.
2. Crée un compte gratuit sur **https://app.netlify.com** (tu peux t'inscrire avec Google).
3. Va sur **https://app.netlify.com/drop** et **glisse-dépose le dossier `dist`** dans la zone.
4. Netlify te donne un lien du type `https://joli-nom-123.netlify.app`.
   Tu peux le renommer : *Site configuration → Change site name* (ex : `neonfit-ton-prenom`).
5. **Autoriser ce lien dans Firebase** (sinon la connexion Google sera refusée) :
   Firebase → **Authentication → Paramètres (Settings) → Domaines autorisés → Ajouter un domaine** →
   colle `ton-nom.netlify.app` (sans `https://`).

**Pour mettre à jour l'app plus tard** : `npm run build`, puis sur Netlify → ton site → onglet *Deploys* →
glisse à nouveau le dossier `dist` dans la zone en bas. Tes données ne sont pas touchées (elles sont dans Firebase).

---

## 3. Installer l'app sur ton téléphone

### Android (Chrome)
1. Ouvre ton lien `https://ton-nom.netlify.app` dans **Chrome**.
2. Menu **⋮** (en haut à droite) → **Installer l'application** (ou *Ajouter à l'écran d'accueil*).
3. L'icône NeonFit apparaît sur ton écran d'accueil et s'ouvre en plein écran, comme une vraie app.

### iPhone (Safari)
1. Ouvre le lien dans **Safari** (pas Chrome).
2. Bouton **Partager** (carré avec une flèche) → **Sur l'écran d'accueil** → *Ajouter*.

### Ensuite, sur chaque appareil
Dans l'app : **Plus → Compte & synchro → Se connecter avec Google**, avec **le même compte** partout.
Ce que tu as noté avant de te connecter est envoyé dans ton cloud.

---

## Comment ça marche ?

| Fonction | Où ? |
|---|---|
| Objectifs (Mifflin-St Jeor, activité, déficit, plancher 1800 kcal, macros) | `src/lib/calc.js` → `computeTargets` |
| XP, niveaux, évolution de l'avatar, badges, séries | `src/lib/calc.js` |
| Base d'aliments (pour 100 g) | `src/data/foods.js` (tu peux en ajouter) |
| Scanner de code-barres (Open Food Facts) | `src/components/BarcodeScanner.jsx`, `src/lib/openfoodfacts.js` |
| Carnet de musculation (séries, records, chrono) | `src/pages/Workout.jsx`, `src/lib/training.js` |
| Liste des exercices (images free-exercise-db) | `src/data/exercises.js` |
| Phrases de motivation | `src/data/quotes.js` |
| Sauvegarde locale + synchro Firebase | `src/store.jsx`, `src/lib/firebase.js` |
| Écrans | `src/pages/` |
| Couleurs et animations | `src/index.css` |

**Hors ligne** : l'app est mise en cache par le *service worker*. Tes modifications sont gardées sur l'appareil
et Firestore les envoie automatiquement quand le réseau revient.

**XP gagnés** : repas noté +5 (6 max par jour) • objectif protéines +25 • calories à ±10 % de la cible +20 •
séance +50 • verre d'eau +2, objectif d'eau +15 • bonne nuit +10 • pesée +10.

**Sauvegarde** : Plus → Mes données → *Exporter en JSON* de temps en temps, c'est une bonne habitude.
