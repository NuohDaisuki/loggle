import aiohttp
from datetime import datetime, timedelta
from app.services.git_collector import GitCollectorBase
from app.utils.storage import task_storage

class GitHubService(GitCollectorBase):
    def __init__(self, api_url: str, repo_path: str, token: str, days: int):
        super().__init__(api_url, repo_path, token, days)
        self.headers = {
            "Accept": "application/vnd.github.v3+json",
            "Authorization": f"token {token}"
        }
        self.user_endpoint = f"{api_url}/user"
        self.project_api_url = f"{api_url}/repos/{repo_path}"

    async def get_authenticated_user(self) -> str:
        """GitHub 인증된 사용자 정보 반환"""
        async with aiohttp.ClientSession() as session:
            async with session.get(self.user_endpoint, headers=self.headers) as response:
                if response.status == 200:
                    user_info = await response.json()
                    return user_info.get("login")
                else:
                    raise Exception(f"GitHub 인증 실패: {response.status}")

    async def get_repo_info(self, session):
        """레포지토리의 기본 정보를 가져옵니다 (언어, 라이선스, 공개여부)."""
        try:
            repo_data = await self.make_request(session, self.project_api_url)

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

    async def get_branches(self, session):
        """모든 브랜치 목록을 가져옵니다."""
        branches_url = f"{self.project_api_url}/branches"
        branches_data = await self.make_request(session, branches_url)
        return branches_data if branches_data else []

    async def get_commits_from_branch(self, session, branch_name, since_date_str):
        """특정 브랜치에서 커밋 목록을 가져옵니다."""
        all_commits = []
        page = 1
        
        try:
            while True:
                commits_url = f"{self.project_api_url}/commits?sha={branch_name}&since={since_date_str}&per_page=100&page={page}"
                commits_page = await self.make_request(session, commits_url)
                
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

    async def get_commit_details(self, session, commit_sha):
        """특정 커밋의 상세 정보를 가져옵니다."""
        try:
            url = f"{self.project_api_url}/commits/{commit_sha}"
            return await self.make_request(session, url)
        except Exception as e:
            print(f"커밋 {commit_sha[:7]} 상세 정보 조회 실패: {e}")
            return None

    async def get_file_content(self, session, url):
        """파일 내용을 비동기로 가져옵니다."""
        async with self.semaphore:
            try:
                async with session.get(url, headers=self.headers) as response:
                    if response.status == 200:
                        return await response.text()
                    else:
                        return ""
            except Exception as e:
                print(f"파일 내용 조회 실패: {url}, {e}")
                return ""

    async def get_file_content_from_content_api(self, session, repo, path, ref):
        """GitHub Contents API를 통해 파일 내용을 가져옵니다."""
        url = f"{self.api_url}/repos/{repo}/contents/{path}?ref={ref}"
        return await self.get_file_content(session, url)

    async def process_file_content(self, session, file, commit_sha, parent_sha, is_private, repo_name, 
                                 commit_date, commit_message, repo_info):
        """파일 내용을 가져와서 최종 데이터 구조를 생성합니다."""
        try:
            old_file_path = file.get("previous_filename", file["filename"])
            new_file_path = file["filename"]
            old_contents = ""
            new_contents = ""
            
            # 과거 버전 내용 수집 (added가 아닌 경우만)
            if parent_sha and file["status"] != "added":
                try:
                    if is_private:
                        old_contents = await self.get_file_content_from_content_api(
                            session, repo_name, old_file_path, parent_sha
                        ) or ""
                    else:
                        raw_url_old = f"https://raw.githubusercontent.com/{repo_name}/{parent_sha}/{old_file_path}"
                        old_contents = await self.get_file_content(session, raw_url_old) or ""
                except Exception as e:
                    print(f"과거 파일 내용 조회 실패 ({old_file_path}@{parent_sha[:7]}): {e}")
            
            # 현재 커밋 기준의 파일 내용 (added인 경우만)
            if file["status"] == "added":
                try:
                    if is_private:
                        new_contents = await self.get_file_content_from_content_api(
                            session, repo_name, new_file_path, commit_sha
                        ) or ""
                    else:
                        new_contents = await self.get_file_content(session, file.get("raw_url")) or ""
                except Exception as e:
                    print(f"새 파일 내용 조회 실패 ({new_file_path}@{commit_sha[:7]}): {e}")
            # modified, renamed 파일은 old_contents + diff만 있으면 충분

            # 최종 데이터 구조 생성
            return {
                "commit": commit_sha,
                "commit_date": commit_date,
                "old_file": old_file_path,
                "new_file": new_file_path,
                "old_contents": old_contents,
                "new_contents": new_contents,
                "diff": file.get("patch", ""),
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
            raise

    async def process_single_commit(self, session, commit_summary, repo_info, repo_name):
        """단일 커밋을 처리합니다."""
        commit_sha = commit_summary["sha"]
        
        try:
            parent_sha = commit_summary["parents"][0]["sha"] if commit_summary["parents"] else None
            
            # 커밋 상세 정보 가져오기
            commit_details = await self.get_commit_details(session, commit_sha)
            if not commit_details:
                return []
            
            # 커밋 공통 정보 추출
            commit_message = commit_details["commit"]["message"]
            commit_date = commit_details["commit"].get("author", {}).get("date") \
                            or commit_details["commit"].get("committer", {}).get("date")
            is_private = repo_info.get("private", False)
            
            # 파일 처리를 위한 태스크 생성
            file_tasks = []
            
            for file in commit_details.get("files", []):
                if file["status"] not in ["modified", "added", "renamed"]:
                    continue
                
                task = self.process_file_content(
                    session, file, commit_sha, parent_sha, is_private, repo_name,
                    commit_date, commit_message, repo_info
                )
                
                file_tasks.append(task)
            
            # 모든 파일을 병렬로 처리하고 바로 완성된 데이터 받기
            if not file_tasks:
                return []
                
            file_results = await asyncio.gather(*file_tasks)
            return file_results
            
        except Exception as e:
            print(f"커밋 {commit_sha[:7]} 처리 중 오류 발생: {e}")
            raise

    async def collect_commits(self, task_id: str):
        """GitHub 커밋 수집 메인 로직"""
        try:
            # 작업 상태 업데이트
            task_storage.update_task(task_id, "processing", 10, "GitHub 사용자 인증 중...")

            # 사용자 인증
            username = await self.get_authenticated_user()
            if not username:
                raise Exception("GitHub 사용자 인증 실패")

            task_storage.update_task(task_id, "processing", 20, "GitHub 레포지토리 정보 수집 중...")

            async with aiohttp.ClientSession() as session:
                # 레포지토리 정보와 브랜치 목록을 병렬로 가져오기
                repo_info_task = self.get_repo_info(session)
                branches_task = self.get_branches(session)
                
                repo_info, branches = await asyncio.gather(repo_info_task, branches_task)
                
                if not branches:
                    raise Exception("브랜치 목록을 가져올 수 없습니다.")
                
                task_storage.update_task(task_id, "processing", 30, f"{len(branches)}개 브랜치에서 커밋 수집 중...")
                
                # 수집 시작일 계산 (항상 3일)
                since_date = datetime.now() - timedelta(days=3)
                since_date_str = since_date.strftime('%Y-%m-%dT%H:%M:%SZ')
                
                # 모든 브랜치에서 커밋 목록을 병렬로 가져오기
                branch_tasks = [
                    self.get_commits_from_branch(session, branch["name"], since_date_str) 
                    for branch in branches
                ]
                
                branch_commits = await asyncio.gather(*branch_tasks)
                
                # 중복 제거 및 사용자 필터링
                all_commits = []
                seen_shas = set()
                
                for commits in branch_commits:
                    for commit in commits:
                        if commit["sha"] not in seen_shas:
                            # 커밋 작성자가 인증된 사용자인지 확인
                            commit_author = commit.get("author", {}).get("login") if commit.get("author") else None
                            commit_committer = commit.get("committer", {}).get("login") if commit.get("committer") else None
                            
                            # author 또는 committer가 인증된 사용자와 일치하는 경우만 포함
                            if commit_author == username or commit_committer == username:
                                # merge 커밋인지 체크 (parent가 2개 이상 + message에 merge 포함)
                                message = commit.get("commit", {}).get("message", "").lower()
                                parent_count = len(commit.get("parents", []))
                                is_merge = (
                                    parent_count > 1 and 
                                    ("merge branch" in message or "merge " in message)
                                )
                                if not is_merge:
                                    seen_shas.add(commit["sha"])
                                    all_commits.append(commit)
                
                if not all_commits:
                    task_storage.update_task(task_id, "completed", 100, f"해당 기간에 사용자 '{username}'의 커밋이 없습니다.")
                    task_storage.set_result(task_id, {
                        "total_commits": 0,
                        "commits_data": [],
                        "collection_date": datetime.now().isoformat()
                    })
                    return
                
                task_storage.update_task(task_id, "processing", 50, f"{len(all_commits)}개 커밋 상세 정보 수집 중...")
                
                # 커밋들을 배치로 나누어 처리 (메모리 사용량 관리)
                batch_size = 20
                all_commit_data = []
                
                for i in range(0, len(all_commits), batch_size):
                    batch = all_commits[i:i + batch_size]
                    progress = 50 + (i * 40 // len(all_commits))
                    task_storage.update_task(task_id, "processing", progress, 
                                           f"배치 {i//batch_size + 1}/{(len(all_commits) + batch_size - 1)//batch_size} 처리 중...")
                    
                    # 배치 내의 커밋들을 병렬로 처리
                    commit_tasks = [
                        self.process_single_commit(session, commit, repo_info, self.repo_path) 
                        for commit in batch
                    ]
                    
                    batch_results = await asyncio.gather(*commit_tasks)
                    
                    for result in batch_results:
                        all_commit_data.extend(result)

                # 결과 저장
                task_storage.update_task(task_id, "completed", 100, 
                                       f"총 {len(all_commit_data)}개의 파일 변경 사항 수집 완료")
                task_storage.set_result(task_id, {
                    "total_commits": len(all_commit_data),
                    "commits_data": all_commit_data,
                    "collection_date": datetime.now().isoformat(),
                    "platform": "github",
                    "repository": self.repo_path,
                    "user": username
                })

        except Exception as e:
            task_storage.update_task(task_id, "failed", 0, str(e))
