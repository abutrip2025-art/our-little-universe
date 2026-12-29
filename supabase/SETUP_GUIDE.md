# Supabase Setup Guide — Our Little Universe

Follow these steps to configure your **completely separate** Supabase backend for `our-little-universe` with **public viewing** on `/` and **admin-only management** on `/studio`.

> **Important:** Never reuse credentials, URLs, keys, or buckets from any other project. Never put `service_role` keys in frontend code.

## 1. Create a New Supabase Project
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Click **New Project** and name it `our-little-universe`.
3. Create a unique **Database Password** and store it safely in a password manager.
4. Choose your region and click **Create new project**.

## 2. Run the Database & Security SQL Scripts
1. Open **SQL Editor** in the left sidebar.
2. Paste and run `supabase/001_schema.sql` (creates `memories`, `memory_photos`, and `special_dates`).
3. Paste and run `supabase/002_rls_and_storage.sql`:
   - Keeps RLS enabled on all tables.
   - Allows anonymous and authenticated visitors to **read (`SELECT`)** memories, photos, special dates, and music.
   - Restricts all **writes (`INSERT`, `UPDATE`, `DELETE`)** on tables and storage strictly to your authenticated admin account.
   - Configures the `our-private-memories` bucket (`photos/` and `music/`) for public reading and admin-only uploads/deletes.
4. *(Optional)* Customize the dates in `supabase/003_optional_seed.sql` and run it.
5. *(Upgrading an existing database)* Run `supabase/004_memory_captions_and_quotes.sql` to add `caption` and `romantic_quote` columns safely without affecting existing memories or photos.

## 3. Configure Admin-Only Authentication (Public Signups Disabled)
1. Open **Authentication -> Sign In / Providers** (or **Authentication -> Settings**).
2. **Disable** *"Allow new users to sign up"* so nobody else can register an account.
3. Ensure the **Email** provider is enabled.
4. Go to **Authentication -> Users** and click **Add user -> Create new user** for your admin email & password.

## 4. Configure Local Environment Variables
1. Open **Project Settings -> API**.
2. Copy the **Project URL** and the **`anon` `public`** key.
3. Add them to `our-little-universe/.env`:
   ```env
   VITE_SUPABASE_URL=https://your-new-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-new-anon-public-key
   VITE_SUPABASE_BUCKET=our-private-memories
   ```
4. Never commit `.env` to GitHub.
