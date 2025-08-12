#!/bin/bash
# setup.sh

# 스크립트가 위치한 디렉토리 확인
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

echo "Script directory: $SCRIPT_DIR"
echo "Project root: $PROJECT_ROOT"
echo "Creating directory structure..."

# 프로젝트 루트 기준으로 디렉토리 생성
mkdir -p "$PROJECT_ROOT/infra/ci-cd"/{jenkins,docker-registry/{auth,data},apps/{staging,production}}

echo "Setting permissions..."
chown -R $USER:$USER "$PROJECT_ROOT/infra/ci-cd"

echo "Directory structure created successfully!"
if command -v tree &> /dev/null; then
    tree "$PROJECT_ROOT/infra/ci-cd"
else
    find "$PROJECT_ROOT/infra/ci-cd" -type d | sort
fi
