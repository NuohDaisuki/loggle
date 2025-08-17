from app.core.config import settings
import requests
import asyncio
import aiohttp
import json
from datetime import datetime, timedelta
import time
import urllib.parse
from typing import List, Dict, Any, Optional
from fastapi import HTTPException
import logging

logger = logging.getLogger(__name__)

class NoCommitsFoundError(Exception):
    """커밋이 없는 경우의 예외"""
    pass

class GitLabCollector:
    def __init__(self, repositoryUrl: str, accessToken: str):
        self.repository_url = repositoryUrl
        self.access_token = accessToken
        self.repo_name = self._extract_repo_name()
        
        # SSAFY 여부에 따라 설정된 API URL 사용
        if "lab.ssafy.com" in repositoryUrl:
            self.gitlab_api_url = settings.GITLAB_SSAFY_API_BASE
            logger.info("🎓 SSAFY GitLab 서버로 연결합니다.")
        else:
            self.gitlab_api_url = settings.GITLAB_API_BASE
            logger.info("🦊 GitLab 서버로 연결합니다.")
        
        # URL 인코딩된 프로젝트 경로
        self.encoded_repo_name = urllib.parse.quote(self.repo_name, safe='')

        self.api_url = f"{self.gitlab_api_url}/projects/{self.encoded_repo_name}"
        print(f"DEBUG: 최종 api_url = {self.api_url}")

        self.headers = {
            "Authorization": f"Bearer {accessToken}",
            "Content-Type": "application/json"
        }
        self.semaphore = asyncio.Semaphore(settings.MAX_CONCURRENT_REQUESTS)

    def _extract_repo_name(self) -> str:
        """URL에서 레포지토리 이름 추출"""
        # GitLab 전체 URL 입력 시 도메인 제거
        for host_prefix in ["https://gitlab.com/", "https://lab.ssafy.com/"]:
            if self.repository_url.startswith(host_prefix):
                return self.repository_url.replace(host_prefix, "").rstrip("/")
        
        # 이미 정제된 형태라면 그대로 사용
        if "/" in self.repository_url:
            return self.repository_url.rstrip("/")
        else:
            raise ValueError("Invalid GitLab repository format")
    
    def get_repo_name(self) -> str:
        return self.repo_name

    async def get_authenticated_user(self) -> str:
        """인증된 사용자 정보 반환"""
        url = f"{self.gitlab_api_url}/user"
        async with aiohttp.ClientSession() as session:
            async with session.get(url, headers=self.headers) as response:
                if response.status == 200:
                    user_info = await response.json()
                    email = user_info.get("email")  # GitLab은 email로 식별
                    logger.info(f"🔑 GitLab 사용자 인증 완료: {email}")
                    return email
                else:
                    raise Exception(f"GitLab 인증 실패: {response.status}")

    async def make_request(self, session, url):
        """비동기 HTTP 요청"""
        async with self.semaphore:
            try:
                async with session.get(url, headers=self.headers) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        logger.warning(f"⚠️ 요청 실패: {url}, 상태코드: {response.status}")
                        return None
            except Exception as e:
                logger.error(f"요청 중 오류 발생: {url}, {e}")
                return None

    async def get_repo_info(self, session):
        """레포지토리의 기본 정보를 가져옵니다 (언어, 라이선스, 공개여부)."""
        try:
            repo_data = await self.make_request(session, self.api_url)

            if repo_data:
                # GitLab에서는 주요 언어 정보를 별도 API로 가져와야 함
                languages_url = f"{self.api_url}/languages"
                languages_data = await self.make_request(session, languages_url)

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

    async def get_branches(self, session):
        """모든 브랜치 목록을 가져옵니다."""
        all_branches = []
        page = 1
        
        try:
            while True:
                # per_page를 100으로 늘리고 페이지네이션 추가
                branches_url = f"{self.api_url}/repository/branches?per_page=100&page={page}"
                branches_page = await self.make_request(session, branches_url)
                
                if not branches_page:
                    break
                    
                all_branches.extend(branches_page)
                page += 1
                
                # 100페이지 제한 (안전장치)
                if page > 100:
                    logger.warning(f"⚠️ 100페이지 이상의 브랜치 발견, 중단합니다.")
                    break
                    
            if all_branches:
                logger.info(f"🌿 총 {len(all_branches)}개의 브랜치를 발견했습니다.")
                print(f"🌿 총 {len(all_branches)}개의 브랜치를 발견했습니다.")
                
                # 브랜치 목록 출력
                branch_names = [branch["name"] for branch in all_branches]
                logger.info(f"📋 브랜치 목록: {', '.join(branch_names)}")
                print(f"📋 브랜치 목록: {', '.join(branch_names)}")

            return all_branches
            
        except Exception as e:
            logger.error(f"❌ 브랜치 목록 조회 실패: {e}")
            return []

    async def get_commits_from_branch(self, session, branch_name, since_date_str):
        """특정 브랜치에서 커밋 목록을 가져옵니다."""
        all_commits = []
        page = 1
        
        try:
            while True:
                commits_url = f"{self.api_url}/repository/commits?ref_name={branch_name}&since={since_date_str}&per_page=100&page={page}"
                commits_page = await self.make_request(session, commits_url)
                
                if not commits_page:
                    break
                    
                all_commits.extend(commits_page)
                page += 1
                
                # 너무 많은 페이지를 방지 (필요시 조정)
                if page > 100:
                    logger.warning(f"⚠️ 브랜치 {branch_name}에서 100페이지 이상의 커밋 발견, 중단합니다.")
                    break
        except Exception as e:
            logger.error(f"❌ 브랜치 {branch_name}에서 커밋 조회 실패: {e}")
        
        return all_commits

    async def get_commit_details(self, session, commit_sha):
        """특정 커밋의 상세 정보를 가져옵니다."""
        try:
            url = f"{self.api_url}/repository/commits/{commit_sha}"
            return await self.make_request(session, url)
        except Exception as e:
            print(f"커밋 {commit_sha[:7]} 상세 정보 조회 실패: {e}")
            return None

    async def get_commit_diff(self, session, commit_sha):
        """커밋의 diff 정보를 가져옵니다."""
        try:
            url = f"{self.api_url}/repository/commits/{commit_sha}/diff"
            return await self.make_request(session, url)
        except Exception as e:
            print(f"커밋 {commit_sha[:7]} diff 조회 실패: {e}")
            return []

    async def create_file_data_from_diff(self, diff_item, commit_sha,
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
            
            # diff에서 추가/삭제 라인 수 계산
            diff_content = diff_item.get("diff", "")
            additions = diff_content.count("\n+") if diff_content else 0
            deletions = diff_content.count("\n-") if diff_content else 0

            # 최종 데이터 구조 생성
            return {
                "commit": commit_sha,
                "commitDate": commit_date,
                "oldFile": old_file_path,
                "newFile": new_file_path,
                "diff": diff_content,
                "message": commit_message,
                "lang": repo_info.get("lang"),
                "license": repo_info.get("license"),
                "repos": self.repo_name,
                "additions": additions,
                "deletions": deletions,
                "status": status
            }
            
        except Exception as e:
            logger.error(f"❌파일 처리 중 오류 발생 ({diff_item.get('new_path', 'unknown')}@{commit_sha[:7]}): {e}")
            raise

    async def process_single_commit(self, session, commit_summary, repo_info):
        """단일 커밋을 처리합니다."""
        commit_sha = commit_summary["id"]

        try:
            # 커밋 상세 정보와 diff를 병렬로 가져오기
            commit_details_task = self.get_commit_details(session, commit_sha)
            commit_diff_task = self.get_commit_diff(session, commit_sha)
            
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
                
                # diff 확인 - diff가 없으면 DB에도 저장하지 않음
                diff_content = diff_item.get("diff", "")
                if not diff_content:
                    continue

                # GitLab에서 파일 상태 결정
                old_path = diff_item.get("old_path", "")
                new_path = diff_item.get("new_path", "")

                # GitLab API 응답과 경로 정보를 조합하여 정확한 상태 결정
                new_file_flag = diff_item.get("new_file", False)
                deleted_file_flag = diff_item.get("deleted_file", False) 
                renamed_file_flag = diff_item.get("renamed_file", False)
                
                # GitLab API 플래그 확인
                if deleted_file_flag or new_path == "/dev/null":
                    status = "removed"
                elif new_file_flag or old_path == "/dev/null":
                    status = "added"
                elif renamed_file_flag or (old_path != new_path and old_path != "/dev/null" and new_path != "/dev/null"):
                    status = "renamed"
                else:
                    status = "modified"
                
                # if status not in ["modified", "added", "renamed", "removed"]:
                #     continue

                task = self.create_file_data_from_diff(
                    diff_item, commit_sha, commit_date, commit_message, repo_info, status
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

    async def collect_commits(self, since_date_str: str) -> List[Dict[str, Any]]:
        """GitLab 커밋 수집 메인 로직"""
        gitlab_email = await self.get_authenticated_user()
        if not gitlab_email:
            raise Exception("GitLab 사용자 인증 실패")

        start_time = time.time()
        
        try:
            async with aiohttp.ClientSession() as session:
                logger.info(f"📁 '{self.repo_name}' 레포지토리 정보를 가져오는 중...")
                
                # 레포지토리 정보와 브랜치 목록을 병렬로 가져오기
                repo_info_task = self.get_repo_info(session)
                branches_task = self.get_branches(session)
                
                repo_info, branches = await asyncio.gather(repo_info_task, branches_task)

                if not branches:
                    raise Exception("브랜치 목록을 가져올 수 없습니다.")
                
                logger.info(f"총 {len(branches)}개의 브랜치에서 커밋 수집을 시작합니다...")
                print(f"총 {len(branches)}개의 브랜치에서 커밋 수집을 시작합니다...")
                
                print(f"{since_date_str} 이후의 커밋을 수집합니다.")
                
                # 모든 브랜치에서 커밋 목록을 병렬로 가져오기
                branch_tasks = [
                    self.get_commits_from_branch(session, branch["name"], since_date_str) 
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
                            # 타인의 코드를 내가 merge 했을때도 제외
                            # user_check = (commit_author_email == gitlab_email or commit_committer_email == gitlab_email)
                            user_check = (commit_author_email == gitlab_email)
                            

                            if user_check:
                                # 내가 머지할 경우 merge 커밋인지 체크 (parent가 2개 이상 + message에 merge 포함)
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
                    raise NoCommitsFoundError(f"해당 기간에 사용자 '{gitlab_email}'의 새로운 커밋이 없습니다.")

                logger.info(f"✅ 총 {len(all_commits)}개의 고유 커밋을 발견했습니다.")
                logger.info("📊 커밋 상세 정보 수집을 시작합니다...")
                
                # 커밋들을 배치로 나누어 처리 (메모리 사용량 관리)
                batch_size = 20
                all_commit_data = []
                
                for i in range(0, len(all_commits), batch_size):
                    batch = all_commits[i:i + batch_size]
                    print(f"배치 {i//batch_size + 1}/{(len(all_commits) + batch_size - 1)//batch_size} 처리 중...")
                    
                    # 배치 내의 커밋들을 병렬로 처리
                    commit_tasks = [
                        self.process_single_commit(session, commit, repo_info) 
                        for commit in batch
                    ]
                    
                    batch_results = await asyncio.gather(*commit_tasks)
                    
                    for result in batch_results:
                        all_commit_data.extend(result)

                end_time = time.time()
                elapsed_time = end_time - start_time
                
                logger.info(f"🎉 총 {len(all_commit_data)}개의 파일 변경 사항을 수집했습니다.")
                logger.info(f"⏱️ 실행 시간: {elapsed_time:.2f}초")
                
                return all_commit_data
        except Exception as e:
            logger.error(f"❌ 프로그램 실행 중 오류 발생: {e}")
            logger.error("🚨 전체 작업이 중단되었습니다.")
            raise