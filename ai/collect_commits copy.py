import os
import requests
import json
from dotenv import load_dotenv
from datetime import datetime, timedelta

# .env 파일 로드 (환경 변수 자동 인식)
load_dotenv()

# 설정 파일(config.json) 불러오기
def load_config():
    with open("config.json", "r") as f:
        config = json.load(f)
        
    # 사용자가 전체 GitHub URL을 넣은 경우 처리
    if config["repository"].startswith("https://github.com/"):
        path = config["repository"].replace("https://github.com/", "").rstrip("/")
        config["repository"] = path  # 예: "Toondo-Dev/toondo-api"
    
    return config

# 설정값 불러오기
config = load_config()
REPO_NAME = config["repository"]        # 분석할 GitHub 레포지토리 (예: user/project)
DAYS_AGO = config["days_to_collect"]    # 며칠 전부터 커밋을 수집할지
OUTPUT_FILE = config["files"]["raw_commits"]    # 저장할 파일 이름
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN")   # 환경변수에서 GitHub Token 불러오기


# GitHub API 기본 주소와 요청 해더 (인증 포함)
API_URL = f"https://api.github.com/repos/{REPO_NAME}"
HEADERS = {
    "Accept": "application/vnd.github.v3+json",
    "Authorization": f"token {GITHUB_TOKEN}"
}

# 특정 파일의 내용 가져오기 (raw URL) - public 레포지토리만 가능
def get_file_content(url):
    """주어진 URL에서 파일 내용을 가져옵니다."""
    try:
        response = requests.get(url, headers=HEADERS)
        response.raise_for_status()
        return response.text
    except requests.exceptions.RequestException as e:
        print(f"  - 파일 내용을 가져오는 중 오류 발생: {url}, {e}")
        return None

# 특정 파일의 내용 가져오기 - private 레포지토리도 가능
def get_file_content_from_content_api(repo, path, ref):
    """주어진 URL에서 파일 내용을 가져옵니다."""
    url = f"https://api.github.com/repos/{repo}/contents/{path}?ref={ref}"

    try:
        response = requests.get(url, headers=HEADERS)
        response.raise_for_status()
        return response.text  # Content API는 기본적으로 raw 텍스트 반환 (media type에 따라 다름)
    except Exception as e:
        print(f"파일 내용 조회 실패: {path}@{ref}, {e}")
        return ""


def get_commit_details(commit_sha):
    """특정 커밋의 상세 정보를 가져옵니다 (변경된 파일 목록 포함)."""
    url = f"{API_URL}/commits/{commit_sha}"
    try:
        response = requests.get(url, headers=HEADERS)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"  - 커밋 상세 정보를 가져오는 중 오류 발생: {commit_sha}, {e}")
        return None

def get_repo_info():
    """레포지토리의 기본 정보를 가져옵니다 (언어, 라이선스)."""
    try:
        response = requests.get(API_URL, headers=HEADERS)
        response.raise_for_status()
        repo_data = response.json()
        # lang: GitHub이 자동으로 감지한 주요 언어
        # license: 해당 레포지토리에 설정된 라이선스 SPDX 코드 (예: MIT, Apache-2.0 등)
        license_info = repo_data.get("license")
        license_spdx = license_info.get("spdx_id") if license_info else None

        return {
            "lang": repo_data.get("language"),
            "license": license_spdx,
            "private": repo_data.get("private")
        }
    except requests.exceptions.RequestException as e:
        print(f"레포지토리 정보를 가져오는 중 오류 발생: {e}")
        return {"lang": None, "license": None}


