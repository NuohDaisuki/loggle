#!/bin/bash

# 스크립트 실행 중 오류 발생 시 즉시 종료합니다.
set -e

# ==============================================================================
# 경로 정의
# ==============================================================================
# 스크립트가 위치한 디렉토리를 기준으로 경로를 설정합니다.
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PRODUCTION_APP_DIR="$SCRIPT_DIR"

# Nginx Proxy Manager 컨테이너 이름과 http_top.conf(호스트 경로)
NPM_CONTAINER="npm-app"
# 예) infra/nginx-proxy-manager/data/nginx/custom/http_top.conf
NPM_HTTP_TOP_CONF_HOST="/data/nginx/custom/http_top.conf"
# 컨테이너 내부 nginx.conf 위치(일반적으로 그대로 사용)
NPM_NGINX_CONF_IN_CONTAINER="/etc/nginx/nginx.conf"

# ==============================================================================
# 함수 정의
# ==============================================================================

# 비활성 그룹에 애플리케이션을 배포하는 함수
# 인자: $1 - 배포할 docker-compose 파일 경로
deploy_inactive_group() {
    local compose_file=$1
    echo "비활성 그룹에 ${compose_file}을(를) 사용하여 배포를 시작합니다..."

    echo "새 Docker 이미지를 풀(pull)합니다..."
    # docker-compose 파일을 사용하여 최신 이미지를 다운로드합니다.
    docker compose -f "${compose_file}" pull

    echo "비활성 그룹의 기존 컨테이너를 중지하고 제거합니다..."
    # docker-compose 파일을 사용하여 기존 컨테이너를 중지하고, 연결되지 않은 볼륨을 포함하여 제거합니다.
    docker compose -f "${compose_file}" down --remove-orphans

    echo "새 컨테이너를 시작합니다..."
    # docker-compose 파일을 사용하여 컨테이너를 백그라운드(-d)에서 실행합니다.
    docker compose -f "${compose_file}" up -d

    echo "배포가 완료되었습니다."
}

# === 신규 헬스 체크 함수들 ===
# 각 서비스(frontend, backend, ai)의 상태를 개별적으로 확인하기 위해
# 기존 check_health 함수를 세분화하고 실제 curl 요청으로 개선합니다.

# 프론트엔드 헬스 체크 함수
# 인자: $1 - 헬스 체크 대상 컨테이너 이름
check_frontend_health() {
    local container_name=$1
    echo "프론트엔드 헬스 체크를 시작합니다 (컨테이너: ${container_name})..."
    # 12번의 재시도 (총 2분) 동안 Nginx가 정상 응답(HTTP 200)을 주는지 확인합니다.
    for i in $(seq 1 12); do
        if docker exec "${container_name}" curl -s -f --max-time 5 "http://localhost:80"; then
            echo "프론트엔드 헬스 체크 통과."
            return 0
        fi
        echo "프론트엔드 헬스 체크 실패. 10초 후 재시도... (시도 $i/12)"
        sleep 10
    done
    echo "오류: 프론트엔드 헬스 체크에 실패했습니다."
    return 1
}

# 백엔드 헬스 체크 함수
# 인자: $1 - 헬스 체크 대상 컨테이너 이름
check_backend_health() {
    local container_name=$1
    echo "백엔드 헬스 체크를 시작합니다 (컨테이너: ${container_name})..."
    # 24번의 재시도 (총 4분) 동안 백엔드 서비스의 /api/v1/health 엔드포인트가 200 OK 응답을 주는지 확인합니다.
    for i in $(seq 1 24); do
        # curl -f 옵션은 HTTP 상태 코드가 200번대가 아닐 경우 non-zero exit code를 반환하여 실패로 처리합니다.
        # > /dev/null 을 추가하여 성공 시의 응답 내용은 출력하지 않도록 합니다.
        if docker exec "${container_name}" curl -s -f --max-time 5 "http://localhost:8080/api/v1/health" > /dev/null; then
            echo "백엔드 헬스 체크 통과."
            return 0
        fi
        echo "백엔드 헬스 체크 실패. 10초 후 재시도... (시도 $i/24)"
        sleep 10
    done
    echo "오류: 백엔드 헬스 체크에 실패했습니다."
    return 1
}

