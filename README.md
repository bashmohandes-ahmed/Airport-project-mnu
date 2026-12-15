# Mansoura Airport Management — deployment package

## Included
- React + Vite application at the repository root.
- Supabase URL and publishable key in `.env` for local use.
- Correct primary-key handling for the app's UUID columns and relation dropdowns.
- PostgreSQL schema and fictional linked demo data in `supabase/`.

## Important: deploy to Vercel
This archive is prepared for Vercel/GitHub import, but it cannot delete or replace your live Vercel project automatically.
1. Back up the existing project and database.
2. Replace the files in the existing GitHub repository with the contents of this archive, or create a new repository and upload these files.
3. In Vercel, import that repository (or redeploy the existing project after pushing the replacement files).
4. In Vercel → Project Settings → Environment Variables, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   Use the values from your Supabase project. The local `.env` file is not uploaded by Git because it is ignored.
5. Deploy.

## Supabase database
The project expects the table/column definitions in `supabase/schema.sql`.
The demo records are in `supabase/seed_demo_data.sql`.
Do NOT run the schema blindly against your existing database: back it up first and compare its structure. `CREATE TABLE IF NOT EXISTS` will not modify existing incompatible tables. Run the seed script only after confirming the schema matches.

## Security
The publishable key is intended for browser use. Never put a Supabase secret/service-role key in the frontend. Demo passenger details are fictional.