# 메인 함수
def main():

    # GitHub Token이 없으면 종료
    if not GITHUB_TOKEN:
        print("오류: GITHUB_TOKEN 환경 변수를 설정해주세요.")
        return

    all_commits = []
    seen_shas = set()   # 모든 브랜치에서 커밋 수집

    # 레포지토리 브랜치 목록 불러오기
    try:
        branches_url = f"{API_URL}/branches"
        response = requests.get(branches_url, headers=HEADERS)
        response.raise_for_status()
        branches = response.json()
    except requests.exceptions.RequestException as e:
        print(f"브랜치 목록을 가져오는 중 오류 발생: {e}")
        return

    print(f"'{REPO_NAME}' 레포지토리의 총 {len(branches)}개의 브랜치에서 커밋 수집을 시도합니다...")

     # 수집 시작일 계산 (오늘 - days_ago)
    since_date = datetime.now() - timedelta(days=DAYS_AGO)
    since_date_str = since_date.strftime('%Y-%m-%dT%H:%M:%SZ')

    print(f"'{REPO_NAME}' 레포지토리에서 {since_date.strftime('%Y년 %m월 %d일')} 이후의 커밋을 수집합니다.")
    
    for branch in branches:
        branch_name = branch["name"]
   
        page = 1
        # GitHub API는 1페이지당 100개까지 → 페이지네이션 루프
        while True:
            commits_url = f"{API_URL}/commits?sha={branch_name}&since={since_date_str}&per_page=100&page={page}"
            try:
                response = requests.get(commits_url, headers=HEADERS)
                response.raise_for_status()         # 요청에 문제가 있으면 (401, 404, 500 등) 에러 발생시킴
                commits_page = response.json()
                if not commits_page:                # 더 이상 커밋이 없으면 종료
                    break
                
                # 중복된 SHA는 제외
                new_commits = [c for c in commits_page if c["sha"] not in seen_shas]
                for c in new_commits:
                    seen_shas.add(c["sha"])
                    all_commits.append(c)

                page += 1
            except requests.exceptions.RequestException as e:
                print(f"최근 커밋 목록을 가져오는 중 오류 발생: {e}")
                # 토큰 이상하니까 401 접근권한 없음 에러 뜸, 레포 주소 이상하니까 404 없음 에러 뜸 
                return
            
    if not all_commits:
        print("해당 기간에 새로운 커밋이 없습니다.")
        return

    print(f"총 {len(all_commits)}개의 커밋을 발견했습니다. 상세 정보를 가져오시겠습니까? (y/n)")
    user_input = input().lower()
    if user_input != 'y':
        print("작업을 취소했습니다.")
        return
        
    print("커밋 상세 정보 수집을 시작합니다...")

    repo_info = get_repo_info()
    if not repo_info:
        return
    is_private = repo_info.get("private")
    
    all_commit_data = []     # 커밋별 파일 변경 내용을 저장할 리스트

    # 수집한 커밋들을 하나씩 순회
    for i, commit_summary in enumerate(all_commits):
        commit_sha = commit_summary["sha"]       # 커밋 해시
        parent_sha = commit_summary["parents"][0]["sha"] if commit_summary["parents"] else None     # 이전 커밋 해시 (diff 계산에 필요)       
        
        print(f"({i+1}/{len(all_commits)}) 커밋 처리 중: {commit_sha[:7]}...")

        # 해당 커밋의 상세 정보 받아오기 (message, 파일 목록, 통계 등)d
        commit_details = get_commit_details(commit_sha)
        if not commit_details:
            continue
        
        commit_message = commit_details["commit"]["message"]    # 커밋 메시지
        subject = commit_message.split('\n')[0]                 # 첫 줄을 제목처럼 사용  -> 이건 필요없을 듯 (gpt로 요약본 및 제목 받을거므로)    
        # 커밋의 날짜를 author 또는 committer 중 가능한 값으로 판단
        commit_date = commit_details["commit"].get("author", {}).get("date") \
                        or commit_details["commit"].get("committer", {}).get("date") # 이 커밋이 작성된 날짜
        author_info = commit_details.get("author")              # 커밋 작성자의 GitHub 프로필 정보
        committer_info = commit_details.get("committer")        # 커밋을 실제 Git에 반영한 사람
        stats = commit_details.get("stats")                     # 커밋의 전체 변경 통계
        comment_count = commit_details["commit"].get("comment_count", 0) # GitHub의 커밋 코멘트 수 -> 필요 없을 듯?

        for file in commit_details.get("files", []):            # commit_details["files"] : GitHub API에서 반환된 파일 변경 목록
            # 파일이 rename된 경우 고려
            old_file_path = file.get("previous_filename", file["filename"])
            new_file_path = file["filename"]

            # 삭제된 파일이나 기타 처리 불필요한 상태는 건너뜀
            if file["status"] not in ["modified", "added", "renamed"]:
                continue
            
            # 과거 버전 내용 수집
            old_contents = ""
           
            # added가 아닌 경우는 이전 커밋에서 파일 내용을 가져옴
            # GitHub의 raw.githubusercontent.com URL을 사용해 과거 파일 내용 로드
            if parent_sha and file["status"] != "added":
                if is_private:
                    old_contents = get_file_content_from_content_api(REPO_NAME, old_file_path, parent_sha)
                else:
                    raw_url_old = f"https://raw.githubusercontent.com/{REPO_NAME}/{parent_sha}/{old_file_path}" or ""
                    old_contents = get_file_content(raw_url_old) or ""

            # 현재 커밋 기준의 파일 내용을 가져옴
            new_contents = ""
            diff_patch = ""

            if file["status"] == "added":
                # 새로 추가된 파일은 전체 내용이 필요
                if is_private:
                    new_contents = get_file_content_from_content_api(REPO_NAME, new_file_path, commit_sha) or ""
                else:
                    new_contents = get_file_content(file.get("raw_url")) or ""
            else:
                # modified, renamed 등은 patch만 저장
                diff_patch = file.get("patch", "")

            file_commit_data = {
                "commit": commit_sha,
                "commit_date": commit_date,
                "author": author_info,
                "committer": committer_info,
                "stats": stats,
                "comment_count": comment_count,
                "old_file": old_file_path,
                "new_file": new_file_path,
                "old_contents": old_contents,
                "new_contents": new_contents,
                "diff": diff_patch,
                "subject": subject,
                "message": commit_message,
                "lang": repo_info.get("lang"),
                "license": repo_info.get("license"),
                "repos": REPO_NAME,
                "additions": file["additions"],
                "deletions": file["deletions"],
                "status": file["status"]
            }
            all_commit_data.append(file_commit_data)

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(all_commit_data, f, ensure_ascii=False, indent=2)

    print(f"\n완료! 총 {len(all_commit_data)}개의 파일 변경 사항을 '{OUTPUT_FILE}'에 저장했습니다.")

if __name__ == "__main__":
    main()
