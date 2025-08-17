### 현재 스테이징 환경DB가 자동으로 init 되지 않습니다.

```bash
docker cp 01-init.sql postgres-staging:/tmp/
docker cp 02-demo-data.sql postgres-staging:/tmp/
# docker cp 03-extra-data.sql postgres-staging:/tmp/
docker exec -i postgres-staging psql -U loggle_user_staging -d loggle_db_staging -f /tmp/01-init.sql
docker exec -i postgres-staging psql -U loggle_user_staging -d loggle_db_staging -f /tmp/02-demo-data.sql
# docker exec -i postgres-staging psql -U loggle_user_staging -d loggle_db_staging -f /tmp/03-extra-data.sql
```

### 시연용 데이터 로드가 현재 문제가 있어 대용으로 dump 생성해 사용

```bash
pg_dump \
  -U loggle_user \
  -h 172.26.15.73 -p 5432 \
  --format=p \
  --encoding=UTF8 \
  --no-owner --no-acl \
  --verbose \
  -f backup.sql \
  loggle_db
# 또는
pg_dump -U loggle_user -h 172.26.15.73 -p 5432 \
  --format=p --inserts \
  --no-owner --no-acl --encoding=UTF8 \
  -f backup.sql \
  loggle_db

docker cp backup.sql postgres-staging:/tmp/
docker exec -i postgres-staging psql -U loggle_user_staging -d loggle_db_staging -f /tmp/backup.sql
```
