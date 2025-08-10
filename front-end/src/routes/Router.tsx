import { BrowserRouter, Route, Routes } from 'react-router-dom';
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
// import useUserStore from '@/store/useUserStore';
// import type { ReactNode } from 'react';

// //로그인 필요한 페이지인데 사용자 정보 없다면 로그인 페이지로 이동 : 로그인 설정 후 주석 풀어주기
// const ProtectedRoute = ({ children }: { children: ReactNode }) => {
//   const user = useUserStore((state) => state.userInfo);
//   if (!user) return <Navigate to='/login' />;
//   return children;
// };

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/landing' element={<Landing />} />
        <Route path='/login' element={<Login />} />
        <Route path='/extra-info' element={<ExtraInfoPage />} />
        <Route path='/google-redirect' element={<GoogleRedirect />} />

        {/* 로그인 설정 후 없앨 부분!!! 인증 없이 접근 가능 페이지 */}
        <Route path='/' element={<Home />} />
        
        {/* 사용자 관련 */}
        <Route path='/my-page' element={<Mypage />} />
        
        {/* 개발일지 관련 */}
        <Route path='/devlogs' element={<DevlogList />} />
        <Route path='/devlogs/create' element={<DevlogCreate />} />
        <Route path='/devlogs/:devlogId' element={<DevlogDetail />} />
        <Route path='/devlogs/:devlogId/modify' element={<DevlogModify />} />
        
        {/* 프로젝트 관련 */}
        <Route path='/projects' element={<Projects />} />
        <Route path='/projects/create' element={<ProjectCreate />} />
        <Route path='/projects/:id' element={<ProjectDetail />} />
        <Route path='/projects/:id/modify' element={<ModifyProject />} />
        
        {/* 로그인이 필요한 페이지 -> 로그인 설정 후 주석 풀어주기 */}
        {/* <Route path='/' element={<ProtectedRoute children={<Home />} />} />
        <Route
          path='/my-page'
          element={<ProtectedRoute children={<Mypage />} />}
        />
        <Route
          path='/generate-project'
          element={<ProtectedRoute children={<GenerateProject />} />}
        /> */}

        {/* 기타 */}
        <Route path='/error' element={<Error />} />
        <Route path='*' element={<Error />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
