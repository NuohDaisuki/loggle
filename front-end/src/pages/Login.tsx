import LandingTemplate from '@/components/templates/LandingTemplate';
import LoginForm from '@/components/organisms/LoginForm';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { AxiosError } from 'axios';
import { SEO } from '@/components/SEO';
import useUserStore from '@/store/useUserStore';
const Login = () => {
  const navigate = useNavigate();
  const { userInfo } = useUserStore();

<<<<<<< Updated upstream
  useEffect(() => {
    try {
      if (userInfo) {
        toast.error('잘못된 접근입니다.');
        navigate('/');
      }
    } catch (error) {
      // console.error('로그인 페이지 접근 실패:', error);
      if (error instanceof Error) {
        if (error.message === '서버 연결 실패') {
          toast.error('잠시 후 다시 시도해주세요.');
          return;
        }
        if (error.message === 'UNAUTHORIZED') {
          navigate('/login');
          return;
        }
      }
      if ((error as AxiosError)?.response?.status === 400) {
        toast.error('잘못된 접근입니다.');
        return;
      }
      // 그 외의 모든 에러는 에러 페이지로 이동
      navigate('/error');
    }
  }, [navigate]);
=======
//   useEffect(() => {
//     try {
//       if (userInfo) {
//         toast.error('잘못된 접근입니다.');
//         navigate('/');
//       }
//     } catch (error) {
//       // console.error('로그인 페이지 접근 실패:', error);
//       if (error instanceof Error) {
//         if (error.message === '서버 연결 실패') {
//           toast.error('잠시 후 다시 시도해주세요.');
//           return;
//         }
//         if (error.message === 'UNAUTHORIZED') {
//           navigate('/landing');
//           return;
//         }
//       }
//       if ((error as AxiosError)?.response?.status === 400) {
//         toast.error('잘못된 접근입니다.');
//         return;
//       }
//       // 그 외의 모든 에러는 에러 페이지로 이동
//       navigate('/error');
//     }
//   }, [navigate]);
>>>>>>> Stashed changes

  return (
    <>
      <SEO title='로그인 | Loggle' description='로글의 로그인 페이지입니다.' />
      <LandingTemplate showIntroText={false}>
        <LoginForm />
      </LandingTemplate>
    </>
  );
};

export default Login;
