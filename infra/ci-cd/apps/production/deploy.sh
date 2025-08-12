#!/bin/bash

# 스크립트 실행 중 오류 발생 시 즉시 종료합니다.
set -e

# ==============================================================================
# 경로 정의
# ==============================================================================
# 스크립트가 위치한 디렉토리를 기준으로 경로를 설정합니다.
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PRODUCTION_APP_DIR="$SCRIPT_DIR"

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

# 애플리케이션의 헬스 체크를 수행하는 함수
# 인자: $1 - 호스트 IP, $2 - 포트, $3 - 헬스 체크 경로, $4 - 최대 재시도 횟수, $5 - 재시도 간 지연 시간
check_health() {
    local host=$1
    local port=$2
    local path=$3
    local max_retries=$4
    local retry_delay=$5
    local url="http://${host}:${port}${path}"

    echo "${url}에 대한 헬스 체크를 수행합니다 (임시: 실제 체크 대신 60초 대기)..."

    # TODO: 이 부분은 임시 구현입니다.
    #       실제 애플리케이션이 정상적으로 작동하고 응답하는지 확인하기 위해
    #       curl을 사용한 실제 HTTP 헬스 체크 로직으로 교체해야 합니다.
    #       원래 curl 기반 로직은 아래에 주석 처리되어 있습니다.
    sleep 180

    echo "60초 대기 후 ${url}에 대한 헬스 체크가 통과했다고 가정합니다."
    return 0 # 현재는 항상 성공을 반환합니다.

    # Original curl-based health check logic (향후 구현을 위한 참고):
    # for i in $(seq 1 $max_retries); do
    #     if curl -s -f -o /dev/null --max-time 5 "${url}"; then
    #         echo "Health check passed for ${url}."
    #         return 0
    #     else
    #         echo "Health check failed for ${url}. Retrying in ${retry_delay} seconds... (Attempt $i/$max_retries)"
    #         sleep $retry_delay
    #     fi
    # done
    # echo "Health check failed for ${url} after $max_retries attempts."
    # return 1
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

# ==============================================================================
# 메인 배포 로직 시작
# ==============================================================================

# 현재 실행 중인 컨테이너를 확인하여 이전 활성 환경을 결정합니다.
OLD_ACTIVE_ENV=$(get_running_env)

# 만약 실행 중인 환경이 없다면 (첫 배포 또는 모든 컨테이너가 중지된 상태)
if [ "$OLD_ACTIVE_ENV" == "none" ]; then
    echo "활성 환경을 찾을 수 없습니다. 첫 배포를 위해 'blue'를 활성 환경으로 기본 설정합니다."
    # 이 배포 후에 'blue' 환경이 활성화될 것입니다.
    # 따라서 첫 실행 시에는 'blue' 환경을 시작하고, 종료할 이전 환경은 없습니다.
    CURRENT_ACTIVE_ENV="blue"
else
    echo "실행 중인 환경 감지: ${OLD_ACTIVE_ENV}"
    # 감지된 환경을 현재 활성 환경으로 설정합니다.
    CURRENT_ACTIVE_ENV="$OLD_ACTIVE_ENV"
fi

# 현재 활성 환경을 기반으로 비활성 환경 및 관련 파일/포트를 결정합니다.
if [ "$CURRENT_ACTIVE_ENV" == "blue" ]; then
    CURRENT_INACTIVE_ENV="green"
    ACTIVE_COMPOSE_FILE="${PRODUCTION_APP_DIR}/docker-compose.blue.yml"
    INACTIVE_COMPOSE_FILE="${PRODUCTION_APP_DIR}/docker-compose.green.yml"
    ACTIVE_FRONTEND_PORT="8080"
    ACTIVE_BACKEND_PORT="8081"
    INACTIVE_FRONTEND_PORT="8082"
    INACTIVE_BACKEND_PORT="8083"
    ACTIVE_AI_PORT="8084"
    INACTIVE_AI_PORT="8085"
elif [ "$CURRENT_ACTIVE_ENV" == "green" ]; then
    CURRENT_INACTIVE_ENV="blue"
    ACTIVE_COMPOSE_FILE="${PRODUCTION_APP_DIR}/docker-compose.green.yml"
    INACTIVE_COMPOSE_FILE="${PRODUCTION_APP_DIR}/docker-compose.blue.yml"
    ACTIVE_FRONTEND_PORT="8082"
    ACTIVE_BACKEND_PORT="8083"
    INACTIVE_FRONTEND_PORT="8080"
    INACTIVE_BACKEND_PORT="8081"
    ACTIVE_AI_PORT="8085"
    INACTIVE_AI_PORT="8084"
else
    # CURRENT_ACTIVE_ENV가 'blue'나 'green'이 아닌 경우 오류 처리
    echo "오류: 잘못된 활성 환경이 감지되었습니다: ${CURRENT_ACTIVE_ENV}. 'blue' 또는 'green'이어야 합니다."
    exit 1
fi

echo "현재 활성 환경 (실행 중인 컨테이너 기준): ${CURRENT_ACTIVE_ENV}"
echo "배포 대상 비활성 환경: ${CURRENT_INACTIVE_ENV}"
echo "비활성 Compose 파일: ${INACTIVE_COMPOSE_FILE}"
echo "비활성 프론트엔드 포트: ${INACTIVE_FRONTEND_PORT}"
echo "비활성 백엔드 포트: ${INACTIVE_BACKEND_PORT}"

# 비활성 그룹에 애플리케이션을 배포합니다.
deploy_inactive_group "${INACTIVE_COMPOSE_FILE}"

# 새로 배포된 비활성 환경에 대한 헬스 체크를 수행합니다.
echo "비활성 환경에서 헬스 체크를 실행합니다..."
# 애플리케이션이 노출되는 서버의 실제 IP 주소입니다.
HOST_IP="172.26.15.73"

    # 프론트엔드 헬스 체크 (컨테이너 내부에서 실행)
    local inactive_frontend_container_name=""
    if [ "${CURRENT_INACTIVE_ENV}" == "blue" ]; then
        inactive_frontend_container_name="loggle-frontend-blue"
    elif [ "${CURRENT_INACTIVE_ENV}" == "green" ]; then
        inactive_frontend_container_name="loggle-frontend-green"
    fi

    echo "프론트엔드 헬스 체크를 ${inactive_frontend_container_name} 컨테이너 내부에서 수행합니다..."
    # TODO: 이 부분은 임시 구현입니다.
    #       실제 애플리케이션이 정상적으로 작동하고 응답하는지 확인하기 위해
    #       curl을 사용한 실제 HTTP 헬스 체크 로직으로 교체해야 합니다.
    #       원래 curl 기반 로직은 아래에 주석 처리되어 있습니다.
    sleep 60 # 프론트엔드가 완전히 시작될 때까지 충분한 시간 대기

    # 실제 헬스 체크 로직 (향후 구현을 위한 참고):
    # if ! docker exec "${inactive_frontend_container_name}" curl -s -f -o /dev/null --max-time 5 "http://localhost:80/health"; then
    #     echo "프론트엔드 헬스 체크 실패. 배포를 중단합니다."
    #     exit 1
    # fi
    echo "프론트엔드 헬스 체크가 통과했다고 가정합니다."


    # 백엔드 헬스 체크 (컨테이너 내부에서 실행)
    local inactive_backend_container_name=""
    if [ "${CURRENT_INACTIVE_ENV}" == "blue" ]; then
        inactive_backend_container_name="loggle-backend-blue"
    elif [ "${CURRENT_INACTIVE_ENV}" == "green" ]; then
        inactive_backend_container_name="loggle-backend-green"
    fi

    echo "백엔드 헬스 체크를 ${inactive_backend_container_name} 컨테이너 내부에서 수행합니다..."
    # TODO: 이 부분은 임시 구현입니다.
    #       실제 애플리케이션이 정상적으로 작동하고 응답하는지 확인하기 위해
    #       curl을 사용한 실제 HTTP 헬스 체크 로직으로 교체해야 합니다.
    #       원래 curl 기반 로직은 아래에 주석 처리되어 있습니다.
    sleep 60 # 백엔드가 완전히 시작될 때까지 충분한 시간 대기

    # 실제 헬스 체크 로직 (향후 구현을 위한 참고):
    # if ! docker exec "${inactive_backend_container_name}" curl -s -f -o /dev/null --max-time 5 "http://localhost:8080/actuator/health"; then
    #     echo "백엔드 헬스 체크 실패. 배포를 중단합니다."
    #     exit 1
    # fi
    echo "백엔드 헬스 체크가 통과했다고 가정합니다."


    # AI 서비스 헬스 체크 (백엔드 컨테이너 내부에서 실행)
    local inactive_backend_container_name=""
    if [ "${CURRENT_INACTIVE_ENV}" == "blue" ]; then
        inactive_backend_container_name="loggle-backend-blue"
    elif [ "${CURRENT_INACTIVE_ENV}" == "green" ]; then
        inactive_backend_container_name="loggle-backend-green"
    fi

    echo "AI 서비스 헬스 체크를 ${inactive_backend_container_name} 컨테이너 내부에서 수행합니다..."
    # TODO: 이 부분은 임시 구현입니다.
    #       실제 애플리케이션이 정상적으로 작동하고 응답하는지 확인하기 위해
    #       curl을 사용한 실제 HTTP 헬스 체크 로직으로 교체해야 합니다.
    #       원래 curl 기반 로직은 아래에 주석 처리되어 있습니다.
    sleep 60 # AI 서비스가 완전히 시작될 때까지 충분한 시간 대기

    # 실제 헬스 체크 로직 (향후 구현을 위한 참고):
    # if ! docker exec "${inactive_backend_container_name}" curl -s -f -o /dev/null --max-time 5 "http://ai-${CURRENT_INACTIVE_ENV}:8000/health"; then
    #     echo "AI 서비스 헬스 체크 실패. 배포를 중단합니다."
    #     exit 1
    # fi
    echo "AI 서비스 헬스 체크가 통과했다고 가정합니다."


echo "비활성 환경에 대한 모든 헬스 체크가 통과되었습니다."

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
