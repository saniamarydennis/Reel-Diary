# Reel Diary

An aesthetic movie diary built with **React + Vite + Tailwind CSS + Firebase (Auth, Firestore, Storage)** where every movie lives as a customized book on a cozy wooden shelf.

## Features
- **Wooden Bookshelf** — Switch between 5 wood finishes (*Honey Oak*, *Warm Walnut*, *Whitewash*, *Rosewood*, *Painted Sage*), decorate with plants, fairy lights, tea cups, cameras, vinyl, and a sleepy cat, and toggle between **Spines** and **Covers** views.
- **Book Customization (Persisted to Firestore)** — Customize every book's cover color, spine color, title ink color, spine design (*Classic*, *Woven Linen*, *Raised Bands*, *Botanical*, *Minimal*, *Gilded Foil*), title font (*Fraunces*, *Playfair Display*, *Caveat*, *Patrick Hand*, *DM Sans*), inside paper texture, and public/private visibility.
- **Open Book with 3D Page-Flip** — Flip across four spreads:
  1. **Index**: Search across your entire diary by title, genre, mood, or year.
  2. **Entry**: Half-star rating, thoughts & feelings, favorite quote, mood tag, date watched, companion, and privacy toggle.
  3. **Memories**: Upload your own photos and screenshots (favorite scenes, opening title cards, ticket stubs) or quick-add the poster; arrange as draggable **Polaroids** or a neat **Collage** with lightbox preview.
  4. **Decorate**: Drag-and-drop **washi tape**, illustrated **stickers**, **stars**, **doodles**, and **handwritten notes** (`Caveat` & `Patrick Hand`).
- **TMDB API Integration** — Type any movie title in **Add Movie** to search TMDB and auto-fill the poster, release year, and genre (with seamless manual entry fallback).
- **Social Shelves & Taste Summary** — Google Sign-In, editable profile with bio & avatar upload, follow/unfollow friends, browse public shelves, per-book privacy toggle, and a visual taste summary (top genres, average rating, top mood).

---

## 1. Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:3000`.

---

## 2. Firebase Setup (Free Spark Tier)

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project (or use your existing project).
2. **Authentication**:
   - Open **Build → Authentication → Sign-in method**.
   - Enable **Google**.
   - Under **Settings → Authorized domains**, add your local/deployed domains (e.g., `localhost` and `<your-username>.github.io`).
3. **Cloud Firestore**:
   - Open **Build → Firestore Database** and create a database.
   - Deploy the included security rules (`firestore.rules`):
     ```bash
     npm install -g firebase-tools
     firebase login
     firebase deploy --only firestore:rules
     ```
   - *(Note: Please review and harden `firestore.rules` before sharing your app widely.)*
4. **Firebase Storage** (for photo/screenshot and avatar uploads):
   - Open **Build → Storage** and click **Get started**.
   - Apply the included `storage.rules` in the Storage **Rules** tab (or deploy via Firebase CLI).
5. **App Config**:
   - In **Project settings → Your apps → Web app**, copy your Firebase config object into `firebase-applet-config.json`. Keep `firestoreDatabaseId` set to `(default)` if you created a standard database, or your named Enterprise database ID.

---

## 3. TMDB API Key Instructions

1. Sign up for a free account at [themoviedb.org](https://www.themoviedb.org/signup).
2. Go to **Settings → API → Request an API Key → Developer** and copy your **API Key (v3 auth)**.
3. Configure depending on where you host:
   - **Node / AI Studio hosting (recommended, keeps key private)**: Set `TMDB_API_KEY="your_key_here"` in your server environment / Secrets panel. Reel Diary automatically calls `/api/tmdb/search`.
   - **Static GitHub Pages hosting**: Go to your GitHub repo → **Settings → Secrets and variables → Actions** and add a repository secret named `VITE_TMDB_API_KEY`. The GitHub Actions workflow injects it at build time.
   - Manual entry works seamlessly even without a TMDB key.

---

## 4. Deploying to GitHub Pages

This project includes a ready-to-use GitHub Actions workflow at `.github/workflows/deploy.yml` and dynamic `VITE_BASE_PATH` support in `vite.config.ts`.

1. Push your code to a GitHub repository on the `main` branch.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. *(Optional)* Add `VITE_TMDB_API_KEY` under **Settings → Secrets and variables → Actions** for live movie search on the static site.
5. Push any commit (or run **Actions → Deploy Reel Diary to GitHub Pages → Run workflow**).
6. Add your published domain (`https://<username>.github.io`) to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on your live site.
