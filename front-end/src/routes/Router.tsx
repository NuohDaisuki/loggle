import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Error from '../pages/Error';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Mypage from '@/pages/Mypage';
import Home from '@/pages/Home';
import { GenerateProject } from '@/pages/GenerateProject';
import CreateDevLog from '@/pages/CreateLog';
import ExtraInfoPage from '@/pages/ExtraInfoPage';
import GoogleRedirect from '@/pages/GoogleRedirect';
import CreateLog from '@/pages/CreateLog';
import ModifyLog from '@/pages/ModifyLog';
import DetailLog from '@/pages/DetailLog';
import ProjectHome from '@/pages/ProjectHome';
import Projects from '@/pages/Projects';
import CreateRetro from '@/pages/CreateRetro';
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
        <Route path='/my-page' element={<Mypage />} />
        <Route path='/generate-project' element={<GenerateProject />} />
        <Route path='/createDevLog' element={<CreateDevLog />} />
        <Route path='/createLog' element={<CreateLog />} />
        <Route path='/modifyLog/:devlogId' element={<ModifyLog />} />
        <Route path='/detailLog/:devlogId' element={<DetailLog />} />
        <Route path='/devlog-projects' element={<Projects />} />
        <Route path='/devlog-projects/:id' element={<ProjectHome />} />
        <Route path='/createRetro' element={<CreateRetro />} />

        {/* 로그인이 필요한 페이지 -> 로그인 설정 후 주석 풀어주기 */}
        {/* <Route path='/' element={<ProtectedRoute children={<Home />} />} />
        <Route
          path='/my-page'
          element={<ProtectedRoute children={<Mypage />} />}
        />
        <Route
          path='/generate-project'
          element={<ProtectedRoute children={<GenerateProject />} />}
        />
        <Route
          path='/createDevLog'
          element={<ProtectedRoute children={<CreateDevLog />} />}
        /> */}

        {/* 기타 */}
        <Route path='/error' element={<Error />} />
        <Route path='*' element={<Error />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
