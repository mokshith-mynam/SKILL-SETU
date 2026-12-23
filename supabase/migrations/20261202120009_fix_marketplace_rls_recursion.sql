-- Apply only after migration 008 has been separately reviewed and applied.
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.jobs'::regclass
      AND conname = 'jobs_exact_address_must_be_private'
      AND convalidated
  ) THEN
    RAISE EXCEPTION 'Apply and verify the private-address migration before restoring marketplace reads';
  END IF;
END;
$$;

CREATE SCHEMA IF NOT EXISTS skillsetu_policy;
REVOKE ALL ON SCHEMA skillsetu_policy FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA skillsetu_policy TO authenticated;

-- Evaluating a job policy must not evaluate the assignment policy, which itself
-- reads jobs. The helper only checks the authenticated caller's own membership.
CREATE OR REPLACE FUNCTION skillsetu_policy.is_assigned_to_job(p_job_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
SET row_security = off
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.job_assignments AS a
    WHERE a.job_id = p_job_id AND a.worker_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION skillsetu_policy.is_assigned_to_job(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION skillsetu_policy.is_assigned_to_job(uuid) TO authenticated;

DROP POLICY IF EXISTS jobs_customer_read ON public.jobs;
CREATE POLICY jobs_customer_read ON public.jobs FOR SELECT TO authenticated
USING (
  customer_id = (SELECT auth.uid())
  OR (SELECT public.is_admin())
  OR skillsetu_policy.is_assigned_to_job(id)
);

-- Do not let a caller manufacture membership or a quote that can become an
-- assignment. Existing SECURITY DEFINER marketplace RPCs remain callable.
REVOKE INSERT, UPDATE ON public.job_assignments, public.job_quotes FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS assignments_worker_insert ON public.job_assignments;
DROP POLICY IF EXISTS quotes_worker_insert ON public.job_quotes;
DROP POLICY IF EXISTS quotes_worker_update ON public.job_quotes;

COMMIT;
