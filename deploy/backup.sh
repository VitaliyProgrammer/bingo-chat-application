#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")/.."

backup_dir="${BACKUP_DIR:-$HOME/bingo-backups}"
stamp="$(date +%Y-%m-%d_%H-%M)"
compose="docker compose -f docker-compose.yml -f docker-compose.prod.yml"

mkdir -p "$backup_dir"

$compose exec -T mysql sh -c \
  'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump --single-transaction --routines -uroot bingo_chat_application' \
  | gzip > "$backup_dir/db_$stamp.sql.gz"

$compose exec -T app tar -czf - -C /app uploads > "$backup_dir/uploads_$stamp.tar.gz"

find "$backup_dir" -type f -mtime +7 -delete

echo "Backup saved to $backup_dir ($stamp)"
