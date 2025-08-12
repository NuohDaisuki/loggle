import { FcGoogle } from 'react-icons/fc';
// import { EmailInput, PasswordInput } from '../atoms/Input';
// import { Link } from 'react-router-dom';
// import { useId } from 'react';

interface LoginFormProps {
  embedded?: boolean;
}

const LoginForm = ({ embedded = false }: LoginFormProps) => {
  const handleGoogleLogin = async () => {
    window.location.href = import.meta.env.VITE_GOOGLE_LOGIN_URL;
  };
  // const id = useId();

  const content = (
    <form className='lg:block w-full'>
      <div className='flex justify-center mb-[2rem]'>
        <img
          src='/textlogo.svg'
          alt='Loggle Logo'
          className='w-[40%] max-w-[17.5rem] cursor-pointer'
        />
      </div>
      <div className='mt-[1rem] space-y-[0.75rem]'>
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
  );

  if (embedded) {
    return <div className='w-full'>{content}</div>;
  }

  return (
    <div className='bg-white rounded-[0.925rem] shadow-[0_0_0.9375rem_rgba(0,0,0,0.1)] px-[1.5em] py-[1.5rem] w-[20rem] sm:w-[22rem] sm:px-[2rem] sm:py-[2rem] lg:px-[3rem] lg:py-[3rem]'>
      {content}
    </div>
  );
};

export default LoginForm;
