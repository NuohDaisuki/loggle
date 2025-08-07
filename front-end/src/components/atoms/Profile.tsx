import useUserStore from '@/store/useUserStore';
import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import userService from '@/services/userService';

const Profile = () => {
  const location = useLocation();
  const isMypage = location.pathname === '/my-page';

  const { userInfo, setUserInfo } = useUserStore();

  //사용자 정보가 zustand에 없다면 사용자 조회 api 호출
  useEffect(() => {
    if (!userInfo) {
      userService
        .getUser()
        .then((data) => {
          setUserInfo(data);
        })
        .catch((err) => {
          // console.error('사용자 정보 조회 실패:', err);
          // 여기선 이미 userService에서 로그인 리다이렉트 처리함
        });
    }
  }, [userInfo]);

  return (
    <div className='px-[1.3rem] pb-10'>
      <div className='flex flex-col'>
        {/* 마이페이지 텍스트와 아이콘 */}
        <Link
          to='/my-page'
          className={`
						flex items-center gap-x-4 px-4 mb-4 rounded-lg py-2
						${isMypage ? 'bg-gray-100 text-gray-700' : 'text-gray-700 hover:bg-gray-100'}
					`}
        >
          {userInfo?.profile ? (
            <img
              src={userInfo.profile}
              alt='프로필 이미지'
              className='w-[2rem] h-[2rem] min-w-[2rem] text-gray-500 rounded-full object-cover'
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <Icon
              name='user'
              className={`w-[1.125rem] h-[1.125rem] min-w-[1.125rem] rounded-full
								${isMypage ? 'text-primary-dark' : 'text-gray-500'}
							`}
            />
          )}
          {/* <span className='text-sm font-semibold'>{userInfo?.nickname}</span>
          <span className='text-sm font-semibold'>{userInfo?.email}</span> */}
          <div>
            <span className='block text-sm font-semibold'>
              {userInfo?.nickname}
            </span>
            <span className='hidden lg:block text-xs font-semibold'>
              {userInfo?.email}
            </span>
          </div>
        </Link>

        {/* 가운데 정렬된 선 */}
        <div className='mx-2 mb-4'>
          <div className='border-t border-gray-200 w-full'></div>
        </div>

        {/* 로글 소셜 미디어 */}
        <div className='flex flex-col gap-y-1 px-4'>
          {/* <span className='text-xs font-bold text-gray-500'>
            Contact Loggle
          </span> */}
          <span className='flex justify-start px-4 mt-1 gap-x-6'>
            <a
              href='https://www.instagram.com/eunwo.o_c/#'
              target='_blank'
              rel='noopener noreferrer'
            >
              <Icon
                name='insta'
                className='w-6 h-6 text-gray-300 hover:text-pink-400 transition'
              />
            </a>
            <a
              href='https://www.youtube.com/@offclCHAEUNWOO'
              target='_blank'
              rel='noopener noreferrer'
            >
              <Icon
                name='youtube'
                className='w-6 h-6 text-gray-300 hover:text-red-500 transition'
              />
            </a>
            <a
              href='https://x.com/chaeunwoo_offcl'
              target='_blank'
              rel='noopener noreferrer'
            >
              <Icon
                name='twitter'
                className='w-6 h-6 text-gray-300 hover:text-gray-900 transition'
              />
            </a>
          </span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(Profile);
