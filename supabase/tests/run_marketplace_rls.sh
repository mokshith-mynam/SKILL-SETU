#!/bin/sh
set -eu

if [ "$#" -ne 8 ]; then
  echo 'Usage: sh supabase/tests/run_marketplace_rls.sh <001.sql> <002.sql> ... <008.sql>' >&2
  exit 2
fi

name="skillsetu-rls-test-$$"
scratch="$(mktemp -d)"
cleanup() {
  docker rm -f "$name" >/dev/null 2>&1 || true
  rm -rf "$scratch"
}
trap cleanup EXIT
trap 'exit 1' INT TERM

# No published port, mounted data, or network access for this disposable DB.
docker run -d --name "$name" --network none -e POSTGRES_HOST_AUTH_METHOD=trust postgis/postgis:17-3.5 >/dev/null
docker exec "$name" sh -c 'for i in $(seq 1 30); do pg_isready -h 127.0.0.1 -U postgres >/dev/null && exit 0; sleep 1; done; exit 1'
docker exec "$name" createdb -U postgres skillsetu_rls_test
psql_db() {
  docker exec -i "$name" psql -X -q -v ON_ERROR_STOP=1 -U postgres -d skillsetu_rls_test "$@"
}

# Minimal stand-ins for the Supabase-managed schemas. This suite tests database
# policy behavior, not hosted Auth, PostgREST, Storage, or Realtime.
psql_db <<'SQL'
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA extensions;
CREATE SCHEMA auth;
CREATE SCHEMA storage;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth, extensions TO anon, authenticated;
CREATE TABLE storage.buckets (id text PRIMARY KEY, name text, public boolean);
CREATE TABLE storage.objects (id uuid PRIMARY KEY, bucket_id text, owner_id text, name text);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION storage.foldername(name text) RETURNS text[] LANGUAGE sql IMMUTABLE AS
  $$ SELECT string_to_array(name, '/') $$;
SQL

patch=supabase/migrations/20261202120009_fix_marketplace_rls_recursion.sql
for number in 1 2 3 4 5 6 7 8; do
  if [ "$number" = 8 ]; then
    if psql_db < "$patch" > "$scratch/precondition" 2>&1; then
      echo 'Migration 009 unexpectedly ran before migration 008' >&2
      exit 1
    fi
    grep -qF 'Apply and verify the private-address migration' "$scratch/precondition"
    echo 'Verified migration 009 refuses to run before migration 008'
  fi
  psql_db < "$1" > "$scratch/migration" 2>&1 || { cat "$scratch/migration" >&2; exit 1; }
  printf 'Applied baseline migration %03d\n' "$number"
  shift
done

if psql_db > "$scratch/repro" 2>&1 <<'SQL'
SET ROLE authenticated;
SELECT count(*) FROM public.jobs;
SQL
then
  echo 'Expected to reproduce the policy cycle before migration 009' >&2
  exit 1
fi
grep -qF 'infinite recursion detected in policy for relation "jobs"' "$scratch/repro"
echo 'Reproduced the marketplace policy cycle before migration 009'
psql_db < "$patch"
psql_db < supabase/tests/marketplace_rls_regression.sql
