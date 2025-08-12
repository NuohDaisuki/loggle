import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import Error from '../pages/Error';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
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
import { useEffect } from 'react';
import PersonalCreateRetro from '@/pages/PersonalCreateRetro';
import TeamCreateRetro from '@/pages/TeamCreateRetro';
import RetroTeamFolderCreate from '@/pages/RetroTeamFolderCreate';
import RetroFolderList from '@/pages/RetroFolderList';

//로그인 필요한 페이지인데 사용자 정보 없다면 로그인 페이지로 이동 : 로그인 설정 후 주석 풀어주기
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const userInfo = useUserStore((state) => state.userInfo);
  const setUserInfo = useUserStore((state) => state.setUserInfo);
  const navigate = useNavigate();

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
          }
        })
        .catch((err) => {
          console.error('사용자 정보 조회 실패:', err);
          // 로그인이 필요한 경우 로그인 페이지로 이동
          navigate('/login');
        });
    }
  }, [userInfo, setUserInfo, navigate]);

  return children;
};

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/landing' element={<Landing />} />
        <Route path='/login' element={<Login />} />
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
        {/* 로그인 설정 후 없앨 부분!!! 인증 없이 접근 가능 페이지 */}
        <Route path='/personalretro' element={<PersonalCreateRetro />} />
        <Route path='/teamretro' element={<TeamCreateRetro />} />
        <Route
          path='/retro'
          element={<div>회고 프로젝트 목록 페이지</div>}
        />{' '}
        {/* <RetroProjects/> */}
        <Route
          path='/projects/:projectId/retro-folders'
          element={<ProtectedRoute children={<RetroFolderList />} />}
        />
        <Route
          path='/projects/:projectId/retro-folders/create'
          element={<ProtectedRoute children={<RetroTeamFolderCreate />} />}
        />
        {/* 기타 */}
        <Route path='/error' element={<Error />} />
        <Route path='*' element={<Error />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
