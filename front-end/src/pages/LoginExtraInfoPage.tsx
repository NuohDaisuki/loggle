import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import userService from '@/services/userService';

const LoginExtraInfoPage = () => {
  const navigate = useNavigate();

  const [nickname, setNickname] = useState('');
  // const [profileImage, setProfileImage] = useState<File | null>(null); //프로필 백엔드 구현 시 주석 해제
  const [profileImage] = useState<File | null>(null);

  //프로필 백엔드 구현 시 주석 해제
  // const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   if (e.target.files && e.target.files.length > 0) {
  //     setProfileImage(e.target.files[0]);
  //   }
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nickname.trim()) {
      toast.error('닉네임을 입력해주세요.');
      return;
    }

    const formData = new FormData();
    formData.append('nickname', nickname);
    if (profileImage) {
      formData.append('profileImage', profileImage);
    }

    // const requestBody = {
    //   nickname,
    //   profile: null,
    // };
    try {
      await userService.updateUser({
        nickname: nickname,
        // profile: profileImage
      });
      toast.success('회원가입 완료! 로그인되었습니다.');
      navigate('/'); // 홈으로 이동
    } catch (err) {
      // 에러 타입에 따른 구체적인 메시지
      if (err instanceof Error) {
        if (err.message === '서버 연결 실패') {
          toast.error('서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.');
        } else {
          toast.error(`회원가입 실패: ${err.message}`);
        }
      } else {
        toast.error('회원가입에 실패했습니다. 다시 시도해주세요.');
      }
    }
  };

  return (
    <div className='max-w-md mx-auto p-6 bg-white shadow-md rounded-md mt-10'>
      <h2 className='text-xl font-semibold mb-4'>추가 정보 입력</h2>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label className='block mb-1 text-sm font-medium'>닉네임 *</label>
          <input
            type='text'
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className='w-full px-3 py-2 border rounded-md'
            required
          />
        </div>

        {/* 프로필 백엔드 구현 시 주석 해제 */}
        {/* <div>
          <label className='block mb-1 text-sm font-medium'>
            프로필 이미지 (선택)
          </label>
          <input
            type='file'
            accept='image/*'
            onChange={handleFileChange}
            className='w-full text-sm'
          />
        </div> */}

        <button
          type='submit'
          className='w-full bg-black text-white py-2 rounded-md hover:bg-gray-900'
        >
          가입하고 시작하기
        </button>
      </form>
    </div>
  );
};

export default LoginExtraInfoPage;
