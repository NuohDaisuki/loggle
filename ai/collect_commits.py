import os
import requests
import asyncio
import aiohttp
import json
from dotenv import load_dotenv
from datetime import datetime, timedelta
import time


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


# 동시 요청 제한 (GitHub API rate limit 고려)
CONCURRENT_REQUESTS = 10
semaphore = asyncio.Semaphore(CONCURRENT_REQUESTS)


# 토큰 기반으로 사용자 정보 가져오기
def get_authenticated_user():
    url = "https://api.github.com/user"
    try:
        response = requests.get(url, headers=HEADERS)
        response.raise_for_status()
        user_info = response.json()
        # print(user_info.get("login") )
        return user_info.get("login")  # GitHub ID
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] 인증된 사용자 정보를 가져오는 데 실패했습니다: {e}")
        return None

GITHUB_USERNAME = get_authenticated_user() # 전역으로 설정

async def make_request(session, url):
    """비동기 HTTP 요청을 수행합니다."""
    async with semaphore:  # 동시 요청 수 제한
        try:
            async with session.get(url, headers=HEADERS) as response:
                if response.status == 200:
                    return await response.json()
                else:
                    print(f"요청 실패: {url}, 상태코드: {response.status}")
                    return None
        except Exception as e:
            print(f"요청 중 오류 발생: {url}, {e}")
            return None

async def get_repo_info(session):
    """레포지토리의 기본 정보를 가져옵니다 (언어, 라이선스, 공개여부)."""
    try:
        repo_data = await make_request(session, API_URL)

        if repo_data:
            # lang: GitHub이 자동으로 감지한 주요 언어
            # license: 해당 레포지토리에 설정된 라이선스 SPDX 코드 (예: MIT, Apache-2.0 등)
            license_info = repo_data.get("license")
            license_spdx = license_info.get("spdx_id") if license_info else None
            
            return {
                "lang": repo_data.get("language"),
                "license": license_spdx,
                "private": repo_data.get("private")
            }
        return {"lang": None, "license": None, "private": False}
    except Exception as e:
        print(f"레포지토리 정보 조회 실패: {e}")
        return {"lang": None, "license": None, "private": False}


async def get_branches(session):
    """모든 브랜치 목록을 가져옵니다."""
    branches_url = f"{API_URL}/branches"
    branches_data = await make_request(session, branches_url)
    return branches_data if branches_data else []

async def get_commits_from_branch(session, branch_name, since_date_str):
    """특정 브랜치에서 커밋 목록을 가져옵니다."""
    all_commits = []
    page = 1
    
    try:
        while True:
            commits_url = f"{API_URL}/commits?sha={branch_name}&since={since_date_str}&per_page=100&page={page}"
            commits_page = await make_request(session, commits_url)
            
            if not commits_page:
                break
                
            all_commits.extend(commits_page)
            page += 1
            
            # 너무 많은 페이지를 방지 (필요시 조정)
            if page > 100:
                print(f"브랜치 {branch_name}에서 100페이지 이상의 커밋 발견, 중단합니다.")
                break
    except Exception as e:
        print(f"브랜치 {branch_name}에서 커밋 조회 실패: {e}")
    
    return all_commits


async def get_commit_details(session, commit_sha):
    """특정 커밋의 상세 정보를 가져옵니다."""
    try:
        url = f"{API_URL}/commits/{commit_sha}"
        return await make_request(session, url)
    except Exception as e:
        print(f"커밋 {commit_sha[:7]} 상세 정보 조회 실패: {e}")
        return None


# 특정 파일의 내용 가져오기 (raw URL) - public 레포지토리만 가능
async def get_file_content(session, url):
    """파일 내용을 비동기로 가져옵니다."""
    async with semaphore:
        try:
            async with session.get(url, headers=HEADERS) as response:
                if response.status == 200:
                    return await response.text()
                else:
                    return None
        except Exception as e:
            print(f"파일 내용 조회 실패: {url}, {e}")
            return None

# 특정 파일의 내용 가져오기 - private 레포지토리도 가능
async def get_file_content_from_content_api(session, repo, path, ref):
    """GitHub Contents API를 통해 파일 내용을 가져옵니다."""
    url = f"https://api.github.com/repos/{repo}/contents/{path}?ref={ref}"
    return await get_file_content(session, url)


