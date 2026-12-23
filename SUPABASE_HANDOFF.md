# Skill Setu staging integration: resume here

The Make project is connected to Supabase, but the website still runs its marketplace in browser memory. No migrations were applied, no hosted data was written, and no live tracking or dispatch was enabled.

## Verified with read-only checks

- GitHub's `step-5.5-staging-deploy` branch contains migrations 001–008. The Make checkout has the generated Supabase connection files, not those migrations. Their existence in GitHub does not establish which migrations ran on staging.
- With the public anonymous connection, zero-row reads against `profiles`, `worker_profiles`, and `worker_documents` returned HTTP 200. This confirms those endpoints respond, not that authenticated access is correct.
- `jobs` and `job_quotes` returned PostgreSQL `42P17`: `infinite recursion detected in policy for relation "jobs"`. The GitHub baseline has a likely cause: `jobs_customer_read` queries `job_assignments`, and `assignments_participant_read` queries `jobs`. The deployed policy definitions and migration history were not inspected and are not confirmed.
- The repository has distance and trade eligibility logic, but its reviewed trade allowlist does not include the newer frontend categories or custom services. Do not promise dispatch for those categories until the database contract supports them.

## Next work

1. In the database repository, verify applied migration history and the deployed RLS policy definitions. Candidate migration 009 was tested locally against 001–008. Review it in the database repository before applying it, and confirm that migration 008's separate privacy gate has been cleared. Do not edit or replay migrations 001–008 on staging. Applying 009 to staging requires separate approval.
2. Retest marketplace access on staging with synthetic accounts, including the scope of worker location reads, RPCs, and realtime payloads. The local suite only verifies the specific job and quote reads, private customer locations, and direct-write grants it covers. Verify the customer quote acceptance contract separately; the baseline `accept_job` RPC is worker-driven.
3. Wire website sessions and server-verified roles, customer posting, worker browsing and quoting, and customer quote acceptance to the verified database contract. Check the supported service categories and keep unsupported services clearly separate.
4. Add opt-in worker presence: track only while online, stop on sign-out or when the worker goes offline, and expire stale positions server-side. Match by trade and distance and send only private, recipient-scoped alerts. Keep manual city selection as a fallback; it is not GPS-based dispatch. Verify across separate customer and worker browser sessions using synthetic locations before collecting real worker location data.

## Local policy repair

- `supabase/migrations/20261202120009_fix_marketplace_rls_recursion.sql` breaks the cycle with a caller-bound assignment check in a non-public schema and removes direct authenticated quote/assignment writes. Quote submission still uses the existing RPC. The migration refuses to run until the validated legacy-address privacy constraint from 008 exists.
- `sh supabase/tests/run_marketplace_rls.sh <001.sql> <002.sql> ... <008.sql>` takes the eight source migrations in order and runs them in disposable PostgreSQL 17/PostGIS with minimal Auth and Storage schema stand-ins. It reproduces the original error, applies 009, and checks job, quote, and assignment visibility for two customers and three workers, distance eligibility, quote submission through the RPC, and anonymous grants. The suite passed locally. No hosted Auth, Storage, PostgREST, or Realtime behavior was tested.
