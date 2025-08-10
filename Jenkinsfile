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
                            endpoint: MATTERMOST_WEBHOOK_URL
                        )
                    }
                }
            }
        }
        stage('Verify Branch') {
            steps {
                script {
                    def currentBranch = env.GIT_BRANCH
                    echo "Detected branch: ${currentBranch}"

                    if (currentBranch == 'origin/master') {
                        echo "This is the master branch."
                    } else if (currentBranch == 'origin/staging') {
                        echo "This is the staging branch."
                    } else {
                        echo "This is neither master nor staging branch."
                    }
                }
            }
        }
        stage('Build Frontend Image') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    echo "Building frontend Docker image..."
                    withCredentials([
                        string(credentialsId: 'staging-google-client-id', variable: 'VITE_GOOGLE_CLIENT_ID'),
                        string(credentialsId: 'staging-google-redirect-uri', variable: 'VITE_GOOGLE_REDIRECT_URI'),
                        string(credentialsId: 'staging-google-login-url', variable: 'VITE_GOOGLE_LOGIN_URL'),
                        string(credentialsId: 'staging-api-url', variable: 'VITE_API_URL'),
                        string(credentialsId: 'staging-use-msw', variable: 'VITE_USE_MSW')
                    ]) {
                        sh '''
                            set -eu
                            docker build -t registry.loggle.ideasidus.dev/frontend:${BUILD_NUMBER} \
                            --build-arg VITE_GOOGLE_CLIENT_ID="$VITE_GOOGLE_CLIENT_ID" \
                            --build-arg VITE_GOOGLE_REDIRECT_URI="$VITE_GOOGLE_REDIRECT_URI" \
                            --build-arg VITE_GOOGLE_LOGIN_URL="$VITE_GOOGLE_LOGIN_URL" \
                            --build-arg VITE_API_URL="$VITE_API_URL" \
                            --build-arg VITE_USE_MSW="$VITE_USE_MSW" \
                            -f ./front-end/Dockerfile ./front-end
                        '''
                    }
                }
            }
        }
        stage('Build Backend Image') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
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
                        string(credentialsId: 'staging-redis-port', variable: 'STAGING_REDIS_PORT'),
                        string(credentialsId: 'staging-google-client-id', variable: 'STAGING_GOOGLE_CLIENT_ID'),
                        string(credentialsId: 'staging-google-client-password', variable: 'STAGING_GOOGLE_CLIENT_PASSWORD'),
                        string(credentialsId: 'staging-jwt-secret-key', variable: 'STAGING_JWT_SECRET_KEY'),
                        string(credentialsId: 'staging-jwt-access-expiration', variable: 'STAGING_JWT_ACCESS_EXPIRATION'),
                        string(credentialsId: 'staging-jwt-refresh-expiration', variable: 'STAGING_JWT_REFRESH_EXPIRATION'),
                        string(credentialsId: 'staging-front-base-url', variable: 'STAGING_FRONT_BASE_URL'),
                        string(credentialsId: 'staging-front-redirect-uri', variable: 'STAGING_FRONT_REDIRECT_URI'),
                        string(credentialsId: 'staging-ai-api-commit-fetch-url', variable: 'STAGING_AI_API_COMMIT_FETCH_URL'),
                        string(credentialsId: 'staging-ai-api-report-url', variable: 'STAGING_AI_API_REPORT_URL'),
                        string(credentialsId: 'staging-ai-api-question-url', variable: 'STAGING_AI_API_QUESTION_URL'),
                        string(credentialsId: 'staging-invite-secret-key', variable: 'STAGING_INVITE_SECRET_KEY'),
                        string(credentialsId: 'staging-invite-expiration', variable: 'STAGING_INVITE_EXPIRATION')
                    ]) {
                        sh "docker compose -f ./infra/ci-cd/apps/staging/docker-compose.staging.yml up -d"
                    }
                }
            }
        }
        stage('Deploy to Production') {
            when {
                expression { env.GIT_BRANCH == 'origin/master' }
            }
            steps {
                script {
                    echo "Placeholder for Production Blue/Green Deployment logic."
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
                        endpoint: MATTERMOST_WEBHOOK_URL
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
                        endpoint: MATTERMOST_WEBHOOK_URL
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
                        endpoint: MATTERMOST_WEBHOOK_URL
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
                        endpoint: MATTERMOST_WEBHOOK_URL
                    )
                }
            }
        }
    }
}