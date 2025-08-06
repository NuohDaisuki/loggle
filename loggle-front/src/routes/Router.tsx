import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Error from '../pages/Error';
// import { GoogleRedirect } from '../pages/GoogleRedirect';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Mypage from '@/pages/Mypage';
import Home from '@/pages/Home';
import { GenerateProject } from '@/pages/GenerateProject';
import CreateDevLog from '@/pages/CreateLog';
import ExtraInfoPage from '@/pages/ExtraInfoPage';
import GoogleRedirect from '@/pages/GoogleRedirect';
import Projects from '@/pages/Projects';
import ProjectHome from '@/pages/ProjectHome';
// import type { ReactNode } from 'react';

// //로그인 설정 후 주석 풀어주기

// interface ProtectedRouteProps {
//   element: ReactNode;
// }

// const ProtectedRoute = ({ element }: ProtectedRouteProps) => {
//   const token = sessionStorage.getItem('user-auth-storage');
//   return token ? element : <Navigate to='/login' replace />;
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
        <Route path='/my-page' element={<Mypage />} />
        <Route path='/generate-project' element={<GenerateProject />} />

        {/* 로그인이 필요한 페이지 -> 로그인 설정 후 주석 풀어주기 */}
        {/* <Route path='/' element={<ProtectedRoute element={<Home />} />} />
      <Route
        path='/my-page'
        element={<ProtectedRoute element={<Mypage />} />}
      /> 
      <Route path='/generate-project' 
      element={<ProtectedRoute element={<GenerateProject />} />} />*/}
        <Route path='/CreateDevLog' element={<CreateDevLog />} />
        <Route path='/projects' element={<Projects />} />

        {/* ✅ 프로젝트 상세 페이지 동적 라우트 */}
        <Route path='/projects/:id' element={<ProjectHome />} />

        {/* 기타 */}
        <Route path='/error' element={<Error />} />
        <Route path='*' element={<Error />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
