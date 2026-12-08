# CineHub setup guide

CineHub is a static movie-discovery front end with optional Supabase authentication and database support. Use it only for movies you own, have permission to distribute, or that are lawfully downloadable in your jurisdiction.

## 1. Publish with GitHub Pages

1. Upload `index.html`, `styles.css`, `app.js`, and `supabase-schema.sql` to the root of your GitHub repository.
2. In GitHub, open **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then Save.
5. Wait for the published URL to appear in the Pages panel.

## 2. Configure Supabase

1. Create a project at https://supabase.com/.
2. Open **SQL Editor → New query**.
3. Paste all of `supabase-schema.sql` and run it.
4. Open **Project Settings → API** (or API Keys).
5. Copy the Project URL and the anon/publishable key.
6. In `app.js`, replace:
   - `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE`
   - `PASTE_YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY_HERE`
7. Commit and push the changed `app.js` to GitHub.

The anon/publishable key is designed for browser use when Row Level Security is enabled. NEVER put a `service_role`, secret, database password, or personal access token in `app.js` or any public repository.

## 3. Create the first admin

1. In Supabase, open **Authentication → Users**.
2. Add a user with an email and a strong password that you control.
3. Copy that user's UUID.
4. Open **SQL Editor** and run this, replacing the example UUID:

```sql
insert into public.profiles (id, role)
values ('YOUR-AUTH-USER-UUID', 'admin')
on conflict (id) do update set role = 'admin';
```

5. Sign in on CineHub using that email and password.
6. Only the admin profile can insert, update, or delete movie listings.

Do not expose public sign-up unless you intentionally build and secure a registration flow.

## 4. Add films

In the Admin dialog, enter title, year, category, language, poster URL, description and (optionally) an authorized download URL. Tick the rights confirmation. Use HTTPS links. The website stores metadata and links; it does not host movie files itself.

## 5. Before launch

- Test the site on desktop and mobile.
- Confirm that every film and poster is licensed or otherwise lawfully distributable.
- Check download destinations and avoid deceptive ads, forced redirects or executable downloads.
- Review Supabase usage limits and configure backups/monitoring as needed.
- A GitHub Pages site is public. Never commit passwords, secret keys or private files.

## 6. No-code route

If you prefer visual editing, use WordPress.com or another reputable site builder. Free plans may restrict custom domains, storage, plugins and downloads. A no-code site still needs permission for every film distributed.
