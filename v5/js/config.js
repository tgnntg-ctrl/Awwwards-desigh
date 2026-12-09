/* ---------- Supabase connection for the 12.12 wheel ----------
   Leave both empty to keep the wheel's data in this browser only.
   To share one set of records and stock between every branch counter:
   1. Supabase dashboard -> SQL Editor -> run supabase/spin.sql (once; safe to run again)
   2. Authentication -> Users -> add one user (email + password) per counter or per staff member
   3. Project Settings -> API -> copy "Project URL" and the "anon public" key here
   The anon key is meant to be public: every table is locked by row-level security, and only signed-in staff can
   read or write. A manager can also paste these two values in the back office (12.12 tab) instead of editing
   this file; that setting is kept on that one browser. */
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';
