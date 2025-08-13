### 현재 스테이징 환경DB가 자동으로 init 되지 않습니다.

''' bash
 docker cp 01-init.sql postgres-staging:/tmp/
 docker cp 02-demo-data.sql postgres-staging:/tmp/
 docker exec -i postgres-staging psql -U loggle_user_staging -d loggle_db_staging -f /tmp/01-init.sql
 docker exec -i postgres-staging psql -U loggle_user_staging -d loggle_db_staging -f /tmp/02-demo-data.sql
'''