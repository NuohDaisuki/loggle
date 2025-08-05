pipeline {
    agent any

    stages {
        stage('Debug Branch Name') {
            steps {
                script {
                    echo "DEBUG: Current BRANCH_NAME is: ${env.BRANCH_NAME}"
                    echo "DEBUG: Git Branch is: ${env.GIT_BRANCH}"
                }
            }
        }
        stage('Verify Branch') {
            when {
                expression { env.BRANCH_NAME == 'staging' }
            }
            steps {
                script {
                    echo "Running on branch: ${env.BRANCH_NAME}"
                    // 여기에 추가적인 스테이징 관련 CI/CD 로직을 추가할 수 있습니다.
                }
            }
        }
        // 다른 브랜치에 대한 스테이지를 추가할 수도 있습니다.
        // stage('Build for Other Branches') {
        //     when {
        //         not { expression { env.BRANCH_NAME == 'staging' } }
        //     }
        //     steps {
        //         echo "This is not the staging branch."
        //     }
        // }
    }
}