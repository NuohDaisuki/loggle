# Jenkins CI/CD 환경

이 디렉토리에는 Jenkins CI/CD 환경을 설정하는 데 필요한 Docker 구성 파일이 포함되어 있습니다. 여기에는 사전 설치된 도구 및 플러그인이 포함된 사용자 지정 Jenkins 이미지를 빌드하기 위한 `Dockerfile`과 Jenkins 서비스를 오케스트레이션하기 위한 `docker-compose.yml`이 포함됩니다.

## 내용

-   `Dockerfile`:
    이 Dockerfile은 `jenkins/jenkins:lts` 이미지를 확장합니다. 다음 작업을 수행합니다:
    -   Jenkins 컨테이너 내부에 Docker CLI 및 Docker Compose를 설치합니다.
    -   Jenkins가 호스트의 Docker 데몬과 상호 작용할 수 있도록 `jenkins` 사용자를 `docker` 그룹에 추가합니다.
    -   apt 캐시를 정리합니다.
    -   Jenkins 업데이트 센터 URL을 구성합니다.
    -   `jenkins-plugin-cli`를 사용하여 `git`, `docker-workflow`, `pipeline-stage-view`, `credentials`, `blueocean`, `workflow-aggregator`를 포함한 필수 Jenkins 플러그인을 설치합니다.

-   `docker-compose.yml`:
    이 파일은 Jenkins 서비스를 정의하고 실행합니다.
    -   **`jenkins` 서비스**: 로컬 `Dockerfile`에서 이미지를 빌드합니다.
    -   **`container_name`**: `jenkins-master`.
    -   **`restart` 정책**: `unless-stopped`.
    -   **`ports`**: Jenkins UI에 직접 액세스하기 위해 호스트 포트 `8090`을 컨테이너 포트 `8080`에 매핑합니다.
    -   **`environment`**: `DOCKER_HOST`를 `unix:///var/run/docker.sock`으로 설정하여 Docker-outside-of-Docker (DooD) 메커니즘을 활성화하고, Jenkins가 호스트의 Docker 데몬과 상호 작용할 수 있도록 합니다.
    -   **`volumes`**:
        -   `jenkins_data:/var/jenkins_home`: Jenkins 구성 및 데이터를 유지합니다.
        -   `/var/run/docker.sock:/var/run/docker.sock`: 호스트의 Docker 소켓을 컨테이너에 마운트하여 Jenkins가 호스트에서 Docker 명령을 실행할 수 있도록 합니다.
        -   `${PWD}/../../:/workspace`: 프로젝트 루트 디렉토리를 Jenkins 컨테이너의 `/workspace`에 마운트하여 전체 프로젝트를 Jenkins 작업에서 액세스할 수 있도록 합니다.
    -   **`networks`**: `nginx-proxy-manager_default`라는 외부 네트워크에 연결되어 Nginx Proxy Manager 설정과의 통합을 제안합니다.

## 사용법

Jenkins 환경을 설정하고 실행하려면:

1.  이 디렉토리로 이동합니다:
    ```bash
    cd /home/devops/S13P11B207/infra/ci-cd/jenkins
    ```
2.  Docker Compose를 사용하여 Jenkins 서비스를 시작합니다:
    ```bash
    docker-compose up -d
    ```

## 접근

Jenkins 컨테이너가 실행되면 웹 브라우저에서 다음 주소로 Jenkins UI에 액세스할 수 있습니다:

```
http://localhost:8090
```

Jenkins 설정 마법사를 따라 설치를 완료하십시오. 초기 관리자 비밀번호는 일반적으로 Jenkins 컨테이너 로그에서 찾을 수 있습니다:

```bash
docker logs jenkins-master
```

## 볼륨

-   `jenkins_data`: 이 명명된 볼륨은 모든 Jenkins 데이터, 구성, 플러그인 및 작업 영역을 유지하는 데 사용됩니다. 이는 컨테이너가 제거되거나 다시 생성되더라도 Jenkins 설정이 그대로 유지되도록 보장합니다.

## 사전 설치된 플러그인

다음 Jenkins 플러그인은 사용자 지정 Docker 이미지에 사전 설치되어 있습니다:

-   `git`: Git 통합용.
-   `docker-workflow`: Jenkins 파이프라인에 Docker를 통합하기 위한.
-   `pipeline-stage-view`: 파이프라인 단계 시각화를 제공합니다.
-   `credentials`: 자격 증명을 안전하게 관리하기 위한.
-   `blueocean`: Jenkins를 위한 현대적인 사용자 경험.
-   `workflow-aggregator`: 다양한 파이프라인 기능을 위한 메타 플러그인.
