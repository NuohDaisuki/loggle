import ConfirmModal from '@/components/organisms/ConfirmModal';

interface ProfileConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  previewUrl: string | null;
}

const ProfileConfirmModal: React.FC<ProfileConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  previewUrl,
}) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="프로필 변경"
      message="이 이미지로 프로필을 변경할까요?"
      confirmText="확인"
      cancelText="취소"
      confirmColor="primary"
    >
      {previewUrl && (
        <img
          src={previewUrl}
          alt="Profile Preview"
          className="w-28 h-28 rounded-full object-cover ring-4 ring-gray-200 shadow-lg hover:scale-105 transition-transform duration-200"
        />
      )}
    </ConfirmModal>
  );
};

export default ProfileConfirmModal;
