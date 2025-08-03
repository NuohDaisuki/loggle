import os
import requests
import asyncio
import aiohttp
import json
from dotenv import load_dotenv
from datetime import datetime, timedelta
import time
import urllib.parse


# .env 파일 로드 (환경 변수 자동 인식)
load_dotenv()

# 설정 파일(config.json) 불러오기
def load_config():
    with open("config.json", "r") as f:
        config = json.load(f)

    # GitLab 전체 URL 입력 시 도메인 제거
    for host_prefix in ["https://gitlab.com/", "https://lab.ssafy.com/"]:
        if config["repository"].startswith(host_prefix):
            config["repository"] = config["repository"].replace(host_prefix, "").rstrip("/")

    return config


# 설정값 불러오기
config = load_config()
REPO_NAME = config["repository"]        # 분석할 GitLab 레포지토리 (예: user/project)
DAYS_AGO = config["days_to_collect"]    # 며칠 전부터 커밋을 수집할지
OUTPUT_FILE = config["files"]["raw_commits"]    # 저장할 파일 이름
GITLAB_TOKEN = os.environ.get("GITLAB_TOKEN")   # 환경변수에서 GitLab Token 불러오기

# GitLab API 기본 주소와 요청 해더 (인증 포함)
# 프로젝트 ID는 URL 인코딩된 프로젝트 경로를 사용
ENCODED_REPO_NAME = urllib.parse.quote(REPO_NAME, safe='')
GITLAB_API_URL = os.environ.get("GITLAB_API_URL", "https://gitlab.com/api/v4")
API_URL = f"{GITLAB_API_URL}/projects/{ENCODED_REPO_NAME}"
HEADERS = {
    "Authorization": f"Bearer {GITLAB_TOKEN}",
    "Content-Type": "application/json"
}


# 동시 요청 제한 (GitLab API rate limit 고려)
CONCURRENT_REQUESTS = 10
semaphore = asyncio.Semaphore(CONCURRENT_REQUESTS)


# 토큰 기반으로 사용자 정보 가져오기
def get_authenticated_user():
    url = f"{GITLAB_API_URL}/user"
    try:
        response = requests.get(url, headers=HEADERS)
        response.raise_for_status()
        user_info = response.json()
        return user_info.get("email")  # GitLab email
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] 인증된 사용자 정보를 가져오는 데 실패했습니다: {e}")
        return None

GITLAB_EMAIL = get_authenticated_user()  # 전역으로 설정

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
            # GitLab에서는 주요 언어 정보를 별도 API로 가져와야 함
            languages_url = f"{API_URL}/languages"
            languages_data = await make_request(session, languages_url)


            # 가장 많이 사용된 언어 찾기
            main_language = None
            if languages_data:
                main_language = max(languages_data.items(), key=lambda x: x[1])[0] if languages_data else None
            
            return {
                "lang": main_language,
                "license": None,  # GitLab API에서 라이선스 정보는 별도 처리 필요
                "private": repo_data.get("visibility") != "public"
            }
        return {"lang": None, "license": None, "private": False}
    except Exception as e:
        print(f"레포지토리 정보 조회 실패: {e}")
        return {"lang": None, "license": None, "private": False}


async def get_branches(session):
    """모든 브랜치 목록을 가져옵니다."""
    branches_url = f"{API_URL}/repository/branches"
    branches_data = await make_request(session, branches_url)
    return branches_data if branches_data else []

async def get_commits_from_branch(session, branch_name, since_date_str):
    """특정 브랜치에서 커밋 목록을 가져옵니다."""
    all_commits = []
    page = 1
    
    try:
        while True:
            commits_url = f"{API_URL}/repository/commits?ref_name={branch_name}&since={since_date_str}&per_page=100&page={page}"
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
        url = f"{API_URL}/repository/commits/{commit_sha}"
        return await make_request(session, url)
    except Exception as e:
        print(f"커밋 {commit_sha[:7]} 상세 정보 조회 실패: {e}")
        return None


async def get_commit_diff(session, commit_sha):
    """커밋의 diff 정보를 가져옵니다."""
    try:
        url = f"{API_URL}/repository/commits/{commit_sha}/diff"
        return await make_request(session, url)
    except Exception as e:
        print(f"커밋 {commit_sha[:7]} diff 조회 실패: {e}")
        return []


async def get_file_content(session, file_path, ref):
    """특정 파일의 내용을 가져옵니다."""
    try:
        # 파일 경로를 URL 인코딩
        encoded_file_path = urllib.parse.quote(file_path, safe='')
        url = f"{API_URL}/repository/files/{encoded_file_path}/raw?ref={ref}"
        
        async with semaphore:
            async with session.get(url, headers=HEADERS) as response:
                if response.status == 200:
                    return await response.text()
                else:
                    return ""
    except Exception as e:
        print(f"파일 내용 조회 실패: {file_path}@{ref}, {e}")
        return ""


