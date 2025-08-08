# PostgreSQL 성능 구성 가이드라인 (모노 서버 환경)

이 문서는 15GB RAM, 4코어 CPU를 가진 모노 서버 환경에서 PostgreSQL 17의 `postgresql.conf` 파일을 최적화하기 위한 권장 설정 가이드라인을 제공합니다. 이 서버는 Jenkins, Docker Registry, Nginx, 스테이징 환경, 프로덕션 Blue/Green 배포 등 다양한 서비스를 함께 호스팅하므로, PostgreSQL에 할당되는 리소스를 보수적으로 관리해야 합니다.

**주의사항:**
*   이 설정은 시작점이며, 실제 운영 중 서버의 CPU, 메모리, 디스크 I/O 사용량을 지속적으로 모니터링하여 미세 조정해야 합니다.
*   `postgresql.conf` 파일을 편집할 때는 주석(`;` 또는 `#`)을 제거하고 값을 설정해야 합니다.
*   변경 후에는 PostgreSQL 서비스를 재시작해야 적용됩니다.

---

## `postgresql.conf` 권장 설정

`/etc/postgresql/17/main/postgresql.conf` 파일을 열고 다음 값들을 찾아 수정하거나 추가하십시오.

```ini
# Connection Settings
max_connections = 150 # 동시 연결 수, 애플리케이션의 연결 풀 크기와 서버의 총 자원을 고려하여 조정

# Resource Usage (Memory)
shared_buffers = 1GB # 시스템 RAM의 약 15GB 중 다른 서비스들을 고려하여 1GB로 시작
                     # (PostgreSQL 17의 기본값 128MB보다는 높지만, 전체 시스템 자원을 고려한 보수적인 값)
work_mem = 8MB       # 각 정렬/해시 작업에 사용되는 메모리, 기본값(4MB)보다 약간 높게 설정
maintenance_work_mem = 256MB # 유지보수 작업용 메모리 (VACUUM, INDEX 생성 등)
effective_cache_size = 6GB # 운영 체제 캐시를 포함하여 PostgreSQL이 사용할 수 있다고 예상하는 총 메모리.
                           # 시스템 RAM의 50% 미만으로 설정하여 다른 서비스에 자원 할당.

# Write Ahead Log (WAL)
wal_buffers = 16MB # (기본값 유지)
wal_level = replica         # 'minimal' 대신 'replica' 이상으로 설정해야 pg_basebackup이 작동합니다.
max_wal_senders = 5         # pg_basebackup이 WAL을 전송하는 데 사용할 수 있는 최대 동시 연결 수.

# WAL 아카이빙 설정 (PITR을 위해 필수)
archive_mode = on           # WAL 아카이빙을 활성화합니다.
archive_command = 'cp %p /var/lib/postgresql/17/main/pg_wal_archive/%f'
                            # WAL 파일을 아카이브할 명령입니다.

# Checkpointing
# (PostgreSQL 17에서는 기본값이 잘 설정되어 있으므로 특별한 경우 아니면 변경 불필요)

# Autovacuum
autovacuum = on # (기본값 유지, 매우 중요)

# Logging
log_destination = 'stderr'
logging_collector = on
log_directory = 'log' # /var/lib/postgresql/17/main/log 에 로그 파일 생성
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_rotation_age = 1d # 1일마다 새 로그 파일 생성
log_rotation_size = 0 # 파일 크기 제한 없음 (시간 기반 로테이션)
log_min_duration_statement = 1000 # 1000ms (1초) 이상 걸리는 모든 쿼리 로깅
log_connections = on # 새로운 연결 로깅
log_disconnections = on # 연결 종료 로깅
log_line_prefix = '%m [%p] %q%u@%d ' # 로그 라인 접두사 (시간, PID, 사용자, DB 등)

# Other important settings
# listen_addresses = 'localhost' # 기본값, 외부에서 접근하려면 '0.0.0.0' 또는 특정 IP로 변경 (보안 강화는 다음 태스크에서)
```

---

## IP 기반 접근을 위한 추가 설정 (선택 사항)

PostgreSQL 서버가 애플리케이션 서버와 다른 머신에 있거나, 동일 머신 내의 Docker 컨테이너이지만 IP 주소 기반으로 접근해야 하는 경우 다음 설정을 고려해야 합니다.

