pipeline {
    agent any

    stages {
        stage('Verify Branch') {
            when {
                expression { env.GIT_BRANCH == 'origin/staging' }
            }
            steps {
                script {
                    echo "Running on branch: ${env.GIT_BRANCH}"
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
                    echo "Building frontend Docker image..."
                    // Assuming your frontend Dockerfile is at ./frontend/Dockerfile
                    // and your frontend application context is at ./frontend
                    sh "docker build -t registry.loggle.ideasidus.dev/frontend:${env.BUILD_NUMBER} -f ./frontend/Dockerfile ./frontend"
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
                    // Assuming your backend Dockerfile is at ./backend/Dockerfile
                    // and your backend application context is at ./backend
                    sh "docker build -t registry.loggle.ideasidus.dev/backend:${env.BUILD_NUMBER} -f ./backend/Dockerfile ./backend"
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
                        sh "echo $DOCKER_PASSWORD | docker login -u $DOCKER_USERNAME --password-stdin registry.loggle.ideasidus.dev"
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
                        sh "echo $DOCKER_PASSWORD | docker login -u $DOCKER_USERNAME --password-stdin registry.loggle.ideasidus.dev"
                        sh "docker push registry.loggle.ideasidus.dev/backend:${env.BUILD_NUMBER}"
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
}