async def process_file_diff(session, diff_item, commit_sha, parent_sha, repo_name, 
                           commit_date, commit_message, repo_info, status):
    """diff 항목을 처리하여 파일 정보를 생성합니다."""
    try:
        old_file_path = diff_item.get("old_path", "")
        new_file_path = diff_item.get("new_path", "")
        
        # "/dev/null" 경로 정리
        if old_file_path == "/dev/null":
            old_file_path = ""
        if new_file_path == "/dev/null":
            new_file_path = ""
        
        # 파일 내용 가져오기
        old_contents = ""
        new_contents = ""
        
          # 과거 버전 내용 수집 (추가된 파일이 아닌 경우만)
        if parent_sha and status != "added" and old_file_path:
            try:
                old_contents = await get_file_content(session, old_file_path, parent_sha) or ""
            except Exception as e:
                print(f"과거 파일 내용 조회 실패 ({old_file_path}@{parent_sha[:7]}): {e}")
        
        # 현재 커밋 기준의 파일 내용 (추가된 파일인 경우만)
        if status == "added" and new_file_path:
            try:
                new_contents = await get_file_content(session, new_file_path, commit_sha) or ""
            except Exception as e:
                print(f"새 파일 내용 조회 실패 ({new_file_path}@{commit_sha[:7]}): {e}")
        # modified, renamed 파일은 old_contents + diff만 있으면 충분

        # diff에서 추가/삭제 라인 수 계산
        diff_content = diff_item.get("diff", "")
        additions = diff_content.count("\n+") if diff_content else 0
        deletions = diff_content.count("\n-") if diff_content else 0
        
        # diff 정보 처리 (added 파일은 diff 불필요)
        if status == "added":
            diff_content = ""

        # 최종 데이터 구조 생성
        return {
            "commit": commit_sha,
            "commit_date": commit_date,
            "old_file": old_file_path,
            "new_file": new_file_path,
            "old_contents": old_contents,
            "new_contents": new_contents,
            "diff": diff_content,
            "message": commit_message,
            "lang": repo_info.get("lang"),
            "license": repo_info.get("license"),
            "repos": repo_name,
            "additions": additions,
            "deletions": deletions,
            "status": status
        }
        
    except Exception as e:
        print(f"파일 처리 중 오류 발생 ({diff_item.get('new_path', 'unknown')}@{commit_sha[:7]}): {e}")
        raise


async def process_single_commit(session, commit_summary, repo_info, repo_name):
    """단일 커밋을 처리합니다."""
    commit_sha = commit_summary["id"]

    try:
        parent_sha = commit_summary["parent_ids"][0] if commit_summary["parent_ids"] else None

        # 커밋 상세 정보와 diff를 병렬로 가져오기
        commit_details_task = get_commit_details(session, commit_sha)
        commit_diff_task = get_commit_diff(session, commit_sha)
        
        commit_details, commit_diff = await asyncio.gather(commit_details_task, commit_diff_task)
        
        if not commit_details or not commit_diff:
            return []

        # 커밋 공통 정보 추출
        commit_message = commit_details.get("message", "")
        commit_date = commit_details.get("created_at") or commit_details.get("committed_date")

        # 파일 처리를 위한 태스크 생성
        file_tasks = []
        
        for diff_item in commit_diff:
            # 바이너리 파일이나 특정 상태는 제외
            if diff_item.get("binary", False):
                continue
                
            # GitLab도 GitHub와 동일하게 처리할 상태만 필터링
            old_path = diff_item.get("old_path", "")
            new_path = diff_item.get("new_path", "")
            
            # GitLab에서는 새 파일의 경우 old_path가 "/dev/null"이고,
            # 삭제된 파일의 경우 new_path가 "/dev/null"입니다.
            if old_path == "/dev/null":
                status = "added"
            elif new_path == "/dev/null":
                status = "removed"  # 삭제된 파일은 제외
                continue
            elif old_path != new_path:
                status = "renamed"
            else:
                status = "modified"
            
            # GitHub와 동일하게 modified, added, renamed만 처리
            if status not in ["modified", "added", "renamed"]:
                continue

            task = process_file_diff(
                session, diff_item, commit_sha, parent_sha, repo_name,
                commit_date, commit_message, repo_info, status
            )
            
            file_tasks.append(task)
        
        # 모든 파일을 병렬로 처리하고 바로 완성된 데이터 받기
        if not file_tasks:
            return []
            
        file_results = await asyncio.gather(*file_tasks)
        return file_results  # 이미 완성된 데이터 구조들
        
    except Exception as e:
        print(f"커밋 {commit_sha[:7]} 처리 중 오류 발생: {e}")
        raise


async def main():

    if not GITLAB_TOKEN:
        print("오류: GITLAB_TOKEN 환경 변수를 설정해주세요.")
        return
    
    if not GITLAB_EMAIL:
        print("GitLab 사용자 정보를 가져오지 못해 종료합니다.")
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
            
            # 수집 시작일 계산 (GitLab은 ISO 8601 형식)
            since_date = datetime.now() - timedelta(days=DAYS_AGO)
            since_date_str = since_date.strftime('%Y-%m-%dT%H:%M:%S.%fZ')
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
                    if commit["id"] not in seen_shas:
                        # 커밋 작성자가 인증된 사용자인지 확인
                        commit_author_email = commit.get("author_email", "")
                        commit_committer_email = commit.get("committer_email", "")
             
                        # 사용자명 또는 이메일이 일치하는 경우만 포함
                        # GitLab에서는 보통 이메일로 확인하는 것이 더 정확합니다
                        user_check = (commit_author_email == GITLAB_EMAIL or 
                                    commit_committer_email == GITLAB_EMAIL)
                        
                        if user_check:
                            # merge 커밋인지 체크 (parent가 2개 이상 + message에 merge 포함)
                            parent_ids = commit.get("parent_ids", [])
                            message = commit.get("message", "").lower()

                            is_merge = (
                                len(parent_ids) > 1 and 
                                ("merge branch" in message or "merge " in message)
                            )

                            if is_merge:
                                continue  # merge 커밋이면 무시

                            seen_shas.add(commit["id"])
                            all_commits.append(commit)
            
            if not all_commits:
                print(f"해당 기간에 사용자 '{GITLAB_EMAIL}'의 새로운 커밋이 없습니다.")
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