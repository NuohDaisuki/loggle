// LoginSuccess.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axiosInstance from '@/lib/axios';
import { useUserStore } from '@/store/useUserStore';

const LoginSuccess = () => {
  const navigate = useNavigate();
  const { setUser } = useUserStore();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get('/auth/me');
        setUser(res.data.user); // 전역 상태 저장
        navigate('/dashboard'); // or role에 따라 분기
      } catch (err) {
        toast.error('로그인 실패');
        navigate('/login');
      }
    };

    fetchUser();
  }, [navigate, setUser]);

  return <div>로그인 처리 중입니다...</div>; // 로딩 UI 필요시 여기에 Spinner
};

export default LoginSuccess;
