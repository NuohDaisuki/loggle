import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useNavigate,
  // Outlet,
} from 'react-router-dom';
import Error from '../pages/Error';
import Landing from '@/pages/Landing';
// import Login from '@/pages/Login';
import Mypage from '@/pages/Mypage';
import Home from '@/pages/Home';
import ProjectCreate from '@/pages/ProjectCreate';
import ExtraInfoPage from '@/pages/LoginExtraInfoPage';
import GoogleRedirect from '@/pages/LoginGoogleRedirect';
import DevlogCreate from '@/pages/DevlogCreate';
import DevlogModify from '@/pages/DevlogModify';
import DevlogDetail from '@/pages/DevlogDetail';
import ProjectDetail from '@/pages/ProjectDetail';
import Projects from '@/pages/ProjectList';
import ModifyProject from '@/pages/ProjectModify';
import DevlogList from '@/pages/DevlogList';
import useUserStore from '@/store/useUserStore';
import type { ReactNode } from 'react';
import userService from '@/services/userService';
import { useEffect, useState } from 'react';
import Guide from '@/pages/Guide';
import TokenGuide from '@/pages/TokenGuide';
import Setting from '@/pages/Setting';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import RetroProjects from '@/pages/RetroProjects';
import RetroProjectHome from '@/pages/RetroProjectHome';
import RetroProjectCreate from '@/pages/CreateRetroProject';
import RetroProjectEdit from '@/pages/RetroProjectEdit';
// import RetroFolderEdit from '@/pages/RetroFolderEdit';
import RetroList from '@/pages/RetroList';
import RetroDetails from '@/pages/RetroDetails';
import RetroEdit from '@/pages/RetroEdit';
// import RetroFolderList from '@/pages/RetroFolderList';
// import RetroTeamFolderCreate from '@/pages/RetroTeamFolderCreate';
// import TeamCreateRetro from '@/pages/TeamCreateRetro';
import PersonalCreateRetro from '@/pages/PersonalCreateRetro';
// import RetroTeamMembers from '@/pages/RetroTeamMembers';

//로그인 필요한 페이지인데 사용자 정보 없다면 로그인 페이지로 이동 : 로그인 설정 후 주석 풀어주기
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const userInfo = useUserStore((state) => state.userInfo);
  const setUserInfo = useUserStore((state) => state.setUserInfo);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true); // 로딩 상태 추가

  // 사용자 정보 조회 : zustand에 없다면 사용자 정보 조회 api 호출
  useEffect(() => {
    if (!userInfo) {
      userService
        .getUser()
        .then((response) => {
          if (response && response.data) {
            setUserInfo(response.data);
          } else {
            console.error(
              '사용자 정보 응답 구조가 올바르지 않습니다:',
              response
            );
            navigate('/landing'); // 비정상 응답 시에도 리디렉션
          }
        })
        .catch((err) => {
          console.error('사용자 정보 조회 실패:', err);
          // 로그인이 필요한 경우 로그인 페이지로 이동
          navigate('/landing');
        })
        .finally(() => {
          setIsLoading(false); // API 호출 완료 후 로딩 종료
        });
    } else {
      setIsLoading(false); // 이미 유저 정보가 있으면 로딩 종료
    }
  }, [userInfo, setUserInfo, navigate]);

  if (isLoading) {
    return null; // 로딩 중일 때 로딩 화면 표시
  }

  if (!userInfo) {
    return null; // 리디렉션이 처리되는 동안 아무것도 렌더링하지 않음
  }

  return children;
};

