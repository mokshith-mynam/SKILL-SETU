-- Run after migrations 001–009, in a disposable database only.
BEGIN;

INSERT INTO auth.users (id) VALUES
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003'), ('00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000005');

INSERT INTO public.profiles (id, role, display_name) VALUES
  ('00000000-0000-0000-0000-000000000001', 'customer', 'Test owner'),
  ('00000000-0000-0000-0000-000000000002', 'customer', 'Other customer'),
  ('00000000-0000-0000-0000-000000000003', 'worker', 'Assigned worker'),
  ('00000000-0000-0000-0000-000000000004', 'worker', 'Nearby worker'),
  ('00000000-0000-0000-0000-000000000005', 'worker', 'Distant worker');

INSERT INTO public.worker_profiles (user_id, trade, verification_status, is_available, work_location) VALUES
  ('00000000-0000-0000-0000-000000000003', 'plumbing', 'verified', false, NULL),
  ('00000000-0000-0000-0000-000000000004', 'plumbing', 'verified', true, 'SRID=4326;POINT(78.04 15.83)'),
  ('00000000-0000-0000-0000-000000000005', 'plumbing', 'verified', true, 'SRID=4326;POINT(77.59 12.97)');

INSERT INTO public.jobs (id, customer_id, trade, issue, locality, status) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'plumbing', 'Fixture assigned job', 'Private service area', 'accepted'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'plumbing', 'Fixture searching job', 'Private service area', 'searching'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'electrical', 'Fixture unrelated job', 'Private service area', 'draft');

INSERT INTO public.job_private_locations (job_id, location) VALUES
  ('10000000-0000-0000-0000-000000000002', 'SRID=4326;POINT(78.04 15.83)');
INSERT INTO public.job_assignments (job_id, worker_id) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003');
INSERT INTO public.job_quotes (job_id, worker_id, amount) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 450);

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.jobs) <> 2
     OR (SELECT count(*) FROM public.job_assignments) <> 1
     OR (SELECT count(*) FROM public.job_quotes) <> 1
     OR (SELECT count(*) FROM public.job_private_locations) <> 1 THEN
    RAISE EXCEPTION 'Customer must see their own jobs, assignment, quote, and matching location';
  END IF;
END $$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.jobs) <> 1
     OR EXISTS (SELECT 1 FROM public.job_assignments)
     OR EXISTS (SELECT 1 FROM public.job_quotes)
     OR EXISTS (SELECT 1 FROM public.job_private_locations) THEN
    RAISE EXCEPTION 'Unrelated customer must see only their own job';
  END IF;
END $$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.jobs) <> 1
     OR NOT EXISTS (SELECT 1 FROM public.jobs WHERE status = 'accepted')
     OR (SELECT count(*) FROM public.job_assignments) <> 1
     OR (SELECT count(*) FROM public.job_quotes) <> 1
     OR EXISTS (SELECT 1 FROM public.job_private_locations) THEN
    RAISE EXCEPTION 'Assigned worker must see only their assigned job and no private location';
  END IF;
END $$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000004', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.jobs) <> 1
     OR NOT EXISTS (SELECT 1 FROM public.jobs WHERE status = 'searching' AND exact_address IS NULL)
     OR EXISTS (SELECT 1 FROM public.job_assignments)
     OR EXISTS (SELECT 1 FROM public.job_quotes)
     OR EXISTS (SELECT 1 FROM public.job_private_locations) THEN
    RAISE EXCEPTION 'Nearby worker must see only the eligible searching job, without private location';
  END IF;
  PERFORM public.submit_job_quote('10000000-0000-0000-0000-000000000002', 500);
  IF (SELECT count(*) FROM public.job_quotes) <> 1 THEN
    RAISE EXCEPTION 'Quote RPC must still work for an eligible worker';
  END IF;
END $$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000005', true);
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.jobs)
     OR EXISTS (SELECT 1 FROM public.job_assignments)
     OR EXISTS (SELECT 1 FROM public.job_quotes)
     OR skillsetu_policy.is_assigned_to_job('10000000-0000-0000-0000-000000000001')
     OR has_table_privilege('public.job_assignments', 'INSERT')
     OR has_table_privilege('public.job_quotes', 'INSERT')
     OR has_table_privilege('public.job_quotes', 'UPDATE') THEN
    RAISE EXCEPTION 'Distant worker must not see jobs or manufacture quotes and assignments';
  END IF;
END $$;

SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub', '', true);
DO $$
BEGIN
  IF has_table_privilege('public.jobs', 'SELECT')
     OR has_table_privilege('public.job_quotes', 'SELECT')
     OR has_table_privilege('public.job_assignments', 'SELECT')
     OR has_schema_privilege('skillsetu_policy', 'USAGE')
     OR EXISTS (
       SELECT 1 FROM pg_catalog.pg_proc AS f
       JOIN pg_catalog.pg_namespace AS n ON n.oid = f.pronamespace
       WHERE n.nspname = 'skillsetu_policy' AND f.proname = 'is_assigned_to_job'
         AND has_function_privilege(f.oid, 'EXECUTE')
     ) THEN
    RAISE EXCEPTION 'Anonymous role must not access marketplace records or the assignment helper';
  END IF;
END $$;

ROLLBACK;
\echo Marketplace RLS regression passed
