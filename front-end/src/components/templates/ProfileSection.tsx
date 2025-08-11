import { useRef } from 'react';
// import { Button } from '@/components/atoms/Button';
import DefaultProfileImg from '@/assets/defaultProfile.png';

interface ProfileSectionProps {
  profileUrl: string | null | undefined;
  onChangeProfile: (file: File) => void;
  onResetProfile: () => void;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({
  profileUrl,
  onChangeProfile,
  // onResetProfile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col items-center space-y-4">
      <img
        src={profileUrl ?? DefaultProfileImg}
        alt="프로필"
        className="w-60 h-60 rounded-full object-cover border border-gray-200 shadow-sm"
      />

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => {
          if (e.target.files?.[0]) onChangeProfile(e.target.files[0]);
        }}
      />

      {/* {profileUrl ? (
        <div className="flex gap-2">
          <Button
            size="sm"
            width="fit"
            color="primary"
            onClick={() => fileInputRef.current?.click()}
          >
            프로필 변경
          </Button>
          <Button
            size="sm"
            width="fit"
            color="muted"
            onClick={onResetProfile}
          >
            기본 프로필로 변경
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          width="fit"
          color="primary"
          onClick={() => fileInputRef.current?.click()}
        >
          프로필 추가
        </Button>
      )} */}
    </div>
  );
};

export default ProfileSection;