// 레이아웃(필요하면 공통 헤더/가드 등 넣을 자리)
function RetroProjectsLayout() {
  return <Outlet />;
}

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/landing' element={<Landing />} />
        {/* <Route path='/login' element={<Login />} /> */}
        <Route path='/extra-info' element={<ExtraInfoPage />} />
        <Route path='/google-redirect' element={<GoogleRedirect />} />
        <Route path='/' element={<ProtectedRoute children={<Home />} />} />
        {/* 사용자 관련 */}
        <Route
          path='/my-page'
          element={<ProtectedRoute children={<Mypage />} />}
        />
        {/* 개발일지 관련 */}
        <Route
          path='/devlogs'
          element={<ProtectedRoute children={<DevlogList />} />}
        />
        <Route
          path='/devlogs/create'
          element={<ProtectedRoute children={<DevlogCreate />} />}
        />
        <Route
          path='/devlogs/:devlogId'
          element={<ProtectedRoute children={<DevlogDetail />} />}
        />
        <Route
          path='/devlogs/:devlogId/modify'
          element={<ProtectedRoute children={<DevlogModify />} />}
        />
        {/* 프로젝트 관련 */}
        <Route
          path='/projects'
          element={<ProtectedRoute children={<Projects />} />}
        />
        <Route
          path='/projects/create'
          element={<ProtectedRoute children={<ProjectCreate />} />}
        />
        <Route
          path='/projects/:id'
          element={<ProtectedRoute children={<ProjectDetail />} />}
        />
        <Route
          path='/projects/:id/modify'
          element={<ProtectedRoute children={<ModifyProject />} />}
        />

        {/* 회고 프로젝트 목록 및 관리 : 중첩 라우트로 정리*/}
        <Route path='/retro-projects' element={<ProtectedRoute children={<RetroProjectsLayout />} />}>
          <Route index element={<ProtectedRoute children={<RetroProjects />} />} />
          <Route path='create' element={<ProtectedRoute children={<RetroProjectCreate />} />} />
          <Route path=':projectId/edit' element={<ProtectedRoute children={<RetroProjectEdit />} />} />

          {/* 팀 회고 관련 - 개발 중 */}
          {/* <Route path=':projectId/folders' element={<ProtectedRoute children={<RetroFolderList />} />} /> */}
          {/* <Route path=':projectId/folders/create' element={<ProtectedRoute children={<RetroTeamFolderCreate />} />} /> */}
          {/* <Route path=':projectId/folders/:folderId/edit' element={<ProtectedRoute children={<RetroFolderEdit />} />} /> */}
          
          {/* <Route path=':projectId/folders/:folderId/retros' element={<ProtectedRoute children={<RetroList />} />} /> */}
          {/* <Route path=':projectId/folders/:folderId/retros/create' element={<ProtectedRoute children={<TeamCreateRetro />} />} /> */}
          {/* <Route path=':projectId/folders/:folderId/retros/:retroId' element={<ProtectedRoute children={<RetroDetails />} />} /> */}
          {/* <Route path=':projectId/folders/:folderId/retros/:retroId/edit' element={<ProtectedRoute children={<RetroEdit />} />} /> */}

          {/* 팀원 관리 - 개발 중 */}
          {/* <Route path=':projectId/members' element={<ProtectedRoute children={<RetroTeamMembers />} />} /> */}

          {/* 개인 회고 관련 */}
          <Route path=':projectId/retros' element={<ProtectedRoute children={<RetroList />} />} />
          <Route path=':projectId/retros/create' element={<ProtectedRoute children={<PersonalCreateRetro />} />} />
          <Route path=':projectId/retros/:retroId' element={<ProtectedRoute children={<RetroDetails />} />} />
          <Route path=':projectId/retros/:retroId/edit' element={<ProtectedRoute children={<RetroEdit />} />} />

          {/* 가장 일반적인 경로를 맨 마지막에 */}
          <Route path=':projectId' element={<ProtectedRoute children={<RetroProjectHome />} />} />
        </Route>
        
        {/* 로딩 테스트 페이지 */}
        {/* <Route
          path='/loading-test'
          element={<LoadingScreen type='initial' />}
        /> */}
        
        {/* 기타 */}
        <Route path='/guide' element={<ProtectedRoute children={<Guide />} />} />
        <Route path='/token-guide' element={<ProtectedRoute children={<TokenGuide />} />} />
        <Route path='/setting' element={<ProtectedRoute children={<Setting />} />} />
        
        <Route path='/error' element={<ProtectedRoute children={<Error />} />} />
        <Route path='*' element={<Error />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
