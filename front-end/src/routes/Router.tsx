import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import Error from '../pages/Error';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Mypage from '@/pages/Mypage';
import Home from '@/pages/Home';
import { GenerateProject } from '@/pages/GenerateProject';
import ExtraInfoPage from '@/pages/ExtraInfoPage';
import GoogleRedirect from '@/pages/GoogleRedirect';
import CreateLog from '@/pages/CreateLog';
import ModifyLog from '@/pages/ModifyLog';
import DetailLog from '@/pages/DetailLog';
import ProjectHome from '@/pages/ProjectHome';
import Projects from '@/pages/Projects';
import CreateRetro from '@/pages/CreateRetro';
import ModifyProject from '@/pages/ModifyProject';
import Guide from '@/pages/Guide';
import Setting from '@/pages/Setting';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import RetroProjects from '@/pages/RetroProjects';
import RetroProjectHome from '@/pages/RetroProjectHome';
import RetroProjectCreate from '@/pages/CreateRetroProject';
// import useUserStore from '@/store/useUserStore';
// import type { ReactNode } from 'react';

// //로그인 필요한 페이지인데 사용자 정보 없다면 로그인 페이지로 이동 : 로그인 설정 후 주석 풀어주기
// const ProtectedRoute = ({ children }: { children: ReactNode }) => {
//   const user = useUserStore((state) => state.userInfo);
//   if (!user) return <Navigate to='/login' />;
//   return children;
// };

// 레이아웃(필요하면 공통 헤더/가드 등 넣을 자리)
function RetroProjectsLayout() {
  return <Outlet />;
}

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
        <Route path='/create-devlog' element={<CreateLog />} />
        <Route path='/modify-devlog/:devlogId' element={<ModifyLog />} />
        <Route path='/detail-devlog/:devlogId' element={<DetailLog />} />
        <Route path='/devlog-projects' element={<Projects />} />
        <Route path='/devlog-projects/:id' element={<ProjectHome />} />
        <Route path='/modify-project/:projectId' element={<ModifyProject />} />
        <Route path='/retro-projects' element={<RetroProjects />} />
        <Route path='/createRetro' element={<CreateRetro />} />
        <Route path='/guide' element={<Guide />} />
        <Route path='/setting' element={<Setting />} />
        {/* 로딩 테스트 페이지 */}
        <Route
          path='/loading-test'
          element={<LoadingScreen type='initial' />}
        />
        {/*Retro Projects: 중첩 라우트로 정리*/}
        <Route path='/retro-projects' element={<RetroProjectsLayout />}>
          {/* /retro-projects */}
          <Route index element={<RetroProjects />} />
          {/* /retro-projects/create */}
          <Route path='create' element={<RetroProjectCreate />} />
          {/* /retro-projects/:id */}
          <Route path=':id' element={<RetroProjectHome />} />
        </Route>
        {/* <-- 반드시 닫아주세요! */}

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
