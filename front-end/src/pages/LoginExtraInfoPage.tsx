import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import userService from '@/services/userService';
import { Button } from '@/components/atoms/Button';
import { IoPerson, IoCheckmarkCircle, IoArrowForward } from 'react-icons/io5';
import TermsModal from '@/components/organisms/TermsModal';
import PrivacyModal from '@/components/organisms/PrivacyModal';

const LoginExtraInfoPage = () => {
  const navigate = useNavigate();

  const [nickname, setNickname] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // const [profileImage, setProfileImage] = useState<File | null>(null); //프로필 백엔드 구현 시 주석 해제
  const [profileImage] = useState<File | null>(null);
  
  // 모달 상태 관리
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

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

    setIsSubmitting(true);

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
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-background to-base-muted-30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* 헤더 섹션 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4 shadow-lg">
            <IoCheckmarkCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-base-foreground mb-2">거의 완료되었습니다!</h1>
          <p className="text-base-muted">마지막 단계를 완료하고 로글을 시작해보세요</p>
        </div>

        {/* 메인 카드 */}
        <div className="bg-base-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* 카드 헤더 */}
          <div className="bg-primary px-6 py-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <IoPerson className="w-5 h-5" />
              추가 정보 입력
            </h2>
          </div>

          {/* 카드 바디 */}
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 닉네임 입력 필드 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-base-foreground flex items-center gap-2">
                  <IoPerson className="w-4 h-4 text-primary" />
                  닉네임 *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full px-4 py-3 border border-base-muted rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 placeholder-base-muted"
                    placeholder="사용할 닉네임을 입력해주세요"
                    required
                    disabled={isSubmitting}
                  />
                  {nickname.trim() && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <IoCheckmarkCircle className="w-5 h-5 text-green-500" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-base-muted">
                  닉네임은 나중에 언제든지 변경할 수 있습니다
                </p>
              </div>

              {/* 프로필 이미지 섹션 (향후 구현) */}
              {/* <div className="space-y-2">
                <label className="block text-sm font-medium text-base-foreground flex items-center gap-2">
                  <IoCamera className="w-4 h-4 text-primary" />
                  프로필 이미지 (선택)
                </label>
                <div className="border-2 border-dashed border-base-muted rounded-lg p-6 text-center hover:border-primary transition-colors duration-200">
                  <IoCamera className="w-8 h-8 text-base-muted mx-auto mb-2" />
                  <p className="text-sm text-base-muted">
                    프로필 백엔드 구현 시 활성화됩니다
                  </p>
                </div>
              </div> */}

              {/* 제출 버튼 */}
              <Button
                type="submit"
                size="lg"
                width="full"
                color="primary"
                disabled={isSubmitting || !nickname.trim()}
                className="flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    처리 중...
                  </>
                ) : (
                  <>
                    <IoCheckmarkCircle className="w-5 h-5" />
                    가입하고 시작하기
                    <IoArrowForward className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* 추가 정보 */}
        <div className="mt-6 text-center">
          <p className="text-sm text-base-muted">
            계정을 생성함으로써{' '}
            <button
              type="button"
              onClick={() => setIsTermsModalOpen(true)}
              className="text-primary hover:text-primary-dark underline hover:no-underline"
            >
              이용약관
            </button>{' '}
            및{' '}
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="text-primary hover:text-primary-dark underline hover:no-underline"
            >
              개인정보처리방침
            </button>
            에 동의합니다
          </p>
        </div>
      </div>

      {/* 이용약관 모달 */}
      <TermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
      />

      {/* 개인정보처리방침 모달 */}
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </div>
  );
};

export default LoginExtraInfoPage;
