-- ClubVault roles are assigned by a trusted administrator in Supabase Auth
-- app_metadata. Never read roles from user_metadata or browser storage.

DO $$
BEGIN
  IF to_regclass('public.transactions') IS NULL THEN
    RAISE EXCEPTION 'Expected public.transactions table; verify the database schema before applying this migration';
  END IF;
  IF to_regclass('public.settings') IS NULL THEN
    RAISE EXCEPTION 'Expected public.settings table; verify the database schema before applying this migration';
  END IF;
END
$$;

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Remove any prior permissive policies. PostgreSQL combines permissive policies
-- with OR, so leaving an old policy could bypass these role checks.
DO $$
DECLARE
  existing_policy record;
BEGIN
  FOR existing_policy IN
    SELECT tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('transactions', 'settings')
  LOOP
    EXECUTE format(
      'DROP POLICY %I ON public.%I',
      existing_policy.policyname,
      existing_policy.tablename
    );
  END LOOP;
END
$$;

REVOKE ALL ON TABLE public.transactions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.transactions TO authenticated;

CREATE POLICY "clubvault_read_transactions"
  ON public.transactions
  FOR SELECT TO authenticated
  USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'viewer'));

CREATE POLICY "clubvault_admin_insert_transactions"
  ON public.transactions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "clubvault_admin_update_transactions"
  ON public.transactions
  FOR UPDATE TO authenticated
  USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "clubvault_admin_delete_transactions"
  ON public.transactions
  FOR DELETE TO authenticated
  USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- The old custom-password implementation stored plaintext or SHA-256 password
-- values in settings. Supabase Auth now owns credentials instead.
DELETE FROM public.settings WHERE key IN ('adminPass', 'viewerPass');
REVOKE ALL ON TABLE public.settings FROM PUBLIC, anon, authenticated;
