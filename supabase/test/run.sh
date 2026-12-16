#!/bin/sh
# Uji supabase/*.sql dalam Postgres tempatan (bukan Supabase). Contoh:
#   PGHOST=/tmp/pgt PGPORT=5499 PGUSER=postgres sh supabase/test/run.sh
# Buat database baru masta_test setiap kali, run tiruan auth, schema, players, streak, VS, lepas tu ujian.
# Enjin chess dibanding dengan chess.js: PGDATABASE=masta_test node supabase/test/engine-test.mjs (lepas run.sh).
set -e
cd "$(dirname "$0")/.."
dropdb --if-exists masta_test >/dev/null 2>&1 || true
createdb masta_test
for f in test/stub-auth.sql schema.sql players.sql admin.sql admin-users.sql streak.sql chess-engine.sql vs.sql test/streak-test.sql test/vs-test.sql; do
  psql -X -q -v ON_ERROR_STOP=1 -d masta_test -f "$f" >/dev/null
done
echo "Semua ujian SQL lulus"
