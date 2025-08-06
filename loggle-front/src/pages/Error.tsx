import ErrorImage from '@/assets/errorCat.png';
import BadCat from '@/components/atoms/ErrorCatAnimation';

const Error = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      {/* 에러 이미지
      <img
        src={ErrorImage}
        alt="에러 이미지"
        className="w-64 h-64 object-contain mb-6"
      /> */}
      <BadCat />

      {/* 메시지 */}
      <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
        아직 안만들었어요오...😭
      </h1>
    </div>
  );
};

export default Error;
