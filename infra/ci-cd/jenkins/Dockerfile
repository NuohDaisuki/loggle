FROM jenkins/jenkins:lts

USER root

# Docker CLI 설치
RUN apt-get update && \
    apt-get install -y apt-transport-https ca-certificates curl gnupg lsb-release && \
    curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg && \
    echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null && \
    apt-get update && \
    apt-get install -y docker-ce-cli

# Docker Compose 설치
RUN curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose && \
    chmod +x /usr/local/bin/docker-compose

# Docker 그룹 생성 및 jenkins 사용자 추가
RUN groupadd -g 999 -f docker && \
    usermod -aG docker jenkins

# 캐시 정리
RUN apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Jenkins 플러그인 다운로드 소스 고정
ENV JENKINS_UC=https://updates.jenkins.io \
    JENKINS_UC_EXPERIMENTAL=https://updates.jenkins.io/experimental \
    JENKINS_INCREMENTALS_REPO_MIRROR=https://repo.jenkins-ci.org/incrementals \
    JENKINS_UC_DOWNLOAD_URL=https://get.jenkins.io \
    JENKINS_UC_DOWNLOAD=https://get.jenkins.io

# Jenkins 플러그인 설치
RUN jenkins-plugin-cli --plugins "git docker-workflow pipeline-stage-view credentials blueocean workflow-aggregator"

USER jenkins