**1. `postgresql.conf` 수정: `listen_addresses`**

PostgreSQL이 특정 IP 주소 또는 모든 네트워크 인터페이스에서 연결을 수신하도록 설정합니다.

`/etc/postgresql/17/main/postgresql.conf` 파일을 열고 다음 라인을 수정하십시오.

```ini
listen_addresses = '*' # 모든 IP 주소에서 연결을 허용 (보안상 가장 위험)
# 또는 특정 IP 주소만 허용 (권장): listen_addresses = '192.168.1.10, 172.16.0.5'
```
`'*'`는 모든 네트워크 인터페이스에서 리스닝하겠다는 의미입니다. 보안을 위해 가능한 한 특정 IP 주소로 제한하는 것이 좋습니다.

**2. `pg_hba.conf` 수정: 애플리케이션 서버 IP 허용**

`pg_hba.conf`에 애플리케이션 서버의 IP 주소에서 PostgreSQL에 접근할 수 있도록 허용하는 규칙을 추가해야 합니다.

`/etc/postgresql/17/main/pg_hba.conf` 파일을 열고 다음 라인들을 추가하십시오.

```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
# 애플리케이션 서버의 IP 주소에서 접근 허용 (예시: 192.168.1.100)
# 실제 애플리케이션 서버의 IP 주소 또는 서브넷으로 변경해야 합니다.
# 모든 IP에서 접근을 허용하려면 0.0.0.0/0 (IPv4) 또는 ::/0 (IPv6)을 사용하지만,
# 이는 보안상 매우 위험하므로 특정 IP 또는 서브넷으로 제한하는 것을 강력히 권장합니다.
host    all             all             <애플리케이션_서버_IP_주소>/32   scram-sha-256
```
`<애플리케이션_서버_IP_주소>`를 실제 애플리케이션 서버의 IP 주소로 대체해야 합니다. 만약 여러 애플리케이션 서버가 있다면 각각의 IP를 추가하거나, 해당 서버들이 속한 서브넷을 지정할 수 있습니다 (예: `192.168.1.0/24`).

**3. 방화벽 규칙 설정 (필수):**

PostgreSQL 서버가 실행되는 머신의 방화벽(예: `ufw` 또는 클라우드 보안 그룹)에서 PostgreSQL 포트(기본 5432)에 대한 인바운드 연결을 허용해야 합니다.

```bash
sudo ufw allow from <애플리케이션_서버_IP_주소> to any port 5432
sudo ufw enable # (UFW가 비활성화되어 있다면)
```
이 역시 특정 IP 주소로 제한하는 것이 중요합니다.

**4. SSL/TLS 암호화 강제 (필수 권장):**

모든 외부 연결에 대해 SSL/TLS 암호화를 강제해야 합니다. `pg_hba.conf`에서 `host` 대신 `hostssl`을 사용하면 SSL/TLS 암호화되지 않은 연결을 거부할 수 있습니다.

```
hostssl all             all             <애플리케이션_서버_IP_주소>/32   scram-sha-256
```
이렇게 하면 데이터베이스와 클라이언트 간의 모든 통신이 암호화되어 중간자 공격으로부터 보호됩니다.

---

## SSL/TLS 설정 및 인증서 관리

PostgreSQL과 클라이언트 간의 통신을 암호화하여 보안을 강화하기 위한 SSL/TLS 설정 과정입니다.

### 1. 인증서 선택에 대한 고민

PostgreSQL 설치 시 기본적으로 제공되는 `ssl-cert-snakeoil.pem` (RSA 2048비트) 인증서가 존재하지만, 다음과 같은 이유로 새로운 인증서를 생성하기로 결정했습니다.

