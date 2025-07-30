import { Folder } from '../atoms/Folder';

const ProjectFolders = () => {
  const folderItems = Array.from({ length: 5 });
  return (
    <div className='flex justify-center'>
      {folderItems.map((_, idx) => (
        <Folder color='secondary' size='xl' className='m-2'>
          <div className='flex flex-col w-full h-full'>
            <span className='text-sm font-semibold mb-auto truncate max-w-[7rem]'>
              이름이 길면 사라져요아싸라비아
            </span>
            {/* 나머지 콘텐츠가 아래로 */}
            <div className='flex-1 flex items-center justify-center'>
              {/* 예: 썸네일, 버튼, 설명 등 */}
              <img src='cats/cat1.png' width={40}></img>
            </div>
          </div>
        </Folder>
      ))}
    </div>
  );
};

export default ProjectFolders;
