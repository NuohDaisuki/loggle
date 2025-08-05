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