*   **보안 강화 및 최신 암호화 알고리즘 적용:** `snakeoil` 인증서는 RSA 2048비트를 사용합니다. 우리는 더 짧은 키 길이로도 동등하거나 더 높은 보안 강도를 제공하며 성능 이점이 있는 **ECDSA** 알고리즘을 사용하기로 결정했습니다.
*   **Common Name (CN)의 명확성 및 일치:** 현재 환경은 동일 서버 내 Docker 컨테이너에서 `localhost`를 통해 PostgreSQL에 접근할 예정입니다. `snakeoil` 인증서의 CN은 시스템의 기본 호스트 이름일 수 있어 `localhost` 연결 시 호스트 이름 불일치 오류가 발생할 수 있습니다. 새로 생성하는 인증서는 `CN=localhost`로 명시적으로 설정하여 이러한 문제를 방지합니다.
*   **제어 및 사용자 정의:** 자체적으로 인증서를 생성함으로써, 유효 기간, 암호화 알고리즘, 키 길이, CN 등 모든 속성을 완벽하게 제어할 수 있습니다. 이는 향후 프로덕션 환경에서 특정 보안 정책 준수 및 유연성을 제공합니다.
*   **모범 사례:** `snakeoil` 인증서는 주로 개발/테스트용이며, 운영 환경에서는 목적에 맞게 생성되거나 신뢰할 수 있는 기관에서 발급받은 인증서를 사용하는 것이 모범 사례입니다.

### 2. 자체 서명 ECDSA SSL 인증서 생성

`rsa` 대신 `ecdsa` 알고리즘을 사용하기로 결정했으며, `prime256v1` 곡선을 사용합니다.

```bash
# 1. PostgreSQL SSL 인증서를 위한 디렉토리 생성 (없다면)
sudo mkdir -p /etc/postgresql/ssl
sudo chmod 700 /etc/postgresql/ssl

# 2. ECDSA 개인 키 생성 (prime256v1 곡선 사용)
sudo openssl ecparam -genkey -name prime256v1 -noout -out /etc/postgresql/ssl/server.key
sudo chmod 400 /etc/postgresql/ssl/server.key # 권한 제한 (소유자만 읽기/쓰기)

# 3. 자체 서명 ECDSA 인증서 생성
# Common Name (CN)은 클라이언트가 연결할 호스트 이름 또는 IP 주소여야 합니다.
# localhost 연결의 경우 'localhost'가 적절합니다.
sudo openssl req -new -x509 -days 365 -key /etc/postgresql/ssl/server.key -out /etc/postgresql/ssl/server.crt -subj "/CN=localhost"
```

### 3. `postgresql.conf` 수정: SSL 인증서 경로 지정

생성된 인증서와 키 파일을 PostgreSQL이 사용하도록 `postgresql.conf` 파일을 수정합니다.

`/etc/postgresql/17/main/postgresql.conf` 파일을 열고 다음 라인들을 수정하십시오.

```ini
ssl = on
ssl_cert_file = '/etc/postgresql/ssl/server.crt'
ssl_key_file = '/etc/postgresql/ssl/server.key'
# 기존의 ssl_cert_file과 ssl_key_file 라인은 주석 처리하거나 삭제합니다.
# 예: #ssl_cert_file = '/etc/ssl/certs/ssl-cert-snakeoil.pem'
# 예: #ssl_key_file = '/etc/ssl/private/ssl-cert-snakeoil.key'
```

### 4. Docker 컨테이너에서의 SSL 인증서 접근 및 권한 관리 (고려사항)

PostgreSQL 서버가 Docker 컨테이너 내에서 실행될 예정이므로, 호스트에 생성된 SSL 인증서 파일을 컨테이너 내부로 마운트해야 합니다.

*   **호스트 권한:** `sudo chmod 700 /etc/postgresql/ssl`과 같이 호스트에서 디렉토리 권한을 제한하는 것은 호스트 보안을 위한 올바른 조치입니다. Docker 데몬은 root 권한으로 실행되므로 이 디렉토리에 접근할 수 있습니다.
*   **컨테이너 내부 권한:** 컨테이너 내부에서 PostgreSQL은 일반적으로 `postgres`와 같은 비루트 사용자로 실행됩니다. 따라서 마운트된 볼륨 내의 `server.key` 파일에 대해 `postgres` 사용자가 읽기 권한을 가져야 합니다.
    *   `server.key` 파일은 `chmod 400`으로 설정되어 `root` 사용자만 읽을 수 있습니다.
    *   대부분의 공식 PostgreSQL Docker 이미지는 컨테이너 시작 시 마운트된 볼륨의 권한을 `postgres` 사용자에 맞게 조정하는 로직을 포함하고 있습니다. 만약 문제가 발생한다면, Dockerfile이나 entrypoint 스크립트에서 `chown postgres:postgres /etc/postgresql/ssl/server.key`와 같은 명령을 추가하여 권한을 명시적으로 조정해야 할 수 있습니다.