# AI 서비스 헬스 체크 함수
# 인자: $1 - 헬스 체크 대상 컨테이너 이름
check_ai_health() {
    local container_name=$1
    echo "AI 서비스 헬스 체크를 시작합니다 (컨테이너: ${container_name})..."
    # 18번의 재시도 (총 3분) 동안 FastAPI 서비스가 정상 응답(HTTP 200)을 주는지 확인합니다.
    # 참고: AI 서비스의 /health 엔드포인트가 존재해야 합니다.
for i in $(seq 1 18); do
        # Python을 사용한 헬스 체크
        if docker exec "${container_name}" python -c "
import urllib.request
import sys
try:
    response = urllib.request.urlopen('http://localhost:8000/health', timeout=5)
    if response.getcode() == 200:
        sys.exit(0)
    else:
        sys.exit(1)
except Exception as e:
    sys.exit(1)
" 2>/dev/null; then
            echo "AI 서비스 헬스 체크 통과."
            return 0
        fi
        echo "AI 서비스 헬스 체크 실패. 10초 후 재시도... (시도 $i/18)"
        sleep 10
    done
    echo "오류: AI 서비스 헬스 체크에 실패했습니다."
    return 1
}

# 현재 실행 중인 환경(blue, green 또는 none)을 감지하는 함수
# 프론트엔드 컨테이너의 존재 여부로 판단합니다.
get_running_env() {
    # 'loggle-frontend-blue' 컨테이너가 실행 중인지 확인합니다.
    if docker ps --filter "name=loggle-frontend-blue" --format "{{.Names}}" | grep -q "loggle-frontend-blue"; then
        echo "blue"
    # 'loggle-frontend-green' 컨테이너가 실행 중인지 확인합니다.
    elif docker ps --filter "name=loggle-frontend-green" --format "{{.Names}}" | grep -q "loggle-frontend-green"; then
        echo "green"
    # 둘 다 실행 중이 아니면 'none'을 반환합니다.
    else
        echo "none"
    fi
}

# 특정 환경을 종료하는 함수
# 인자: $1 - 종료할 docker-compose 파일 경로
shutdown_environment() {
    local compose_file=$1
    echo "${compose_file}을(를) 사용하여 환경을 종료합니다..."
    # docker-compose 파일을 사용하여 컨테이너를 중지하고 제거합니다.
    docker compose -f "${compose_file}" down
    echo "환경 종료가 완료되었습니다."
}

verify_npm_can_resolve() {
    local target_env=$1   # blue | green
    local fe="frontend-${target_env}"
    local be="backend-${target_env}"
    echo "NPM에서 DNS 확인: ${fe}, ${be}"
    docker exec "${NPM_CONTAINER}" getent hosts "${fe}" >/dev/null
    docker exec "${NPM_CONTAINER}" getent hosts "${be}" >/dev/null
}

apply_upstream_conf_safely() {
    local target_env=$1   # "blue" | "green"
    local fe="frontend-${target_env}"
    local be="backend-${target_env}"
    local conf="/data/nginx/custom/http_top.conf"
    local backup="/data/nginx/custom/http_top.conf.bak.$(date +%s)"

    echo "NPM 내부 구성 업데이트(백업 → 신규 → 테스트 → 리로드): target=${target_env}"

    # 1) 백업
    docker exec "${NPM_CONTAINER}" sh -lc "[ -f ${conf} ] && cp -f ${conf} ${backup} || true"

    # 2) 신규 파일 쓰기 (실제 경로에 덮어씀)
    docker exec -i "${NPM_CONTAINER}" sh -lc "cat > ${conf}" <<EOF
# Auto-generated: route ONLY to ${target_env}
upstream loggle-frontend-upstream { server ${fe}:80; }
upstream loggle-backend-upstream  { server ${be}:8080; }
EOF

    # 3) 문법/참조 테스트
    if ! docker exec "${NPM_CONTAINER}" nginx -t -c "${NPM_NGINX_CONF_IN_CONTAINER}"; then
        echo "경고: nginx -t 실패. 백업으로 롤백합니다."
        # 복구
        docker exec "${NPM_CONTAINER}" sh -lc "[ -f ${backup} ] && cp -f ${backup} ${conf} || true"
        # 테스트 재시도(원복 확인용, 실패해도 여기서 중단)
        docker exec "${NPM_CONTAINER}" nginx -t -c "${NPM_NGINX_CONF_IN_CONTAINER}" || true
        # 전체 스크립트 종료 (set -e와 상관없이 의도적으로 실패)
        exit 1
    fi

    # 4) 무중단 리로드
    docker exec "${NPM_CONTAINER}" nginx -s reload
    echo "NPM 리로드 완료."

    # 백업 유지 기간이 부담되면 삭제 가능
    docker exec "${NPM_CONTAINER}" rm -f "${backup}" || true
}

# ==============================================================================
# 메인 배포 로직 시작
# ==============================================================================

# 현재 실행 중인 컨테이너를 확인하여 이전 활성 환경을 결정합니다.
OLD_ACTIVE_ENV=$(get_running_env)

