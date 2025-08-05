// pages/ExtraInfoPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/useUserStore';
import axiosInstance from '@/lib/axios';
import { toast } from 'react-toastify';
import PageLoadingSpinner from '@/components/atoms/PageLoadingSpinner';

const ExtraInfoPage = () => {
  const navigate = useNavigate();
  const { user, clearUser } = useUserStore();
  console.log('추가정보 받기 전 user:', user);

  const [nickname, setNickname] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);

  const [waited, setWaited] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user && waited) {
      toast.error('로그인 정보가 확인되지 않아 로그인 페이지로 이동합니다.');
      navigate('/login');
    }
  }, [user, waited, navigate]);

  if (!user && !waited) return <PageLoadingSpinner />;
  if (!user && waited) return null; // 위 useEffect에서 리디렉트 처리됨

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setProfileImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    if (!nickname.trim()) {
      toast.error('닉네임을 입력해주세요.');
      return;
    }

    const formData = new FormData();
    formData.append('email', user.email);
    formData.append('provider', user.provider);
    formData.append('providerId', user.providerId);
    formData.append('nickname', nickname);
    if (profileImage) {
      formData.append('profileImage', profileImage);
    }

    try {
      await axiosInstance.post('/auth/social/complete', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('회원가입 완료! 로그인되었습니다.');
      navigate('/');

      setTimeout(() => {
        clearUser();
      }, 100); // navigate 이후 다음 tick에서 실행
    } catch (err) {
      toast.error('회원가입에 실패했습니다. 다시 시도해주세요.');
      console.error(err);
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

        <div>
          <label className='block mb-1 text-sm font-medium'>
            프로필 이미지 (선택)
          </label>
          <input
            type='file'
            accept='image/*'
            onChange={handleFileChange}
            className='w-full text-sm'
          />
        </div>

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

export default ExtraInfoPage;