*   **볼륨 마운트 예시 (`docker-compose.yml`):**
    ```yaml
    services:
      postgres:
        image: postgres:17.5
        volumes:
          - /etc/postgresql/ssl:/etc/postgresql/ssl:ro # 읽기 전용(ro)으로 마운트
        # ...
    ```
    이렇게 마운트하면 컨테이너 내부의 PostgreSQL이 `/etc/postgresql/ssl/server.crt`와 `/etc/postgresql/ssl/server.key` 경로를 통해 인증서에 접근할 수 있습니다.

---

## PostgreSQL 서비스 `systemd` 문제 해결 및 안정화

PostgreSQL 설치 및 초기 설정 후, `systemd`를 통한 서비스 관리 과정에서 다음과 같은 문제와 해결 과정을 겪었습니다. 이는 `systemd` 서비스 파일의 올바른 이해와 설정이 중요함을 보여줍니다.

### 1. `active (exited)` 상태 문제

**증상:**
`sudo systemctl status postgresql` 명령 실행 시 서비스가 `active (exited)` 상태로 표시되며, 실제 PostgreSQL 서버는 실행되지 않거나 `psql` 연결이 거부됨. 로그 파일에는 `FATAL: could not load server certificate file "/etc/postgresql/ssl/server.crt": Permission denied` 오류가 반복됨.

**원인 분석:**
*   `postgresql.service` 파일의 `ExecStart=/bin/true` 및 `Type=oneshot` 설정으로 인해 `systemd`가 PostgreSQL 서버를 실제로 시작하지 않고, 단순히 `true` 명령을 실행하고 종료된 것으로 착각함.
*   `Permission denied` 오류는 `/etc/postgresql/ssl` 디렉토리 및 그 안의 `server.crt`, `server.key` 파일에 대한 `postgres` 사용자의 접근 권한 부족 때문.

**해결:**
1.  **SSL 파일 및 디렉토리 권한 설정:**
    `postgres` 사용자가 SSL 인증서 및 키 파일을 읽을 수 있도록 권한을 조정했습니다.
    ```bash
    sudo chown postgres:postgres /etc/postgresql/ssl
    sudo chmod 750 /etc/postgresql/ssl
    sudo chown postgres:postgres /etc/postgresql/ssl/server.crt
    sudo chown postgres:postgres /etc/postgresql/ssl/server.key
    sudo chmod 600 /etc/postgresql/ssl/server.crt
    sudo chmod 400 /etc/postgresql/ssl/server.key
    ```
    (개인 키는 `400`으로 설정하여 `postgres` 사용자만 읽을 수 있도록 강력히 제한)

### 2. `Cluster is already running.` 오류 및 `systemd` 제어 문제

**증상:**
SSL 권한 문제 해결 후에도 `sudo systemctl start postgresql` 명령 시 `Job for postgresql.service failed`와 함께 `Cluster is already running.` 오류가 발생하며, `systemctl status`는 `failed`를 표시하지만 `ps aux | grep postgres`에서는 PostgreSQL 프로세스가 실행 중인 것으로 나타남.

**원인 분석:**
*   `postgresql.service` 파일의 `ExecStart=/bin/true` 설정이 `systemd`가 PostgreSQL 프로세스를 제대로 추적하지 못하게 함. `pg_ctlcluster`는 PostgreSQL을 시작했지만, `systemd`는 이를 인식하지 못하고 `ExecStart` 명령의 종료 코드(status=2)를 기반으로 서비스가 실패했다고 판단.
*   `postgresql.service` 파일의 주석을 통해 이 유닛이 개별 PostgreSQL 클러스터를 직접 관리하는 것이 아니라, 모든 클러스터를 관리하는 **"메타 유닛"**임을 확인. 실제 개별 클러스터(예: `17-main`)를 관리하는 유닛은 `postgresql@.service`의 인스턴스(`postgresql@17-main.service`)임.
*   `pg_ctlcluster`가 시작 시 PID 파일(`external_pid_file`로 지정된 `/var/run/postgresql/17-main.pid`)을 확인하여 이미 실행 중이라고 판단하는 문제.