# 만약 실행 중인 환경이 없다면 (첫 배포 또는 모든 컨테이너가 중지된 상태)
if [ "$OLD_ACTIVE_ENV" == "none" ]; then
    echo "활성 환경을 찾을 수 없습니다. 첫 배포를 위해 'blue'를 활성 환경으로 기본 설정합니다."
    # 다음 배포 시 blue를 비활성으로 만들어 배포하기 위해, 현재 활성 환경을 green으로 간주합니다.
    CURRENT_ACTIVE_ENV="green"
else
    echo "실행 중인 환경 감지: ${OLD_ACTIVE_ENV}"
    # 감지된 환경을 현재 활성 환경으로 설정합니다.
    CURRENT_ACTIVE_ENV="$OLD_ACTIVE_ENV"
fi

# 현재 활성 환경을 기반으로 비활성 환경 및 관련 파일을 결정합니다.
if [ "$CURRENT_ACTIVE_ENV" == "green" ]; then
    CURRENT_INACTIVE_ENV="blue"
    INACTIVE_COMPOSE_FILE="${PRODUCTION_APP_DIR}/docker-compose.blue.yml"
else
    CURRENT_INACTIVE_ENV="green"
    INACTIVE_COMPOSE_FILE="${PRODUCTION_APP_DIR}/docker-compose.green.yml"
fi

echo "현재 활성 환경 (실행 중인 컨테이너 기준): ${OLD_ACTIVE_ENV:-none}"
echo "배포 대상 비활성 환경: ${CURRENT_INACTIVE_ENV}"
echo "비활성 Compose 파일: ${INACTIVE_COMPOSE_FILE}"

# 비활성 그룹에 애플리케이션을 배포합니다.
deploy_inactive_group "${INACTIVE_COMPOSE_FILE}"

# === 헬스 체크 로직 변경 ===
# 새로 배포된 비활성 환경에 대한 헬스 체크를 수행합니다.
# 기존의 sleep 방식 대신, 새로 정의된 헬스 체크 함수들을 호출합니다.
# set -e 설정에 따라, 하나의 헬스 체크라도 실패하면 스크립트는 즉시 중단됩니다.
echo "새로운 컨테이너가 안정적으로 시작될 때까지 30초간 대기합니다..."
sleep 30

echo "비활성 환경(${CURRENT_INACTIVE_ENV})에서 헬스 체크를 실행합니다..."
check_frontend_health "loggle-frontend-${CURRENT_INACTIVE_ENV}"
check_backend_health "loggle-backend-${CURRENT_INACTIVE_ENV}"
check_ai_health "loggle-ai-${CURRENT_INACTIVE_ENV}"

echo "비활성 환경에 대한 모든 헬스 체크가 통과되었습니다."

# NPM이 새 타깃 이름을 해석 가능한지 사전 확인(실패 시 즉시 중단)
verify_npm_can_resolve "${CURRENT_INACTIVE_ENV}"
# http_top.conf 안전 적용(백업/롤백 포함) + 리로드
apply_upstream_conf_safely "${CURRENT_INACTIVE_ENV}"


# ==============================================================================
# 롤백 및 정리 로직
# ==============================================================================

# 이전 활성 환경을 종료합니다. (단, 이전에 실행 중인 환경이 있었을 경우에만)
# 롤백에 대한 주석:
# 만약 위 헬스 체크 단계에서 실패했다면, 스크립트는 이미 'exit 1'로 종료되었을 것입니다.
# 이 경우, 이전 활성 환경은 계속 실행 중인 상태로 유지되므로,
# 이는 새로운 배포 실패 시 자동으로 이전 버전으로 '롤백'되는 효과를 가집니다.
# 즉, 명시적인 롤백 코드가 없어도 암묵적으로 롤백이 처리됩니다.
if [ "$OLD_ACTIVE_ENV" != "none" ]; then
    echo "이전 활성 환경(${OLD_ACTIVE_ENV})을 종료합니다."
    if [ "$OLD_ACTIVE_ENV" == "blue" ]; then
        shutdown_environment "${PRODUCTION_APP_DIR}/docker-compose.blue.yml"
    elif [ "$OLD_ACTIVE_ENV" == "green" ]; then
        shutdown_environment "${PRODUCTION_APP_DIR}/docker-compose.green.yml"
    fi
    echo "사용하지 않는 Docker 이미지를 정리합니다..."
    # 사용하지 않는 모든 이미지(dangling images)를 강제로(-f) 제거합니다.
    docker image prune -af
else
    echo "종료할 이전 활성 환경이 없습니다."
fi

# ==============================================================================
# 배포 완료 및 다음 단계 안내
# ==============================================================================

echo "배포가 완료되었습니다. 새로운 활성 환경은 ${CURRENT_INACTIVE_ENV}입니다."
echo "Nginx의 upstream 설정에 따라 트래픽이 자동으로 새로운 활성 환경으로 라우팅됩니다."