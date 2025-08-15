# 로컬 PostgreSQL 설치 초기화 및 스키마 적용 가이드

이 문서는 로컬에 직접 설치된 PostgreSQL 데이터베이스를 초기화하고, `01-init.sql` 스크립트를 사용하여 새로운 스키마를 적용하는 절차를 안내합니다. 이 과정은 데이터베이스의 모든 내용을 삭제하고 `01-init.sql`에 정의된 상태로 되돌립니다.

## 전제 조건

*   로컬에 PostgreSQL이 설치되어 있고 실행 중이어야 합니다.
*   `{슈퍼유저}` 슈퍼유저의 비밀번호를 알고 있어야 합니다 (또는 `peer` 인증이 설정된 경우 `postgres` OS 사용자 접근 권한).
*   초기화할 데이터베이스의 이름을 알고 있어야 합니다.

## 초기화 절차

다음 단계를 순서대로 진행합니다.

### 1. `postgres` OS 사용자로 전환

`psql` 명령어를 실행하기 위해 `postgres` 운영체제(OS) 사용자로 전환합니다. 이는 `peer` 인증 방식이 설정된 경우 필수적입니다.

```bash
sudo -i -u postgres
```
(이 명령어를 실행하면 현재 사용자(`devops`)의 `sudo` 비밀번호를 입력해야 할 수 있습니다.)

### 2. 초기화할 데이터베이스 이름 확인 (선택 사항)

만약 초기화할 데이터베이스 이름을 모른다면, 다음 명령어를 사용하여 현재 PostgreSQL 인스턴스에 존재하는 데이터베이스 목록을 확인할 수 있습니다.

```bash
psql -l "sslmode=require"
```
(SSL이 활성화된 경우 `sslmode=require`를 포함합니다. `psql`이 자동으로 SSL을 협상할 수 있다면 생략해도 됩니다.)

출력에서 초기화하려는 데이터베이스 이름을 확인합니다. 이 가이드에서는 `{DB이름}`를 예시로 사용합니다.

### 3. 기존 데이터베이스 삭제

초기화하려는 데이터베이스의 모든 내용을 삭제합니다. 이 작업은 되돌릴 수 없으므로 신중하게 진행하십시오.

```bash
psql -c "DROP DATABASE {DB이름};" "sslmode=require"
```
(SSL이 활성화된 경우 `sslmode=require`를 포함합니다.)

### 4. 새 데이터베이스 생성

삭제된 데이터베이스와 동일한 이름으로 새 데이터베이스를 생성합니다. 이때, 해당 데이터베이스의 소유자도 지정하는 것이 좋습니다.

```bash
psql -c "CREATE DATABASE {DB이름} WITH OWNER {소유자계정};" "sslmode=require"
```
(SSL이 활성화된 경우 `sslmode=require`를 포함합니다. `{소유자계정}`는 해당 데이터베이스의 소유자 계정입니다.)

### 5. 초기화 스크립트 실행

`01-init.sql` 스크립트를 새로 생성된 데이터베이스에 적용하여 테이블 스키마 및 초기 데이터를 생성합니다.

**주의:** `01-init.sql` 파일에 대한 읽기 권한이 없거나 `psql`이 해당 파일을 찾지 못하는 경우 "Permission denied" 오류가 발생할 수 있습니다. 이 경우, 스크립트 파일을 `/tmp/` 디렉토리로 복사한 후 실행하는 것이 일반적인 해결책입니다.

**파일 복사 (현재 사용자(`devops`)로 실행):**
```bash
cp {init.sql 파일의 위치}/01-init.sql /tmp/
```

**스크립트 실행 (`postgres` OS 사용자로 실행):**
```bash
# psql -d loggle_db -f /tmp/01-init.sql
# 위 방식은 postgres 계정으로 생성해 테이블 권한문제 발생

psql -h 172.26.15.73 -U loggle_user -d loggle_db -f /tmp/02-demo-data.sql
```

이 단계를 완료하면 `loggle_db`는 `01-init.sql`에 정의된 최신 스키마와 데이터로 초기화됩니다.

psql -h 172.26.15.73 -U loggle_user -d loggle_db -f /tmp/02-demo-data.sql