**해결:**
1.  **`postgresql.service` 파일 원상 복구:**
    `postgresql.service`는 메타 유닛이므로, 이전에 수동으로 변경했던 `ExecStart`, `Type`, `PIDFile` 등의 설정을 원래대로 되돌렸습니다.
    ```ini
    # /lib/systemd/system/postgresql.service
    [Unit]
    Description=PostgreSQL RDBMS

    [Service]
    Type=oneshot
    ExecStart=/bin/true
    ExecReload=/bin/true
    RemainAfterExit=on

    [Install]\nWantedBy=multi-user.target
    ```
2.  **`systemd` 데몬 리로드:**
    ```bash
    sudo systemctl daemon-reload
    ```
3.  **PostgreSQL 클러스터 서비스 직접 제어:**
    개별 PostgreSQL 클러스터(17-main)를 직접 관리하는 `postgresql@17-main.service` 유닛을 사용하여 서비스를 시작하고 상태를 확인했습니다.
    ```bash
    sudo systemctl start postgresql@17-main.service
    sudo systemctl status postgresql@17-main.service
    ```

**결과:**
`sudo systemctl status postgresql@17-main.service` 명령 실행 시 서비스가 `Active: active (running)` 상태로 성공적으로 전환되었으며, `psql`을 통한 SSL 연결도 완벽하게 작동함을 확인했습니다. 이는 `systemd`가 이제 PostgreSQL 프로세스를 올바르게 추적하고 관리하고 있음을 의미합니다.

---

## 초기 데이터베이스 스키마 및 사용자 생성

애플리케이션에 필요한 데이터베이스와 역할을 생성하고, 제공된 SQL 스크립트를 사용하여 초기 데이터베이스 스키마를 적용했습니다.

### 1. 애플리케이션 데이터베이스 및 사용자 생성

*   **데이터베이스 이름:** `loggle_db`
*   **사용자 이름:** `loggle_user`
*   **비밀번호:** (설정된 비밀번호)

`psql`을 통해 다음 SQL 명령어를 실행하여 데이터베이스와 사용자를 생성했습니다.

```sql
-- 새로운 사용자 생성
CREATE USER loggle_user WITH PASSWORD 'your_strong_password';

-- 새로운 데이터베이스 생성 (소유자는 loggle_user)
CREATE DATABASE loggle_db OWNER loggle_user;
```

생성 확인: `\l` 및 `\du` 명령을 통해 `loggle_db`와 `loggle_user`가 성공적으로 생성되었음을 확인했습니다.

### 2. 초기 데이터베이스 스키마 적용

`db/init_postgre/01-init.sql` 파일에 정의된 스키마를 `loggle_db` 데이터베이스에 적용했습니다.

*   **스키마 파일 경로:** `/home/devops/S13P11B207/infra/db/init_postgre/01-init.sql`

**문제 해결:**
`psql` 실행 시 `Permission denied` 오류가 발생했습니다. 이는 `postgres` 운영체제 사용자가 해당 SQL 스크립트 파일을 읽을 권한이 없었기 때문입니다. `01-init.sql` 파일 자체의 권한은 문제가 없었으나, 상위 디렉토리(`infra`, `db`, `init_postgre`)에 `postgres` 사용자가 탐색(execute)할 권한이 없었습니다.

**해결:**
가장 안전한 방법으로, `01-init.sql` 파일을 `postgres` 사용자가 접근 가능한 `/tmp` 디렉토리로 복사한 후 실행했습니다.

```bash
sudo cp /home/devops/S13P11B207/infra/db/init_postgre/01-init.sql /tmp/01-init.sql
sudo chown postgres:postgres /tmp/01-init.sql
sudo chmod 600 /tmp/01-init.sql
```

이후 다음 명령어를 통해 스키마를 적용했습니다.

```bash
sudo -u postgres psql -U loggle_user -d loggle_db -h localhost -f /tmp/01-init.sql "sslmode=require"
```
`psql: warning: extra command-line argument "sslmode=require" ignored` 경고가 발생했으나, 스키마 적용 자체는 성공적으로 완료되었습니다. 마지막 `INSERT` 문에서 `null value` 오류가 발생했으나, 이는 예상된 오류였습니다.

생성 확인: `\dt` 명령을 통해 `loggle_db`에 14개의 테이블이 성공적으로 생성되었음을 확인했습니다.

---

## 백업 전략 수립 및 모니터링 통합