async def process_file_content(session, file, commit_sha, parent_sha, is_private, repo_name, 
                             commit_date, author_info, committer_info, commit_message, repo_info):
    """파일 내용을 가져와서 최종 데이터 구조를 생성합니다."""
    try:
        old_file_path = file.get("previous_filename", file["filename"])
        new_file_path = file["filename"]
        old_contents = ""
        new_contents = ""
        
        # 과거 버전 내용 수집
        if parent_sha and file["status"] != "added":
            try:
                if is_private:
                    old_contents = await get_file_content_from_content_api(
                        session, repo_name, old_file_path, parent_sha
                    ) or ""
                else:
                    raw_url_old = f"https://raw.githubusercontent.com/{repo_name}/{parent_sha}/{old_file_path}"
                    old_contents = await get_file_content(session, raw_url_old) or ""
            except Exception as e:
                print(f"과거 파일 내용 조회 실패 ({old_file_path}@{parent_sha[:7]}): {e}")
        
        # 현재 커밋 기준의 파일 내용
        if file["status"] == "added":
            try:
                if is_private:
                    new_contents = await get_file_content_from_content_api(
                        session, repo_name, new_file_path, commit_sha
                    ) or ""
                else:
                    new_contents = await get_file_content(session, file.get("raw_url")) or ""
            except Exception as e:
                print(f"새 파일 내용 조회 실패 ({new_file_path}@{commit_sha[:7]}): {e}")
        # modified, renamed 파일은 diff만 있으면 충분 (별도 처리 없음)

        # 최종 데이터 구조 생성
        return {
            "commit": commit_sha,
            "commit_date": commit_date,
            # "author": author_info,
            # "committer": committer_info,
            # "stats": stats,
            # "comment_count": comment_count,
            "old_file": old_file_path,
            "new_file": new_file_path,
            "old_contents": old_contents,
            "new_contents": new_contents,
            "diff": file.get("patch", ""),
            # "subject": subject,
            "message": commit_message,
            "lang": repo_info.get("lang"),
            "license": repo_info.get("license"),
            "repos": repo_name,
            "additions": file["additions"],
            "deletions": file["deletions"],
            "status": file["status"]
        }
        
    except Exception as e:
        print(f"파일 처리 중 오류 발생 ({file['filename']}@{commit_sha[:7]}): {e}")
        raise  # 전체 중단


async def process_single_commit(session, commit_summary, repo_info, repo_name):
    """단일 커밋을 처리합니다."""
    commit_sha = commit_summary["sha"]
    
    try:
        parent_sha = commit_summary["parents"][0]["sha"] if commit_summary["parents"] else None
        
        # 커밋 상세 정보 가져오기
        commit_details = await get_commit_details(session, commit_sha)
        if not commit_details:
            return []
        
        # 커밋 공통 정보 추출
        commit_message = commit_details["commit"]["message"]
        # subject = commit_message.split('\n')[0]
        commit_date = commit_details["commit"].get("author", {}).get("date") \
                        or commit_details["commit"].get("committer", {}).get("date")
        author_info = commit_details.get("author")
        committer_info = commit_details.get("committer")
        # stats = commit_details.get("stats")
        # comment_count = commit_details["commit"].get("comment_count", 0)
        is_private = repo_info.get("private", False)
        
        # 파일 처리를 위한 태스크 생성
        file_tasks = []
        
        for file in commit_details.get("files", []):
            if file["status"] not in ["modified", "added", "renamed"]:
                continue
            
            task = process_file_content(
                session, file, commit_sha, parent_sha, is_private, repo_name,
                commit_date, author_info, committer_info, commit_message, repo_info
            )
            
            file_tasks.append(task)
        
        # 모든 파일을 병렬로 처리하고 바로 완성된 데이터 받기
        if not file_tasks:
            return []
            
        file_results = await asyncio.gather(*file_tasks)
        return file_results  # 이미 완성된 데이터 구조들
        
    except Exception as e:
        print(f"커밋 {commit_sha[:7]} 처리 중 오류 발생: {e}")
        raise  # 전체 중단



