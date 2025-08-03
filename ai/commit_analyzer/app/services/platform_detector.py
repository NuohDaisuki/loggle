from typing import Tuple
from enum import Enum

class Platform(Enum):
    GITHUB = "github"
    GITLAB = "gitlab"

class PlatformDetector:
    @staticmethod
    def detect_platform(repo_url: str) -> Tuple[Platform, str, str]:
        """
        레포지토리 URL에서 플랫폼, API URL, 프로젝트 경로를 추출
        
        Returns:
            Tuple[Platform, api_url, project_path]
        """
        repo_url = repo_url.strip().rstrip('/')
        
        # GitHub 체크
        if 'github.com' in repo_url:
            if repo_url.startswith('https://github.com/'):
                path = repo_url.replace('https://github.com/', '')
                return Platform.GITHUB, "https://api.github.com", path
            else:
                raise ValueError("Invalid GitHub URL format")
        
        # GitLab 체크
        if 'gitlab' in repo_url:
            if repo_url.startswith('https://lab.ssafy.com/'):
                path = repo_url.replace('https://lab.ssafy.com/', '')
                return Platform.GITLAB, 'https://lab.ssafy.com/api/v4', path
            elif repo_url.startswith('https://gitlab.com/'):
                path = repo_url.replace('https://gitlab.com/', '')
                return Platform.GITLAB, 'https://gitlab.com/api/v4', path
            else:
                # 커스텀 GitLab 인스턴스
                parts = repo_url.replace('https://', '').split('/')
                if len(parts) >= 3:
                    domain = parts[0]
                    path = '/'.join(parts[1:])
                    api_url = f"https://{domain}/api/v4"
                    return Platform.GITLAB, api_url, path
        
        raise ValueError("Unsupported repository URL. Only GitHub and GitLab are supported.")
