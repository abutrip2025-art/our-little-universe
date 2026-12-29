# Our Little Universe ❤️

A completely independent, private romantic digital scrapbook and chronological anniversary website celebrating our **2nd Anniversary on 10 January 2027**.

---

## Independence & Security Guarantees

- **100% Standalone Project:** Zero shared code, databases, credentials, buckets, or deployments with any other application.
- **Dedicated Supabase Backend:** Uses its own `our-little-universe` Supabase PostgreSQL database, Auth, and Storage bucket (`our-private-memories`).
- **Public Viewing, Admin-Only Editing:** Visitors can browse `/` without logging in, while `/studio` requires admin authentication (`public signup` disabled).
- **Strict Row Level Security (RLS):** Anonymous and authenticated visitors can only `SELECT` published content; only the authenticated admin account can `INSERT`, `UPDATE`, or `DELETE` records and media.
- **Media Storage (`photos/` & `music/`):** Public read access for displaying photos and playing music, with uploads, updates, and deletions locked to the authenticated admin.

---

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, React Router
- **Styling & Animation:** Tailwind CSS, Framer Motion, Lucide React
- **Backend & Storage:** Supabase PostgreSQL, Supabase Auth, Supabase Storage
- **Testing:** Vitest, React Testing Library, jsdom

---

## Project Structure

```text
our-little-universe/
├── public/
│   └── favicon.svg
├── src/
│   ├── admin/
│   │   └── MemoryStudioPage.jsx
│   ├── components/
│   │   ├── AnniversaryCelebration.jsx
│   │   ├── FloatingMusicBar.jsx
│   │   ├── LoveLetterEnvelope.jsx
│   │   ├── MemoriesGallery.jsx
│   │   ├── MemoryModal.jsx
│   │   ├── MusicPlayerSection.jsx
│   │   ├── Navbar.jsx
│   │   ├── OnThisDaySection.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── RelationshipCounter.jsx
│   │   ├── SpecialDatesSection.jsx
│   │   ├── StarlightBackdrop.jsx
│   │   └── StoryTimeline.jsx
│   │   └── WelcomeHero.jsx
│   ├── hooks/
│   │   ├── useAuth.jsx
│   │   ├── useMusicPlayer.jsx
│   │   └── useUniverseData.js
│   ├── lib/
│   │   ├── coupleConfig.js
│   │   ├── dateUtils.js
│   │   ├── memoriesApi.js
│   │   ├── storage.js
│   │   └── supabase.js
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   └── UniverseHomePage.jsx
│   ├── styles/
│   │   └── index.css
│   ├── test/
│   └── App.jsx
│   └── main.jsx
├── supabase/
│   ├── 001_schema.sql
│   ├── 002_rls_and_storage.sql
│   ├── 003_optional_seed.sql
│   └── SETUP_GUIDE.md
├── .env.example
├── package.json
├── vercel.json
└── vite.config.js
```

---

## 1. Create Your Independent Supabase Project

Follow [supabase/SETUP_GUIDE.md](./supabase/SETUP_GUIDE.md) for full details:

1. Create a brand-new Supabase project named **`our-little-universe`**.
2. Open **SQL Editor** and run `supabase/001_schema.sql`.
3. Run `supabase/002_rls_and_storage.sql` to enable RLS and create the private `our-private-memories` bucket.
4. *(Optional)* Customize and run `supabase/003_optional_seed.sql` for initial relationship milestones.
5. In **Authentication -> Settings**, **disable** new user signups.
6. In **Authentication -> Users**, manually invite or create the two partner accounts.

---

## 2. Environment Variables

Copy `.env.example` to `.env` (already created locally, ignored by Git) and fill in the credentials from your new `our-little-universe` Supabase project (**Project Settings -> API**):

```env
VITE_SUPABASE_URL=https://your-new-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-new-anon-public-key
VITE_SUPABASE_BUCKET=our-private-memories
```

> Never put a `service_role` key or database password in `.env` or frontend code, and never commit `.env` to GitHub.

---

## 3. Local Development & Testing

```bash
cd our-little-universe
npm install
npm run dev
```

Run automated tests and production build verification:

```bash
npm test
npm run build
```

---

## 4. Independent GitHub & Vercel Deployment

1. **Create a new Private GitHub Repository** (e.g., `our-little-universe`) — do **not** push into any existing repository.
2. Push this `our-little-universe` directory to the new private repository:
   ```bash
   cd our-little-universe
   git init
   git add .
   git commit -m "Initial commit: Our Little Universe private anniversary app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/our-little-universe.git
   git push -u origin main
   ```
3. **Create a new Vercel Project:**
   - Import the new private `our-little-universe` GitHub repository in Vercel.
   - Framework Preset: **Vite** (`npm run build`, output directory `dist`).
   - Add Environment Variables in Vercel Project Settings:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_SUPABASE_BUCKET` = `our-private-memories`
   - Deploy! `vercel.json` handles SPA routing and sets `X-Robots-Tag: noindex, nofollow`.
4. **Update Supabase Redirect URLs:**
   - In Supabase **Authentication -> URL Configuration**, set **Site URL** to your new Vercel deployment URL.
