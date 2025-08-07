pipeline {
    agent any
    options {
        // 빌드 기록 보관 설정 (선택 사항)
        buildDiscarder(logRotator(numToKeepStr: '10'))
        // 타임스탬프 추가
        timestamps()
    }

    stages {
        stage('Start Pipeline Notification') {
            steps {
                script {
                    echo "Sending build start notification..."
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#00BFFF', // Light Blue
                            message: "🚀 *빌드 시작!*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n상태: 시작됨\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                }
            }
        }
        stage('Verify Branch') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    echo "Running on branch: ${env.GIT_BRANCH}"
                    // 스테이지 시작 알림
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#ADD8E6', // Light Blue
                            message: "▶️ *스테이지 시작: Verify Branch*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                    // 여기에 추가적인 스테이징 관련 CI/CD 로직을 추가할 수 있습니다.
                }
            }
        }
        stage('Build Frontend Image') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    // 스테이지 시작 알림
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#ADD8E6', // Light Blue
                            message: "▶️ *스테이지 시작: Build Frontend Image*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                    echo "Building frontend Docker image..."
                    // NOTE: If the directory name 'loggle-front' changes, update this path.
                    sh "docker build -t registry.loggle.ideasidus.dev/frontend:${env.BUILD_NUMBER} -f ./loggle-front/Dockerfile ./loggle-front"
                }
            }
        }
        stage('Build Backend Image') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    // 스테이지 시작 알림
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#ADD8E6', // Light Blue
                            message: "▶️ *스테이지 시작: Build Backend Image*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                    echo "Building backend Docker image..."
                    // NOTE: If the directory name 'back-end' changes, update this path.
                    sh "docker build -t registry.loggle.ideasidus.dev/backend:${env.BUILD_NUMBER} -f ./back-end/Dockerfile ./back-end"
                }
            }
        }
        stage('Push Frontend Image') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    // 스테이지 시작 알림
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#ADD8E6', // Light Blue
                            message: "▶️ *스테이지 시작: Push Frontend Image*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                    echo "Pushing frontend Docker image to private registry..."
                    withCredentials([usernamePassword(credentialsId: 'docker-registry-auth', usernameVariable: 'DOCKER_USERNAME', passwordVariable: 'DOCKER_PASSWORD')]) {
                        sh '''echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin registry.loggle.ideasidus.dev'''
                        sh "docker push registry.loggle.ideasidus.dev/frontend:${env.BUILD_NUMBER}"
                    }
                }
            }
        }
        stage('Push Backend Image') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    // 스테이지 시작 알림
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#ADD8E6', // Light Blue
                            message: "▶️ *스테이지 시작: Push Backend Image*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                    echo "Pushing backend Docker image to private registry..."
                    withCredentials([usernamePassword(credentialsId: 'docker-registry-auth', usernameVariable: 'DOCKER_USERNAME', passwordVariable: 'DOCKER_PASSWORD')]) {
                        sh '''echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin registry.loggle.ideasidus.dev'''
                        sh "docker push registry.loggle.ideasidus.dev/backend:${env.BUILD_NUMBER}"
                    }
                }
            }
        }
        stage('Deploy to Staging') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    // 스테이지 시작 알림
                    withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                        mattermostSend (
                            color: '#ADD8E6', // Light Blue
                            message: "▶️ *스테이지 시작: Deploy to Staging*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n자세히 보기: `${env.BUILD_URL}`",
                            webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                        )
                    }
                    echo "Tagging and pushing images with 'staging' tag..."
                    withCredentials([usernamePassword(credentialsId: 'docker-registry-auth', usernameVariable: 'DOCKER_USERNAME', passwordVariable: 'DOCKER_PASSWORD')]) {
                        sh '''echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin registry.loggle.ideasidus.dev'''
                        sh "docker tag registry.loggle.ideasidus.dev/frontend:${env.BUILD_NUMBER} registry.loggle.ideasidus.dev/frontend:staging"
                        sh "docker push registry.loggle.ideasidus.dev/frontend:staging"
                        sh "docker tag registry.loggle.ideasidus.dev/backend:${env.BUILD_NUMBER} registry.loggle.ideasidus.dev/backend:staging"
                        sh "docker push registry.loggle.ideasidus.dev/backend:staging"
                    }

                    echo "Deploying applications to Staging environment..."
                    withCredentials([ // 스테이징 환경 변수 주입
                        string(credentialsId: 'staging-postgres-user', variable: 'STAGING_POSTGRES_USER'),
                        string(credentialsId: 'staging-postgres-password', variable: 'STAGING_POSTGRES_PASSWORD'),
                        string(credentialsId: 'staging-postgres-db-name', variable: 'STAGING_POSTGRES_DB_NAME'),
                        string(credentialsId: 'staging-redis-password', variable: 'STAGING_REDIS_PASSWORD'),
                        string(credentialsId: 'staging-postgres-full-url', variable: 'STAGING_POSTGRES_FULL_URL'),
                        string(credentialsId: 'staging-redis-host', variable: 'STAGING_REDIS_HOST'),
                        string(credentialsId: 'staging-redis-port', variable: 'STAGING_REDIS_PORT')
                    ]) {
                        sh "docker compose -f ./infra/ci-cd/apps/staging/docker-compose.staging.yml up -d"
                    }
                }
            }
        }
        // 다른 브랜치에 대한 스테이지를 추가할 수도 있습니다.
        // stage('Build for Other Branches') {
        //     when {
        //         not { expression { env.GIT_BRANCH == 'origin/staging' } }
        //     }
        //     steps {
        //         echo "This is not the staging branch."
        //     }
        // }
    }

    post {
        success {
            script {
                echo "Build successful. Sending Mattermost notification..."
                withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                    mattermostSend (
                        color: '#00FF00',
                        message: "✅ *빌드 성공!*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n상태: 성공\n자세히 보기: `${env.BUILD_URL}`",
                        webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                    )
                }
            }
        }
        failure {
            script {
                echo "Build failed. Sending Mattermost notification..."
                withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                    mattermostSend (
                        color: '#FF0000',
                        message: "❌ *빌드 실패!*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n상태: 실패\n자세히 보기: `${env.BUILD_URL}`",
                        webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                    )
                }
            }
        }
        unstable {
            script {
                echo "Build unstable. Sending Mattermost notification..."
                withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                    mattermostSend (
                        color: '#FFFF00',
                        message: "⚠️ *빌드 불안정!*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n상태: 불안정\n자세히 보기: `${env.BUILD_URL}`",
                        webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                    )
                }
            }
        }
        aborted {
            script {
                echo "Build aborted. Sending Mattermost notification..."
                withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MATTERMOST_WEBHOOK_URL')]) {
                    mattermostSend (
                        color: '#808080',
                        message: "🚫 *빌드 중단!*\n프로젝트: `${env.JOB_NAME}`\n빌드 번호: `${env.BUILD_NUMBER}`\n상태: 중단됨\n자세히 보기: `${env.BUILD_URL}`",
                        webhookUrl: "${MATTERMOST_WEBHOOK_URL}"
                    )
                }
            }
        }
    }
}