async def main():
    if not GITHUB_TOKEN:
        print("오류: GITHUB_TOKEN 환경 변수를 설정해주세요.")
        return
    
    if not GITHUB_USERNAME:
        print("GitHub 사용자 정보를 가져오지 못해 종료합니다.")
        return
    
    start_time = time.time()
    
    try:
        async with aiohttp.ClientSession() as session:
            print(f"'{REPO_NAME}' 레포지토리 정보를 가져오는 중...")
            
            # 레포지토리 정보와 브랜치 목록을 병렬로 가져오기
            repo_info_task = get_repo_info(session)
            branches_task = get_branches(session)
            
            repo_info, branches = await asyncio.gather(repo_info_task, branches_task)
            
            if not branches:
                print("브랜치 목록을 가져올 수 없습니다.")
                return
            
            print(f"총 {len(branches)}개의 브랜치에서 커밋 수집을 시작합니다...")
            
            # 수집 시작일 계산
            since_date = datetime.now() - timedelta(days=DAYS_AGO)
            since_date_str = since_date.strftime('%Y-%m-%dT%H:%M:%SZ')
            print(f"{since_date.strftime('%Y년 %m월 %d일')} 이후의 커밋을 수집합니다.")
            
            # 모든 브랜치에서 커밋 목록을 병렬로 가져오기
            branch_tasks = [
                get_commits_from_branch(session, branch["name"], since_date_str) 
                for branch in branches
            ]
            
            print("브랜치별 커밋 목록을 수집하는 중...")
            branch_commits = await asyncio.gather(*branch_tasks)
            
            # 중복 제거
            all_commits = []
            seen_shas = set()
            
            for commits in branch_commits:
                for commit in commits:
                   if commit["sha"] not in seen_shas:
                        # 커밋 작성자가 인증된 사용자인지 확인
                        commit_author = commit.get("author", {}).get("login") if commit.get("author") else None
                        commit_committer = commit.get("committer", {}).get("login") if commit.get("committer") else None
                        
                        # author 또는 committer가 인증된 사용자와 일치하는 경우만 포함
                        if commit_author == GITHUB_USERNAME or commit_committer == GITHUB_USERNAME:
                            # merge 커밋인지 체크 (parent가 2개 이상 + message에 merge 포함)
                            message = commit.get("commit", {}).get("message", "").lower()
                            parent_count = len(commit.get("parents", []))
                            is_merge = (
                                parent_count > 1 and 
                                ("merge branch" in message or "merge " in message)
                            )
                            if is_merge:
                                continue # merge 커밋이면 무시
                                            
                            seen_shas.add(commit["sha"])
                            all_commits.append(commit)
            
            if not all_commits:
                print(f"해당 기간에 사용자 '{GITHUB_USERNAME}'의 새로운 커밋이 없습니다.")
                return
            
            print(f"총 {len(all_commits)}개의 고유 커밋을 발견했습니다.")
            print("커밋 상세 정보 수집을 시작합니다...")
            
            # 커밋들을 배치로 나누어 처리 (메모리 사용량 관리)
            batch_size = 20
            all_commit_data = []
            
            for i in range(0, len(all_commits), batch_size):
                batch = all_commits[i:i + batch_size]
                print(f"배치 {i//batch_size + 1}/{(len(all_commits) + batch_size - 1)//batch_size} 처리 중...")
                
                # 배치 내의 커밋들을 병렬로 처리
                commit_tasks = [
                    process_single_commit(session, commit, repo_info, REPO_NAME) 
                    for commit in batch
                ]
                
                batch_results = await asyncio.gather(*commit_tasks)
                
                for result in batch_results:
                    all_commit_data.extend(result)
            
            # 결과 저장
            with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
                json.dump(all_commit_data, f, ensure_ascii=False, indent=2)
            
            end_time = time.time()
            elapsed_time = end_time - start_time
            
            print(f"\n완료! 총 {len(all_commit_data)}개의 파일 변경 사항을 '{OUTPUT_FILE}'에 저장했습니다.")
            print(f"실행 시간: {elapsed_time:.2f}초")
            
    except Exception as e:
        print(f"프로그램 실행 중 오류 발생: {e}")
        print("전체 작업이 중단되었습니다.")

if __name__ == "__main__":
    asyncio.run(main())