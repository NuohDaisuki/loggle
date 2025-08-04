import { FcGoogle } from 'react-icons/fc';
import { EmailInput, PasswordInput } from '../atoms/Input';
import { Link } from 'react-router-dom';
import axiosInstance from '@/lib/axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUserStore } from '@/store/useUserStore';


const LoginForm = () => {
  // const [loginData, setLoginData] = useState<LoginData>({
  //   email: '',
  //   password: '',
  // });
// LoginForm.tsx



const handleGoogleLogin = async () => {
  const navigate = useNavigate();
  const { setUser } = useUserStore();

  try {
    const res = await axiosInstance.get('/api/v1/auth/social/google');

    const {
      isFirstLogin,
      email,
      provider,
      providerId,
      // accessToken은 HttpOnly 쿠키로 전달되므로 JS에서는 접근 불가
    } = res.data;

    if (isFirstLogin) {
      // 1단계: 최초 로그인 → 기본 정보만 상태에 저장 후 extra-info 페이지로 이동
      setUser({ email, provider, providerId });
      navigate('/extra-info');
    } else {
      // 2단계: 기존 사용자 → 쿠키 기반 인증 완료 → 대시보드 이동
      toast.success('로그인 성공!');
      navigate('/');
    }
  } catch (error) {
    toast.error('구글 로그인에 실패했습니다. 다시 시도해주세요.');
    console.error('Google login error:', error);
  }
};


  return (
    <div className='bg-white rounded-[0.925rem] shadow-[0_0_0.9375rem_rgba(0,0,0,0.1)] px-[1.5em] py-[1.5rem] w-[20rem] sm:w-[22rem] sm:px-[2rem] sm:py-[2rem] lg:px-[3rem] lg:py-[3rem]'>
      <form className='lg:block'>
        <div className='flex justify-center mb-[2rem]'>
          <img
            src='/textlogo.svg'
            alt='Loggle Logo'
            className='w-[40%] max-w-[17.5rem] cursor-pointer'
          />
        </div>
        <div className='space-y-[0.375rem] sm:space-y-[0.5rem] '>
          <EmailInput
            id='login-email'
            name='email'
            label='이메일'
            placeholder='ssafy@loggle.com'
            // value={loginData.email}
            // onChange={handleLoginChange}
            // error={error.email}
          />

          <PasswordInput
            id='login-password'
            name='password'
            label='비밀번호'
            // value={loginData.password}
            // onChange={handleLoginChange}
            // error={error.password}
          />
        </div>
        <div className='mt-[1.5rem]'>
          <button
            type='submit'
            className='w-full px-[0.75rem] py-[0.5rem] text-[0.875rem] font-medium text-white bg-base-black rounded-md hover:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-base-black'
            // onClick={handleLoginBtn}
          >
            로그인
          </button>
        </div>
        <div className='mt-[1rem] space-y-[0.75rem]'>
          <div className='flex items-center'>
            <div className='flex-grow h-[0.0625rem] bg-gray-200'></div>
            <span className='px-[0.75rem] text-[0.75rem] sm:text-[0.875rem] text-gray-500'>
              또는
            </span>
            <div className='flex-grow h-[0.0625rem] bg-gray-200'></div>
          </div>
          <button
            type='button'
            className='flex w-full px-[0.75rem] py-[0.6rem] sm:py-[0.5rem] text-[0.75rem] sm:text-[0.875rem] font-medium text-[#000000] bg-[#F2F2F2] rounded-md hover:bg-[#E6E6E6] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#F2F2F2] relative'
            onClick={handleGoogleLogin}
          >
            <FcGoogle size={20} />
            <span className='w-full text-center'>구글 계정으로 시작하기</span>
          </button>
        </div>
      </form>
      <div className='text-center mt-[1rem]'>
        <span className='text-gray-600'>계정이 없으신가요? </span>
        <Link to='#' className='text-primary-dark hover:underline'>
          회원가입
        </Link>
      </div>
    </div>
  );
};

export default LoginForm;