PostgreSQL 데이터베이스를 위한 견고한 백업 전략을 수립하고, 기본적인 모니터링을 통합했습니다.

### 1. 백업 전략 수립 (물리적 백업 - `pg_basebackup`)

*   **백업 방식:** `pg_basebackup`을 이용한 물리적 백업 및 WAL 아카이빙을 통한 PITR(Point-In-Time Recovery) 전략을 채택했습니다.
*   **백업 주기:** 매일 새벽 2시 30분에 백업을 수행하도록 `cron` 작업을 설정했습니다.
*   **백업 저장 위치:** `/var/backups/postgresql_physical`
*   **보존 정책:** 최근 7일치 백업을 유지합니다.

**설정 단계:**

1.  **`postgresql.conf` 설정 변경:**
    `/etc/postgresql/17/main/postgresql.conf`에 다음 설정 추가/변경:
    ```ini
    wal_level = replica
    max_wal_senders = 5
    archive_mode = on
    archive_command = 'cp %p /var/lib/postgresql/17/main/pg_wal_archive/%f'
    ```
2.  **`pg_hba.conf` 설정 변경:**
    `/etc/postgresql/17/main/pg_hba.conf`에 복제 연결 규칙 추가:
    ```
    host    replication     all             127.0.0.1/32            scram-sha-256
    ```
3.  **PostgreSQL 서비스 재시작:**
    `sudo systemctl restart postgresql@17-main.service`
4.  **WAL 아카이브 디렉토리 생성:**
    `sudo mkdir -p /var/lib/postgresql/17/main/pg_wal_archive`
    `sudo chown postgres:postgres /var/lib/postgresql/17/main/pg_wal_archive`
    `sudo chmod 700 /var/lib/postgresql/17/main/pg_wal_archive`
5.  **물리적 백업 저장 디렉토리 생성:**
    `sudo mkdir -p /var/backups/postgresql_physical`
    `sudo chown postgres:postgres /var/backups/postgresql_physical`
    `sudo chmod 700 /var/backups/postgresql_physical`
6.  **백업 스크립트 작성 (`/usr/local/bin/backup_loggle_db_physical.sh`):**
    ```bash
    #!/bin/bash
    # ... (스크립트 내용) ...
    PGPASSWORD="<your_postgres_user_password>" pg_basebackup -D "$CURRENT_BACKUP_PATH" -F t -X stream -P -v -U postgres -h localhost 2>> "$LOG_FILE"
    # ... (오래된 백업 삭제 로직) ...
    ```
    스크립트 내 `<your_postgres_user_password>`를 실제 비밀번호로 교체하고 실행 권한 부여.
7.  **`cron` 작업 설정:**
    `sudo -u postgres crontab -e`에 다음 라인 추가:
    `30 2 * * * /usr/local/bin/backup_loggle_db_physical.sh`

### 2. 모니터링 통합

PostgreSQL 로그 모니터링과 간단한 연결 상태 확인 스크립트를 설정했습니다.

1.  **PostgreSQL 로그 설정 확인:**
    `postgresql.conf`의 로깅 설정(`log_destination`, `logging_collector`, `log_directory` 등)을 확인했습니다. 로그 파일은 `/var/lib/postgresql/17/main/log`에 생성됩니다.
    로그 파일 확인 시 `Permission denied` 오류가 발생할 경우 `sudo tail -f /var/lib/postgresql/17/main/log/postgresql-*.log` 또는 `sudo bash -c "tail -f /var/lib/postgresql/17/main/log/postgresql-*.log"` 명령을 사용해야 합니다.
2.  **간단한 연결 상태 확인 스크립트 (`/usr/local/bin/check_pg_connection.sh`):**
    ```bash
    #!/bin/bash
    # ... (스크립트 내용) ...
    PGPASSWORD="<your_loggle_user_password>" psql -U "$DB_USER" -d "$DB_NAME" -h localhost -c \"\\
q\" -t -A -P pager=off "sslmode=require" 2>> "$LOG_FILE"
    # ... (연결 성공/실패 로직) ...
    ```
    스크립트 내 `<your_loggle_user_password>`를 실제 비밀번호로 교체하고 실행 권한 부여.
3.  **`cron` 작업 설정:**
    `sudo -u postgres crontab -e`에 다음 라인 추가:
    `*/5 * * * * /usr/local/bin/check_pg_connection.sh`

---
