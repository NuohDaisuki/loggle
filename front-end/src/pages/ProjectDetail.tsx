// import { useState } from 'react';
// import Sidebar from '@/components/organisms/WSidebar';
// import MSidebar from '@/components/organisms/MSidebar';
// import { SEO } from '../components/SEO';
// import { IoMdMenu } from 'react-icons/io';
// import { exampleProjects } from '@/data/projectData';
// import { useParams } from 'react-router-dom';
// import { IoArrowBack } from 'react-icons/io5';
// import { useNavigate } from 'react-router-dom';
// import { Button } from '@/components/atoms/Button';

// const ProjectDetail = () => {
//   const { id } = useParams<{ id: string }>(); // URL 파라미터 받기
//   const project = exampleProjects.find(
//     (p) => p.devlog_project_id.toString() === id
//   );

//   if (!project) {
//     return <div className='p-6 text-center'>프로젝트를 찾을 수 없습니다.</div>;
//   }

//   //사이드바
//   const navigate = useNavigate();
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);

//   const handleCancel = () => {
//     navigate('/projects');
//   };

//   return (
//     <>
//       <SEO
//         title='개발일지 프로젝트 상세 | Loggle'
//         description='프로젝트의 개발일지를 관리하세요.'
//       />
//       <div className='w-full min-h-screen flex flex-row bg-base-muted-30'>
//         {/* 데스크톱 Sidebar */}
//         <div className='hidden lg:block w-[14.875rem] shrink-0'>
//           <Sidebar />
//         </div>
//         {/* 모바일 Sidebar */}
//         <MSidebar
//           isOpen={isSidebarOpen}
//           onClose={() => setIsSidebarOpen(false)}
//         />
//         {/* 메인 컨텐츠 영역 */}
//         <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
//           {/* 모바일 메뉴 버튼 */}
//           <button
//             onClick={() => setIsSidebarOpen(true)}
//             className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
//           >
//             <IoMdMenu className='w-6 h-6 text-base-muted' />
//           </button>

//           {/* 헤더 */}
//           <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
//             <div className='flex items-center justify-between'>
//               <div className='flex items-center gap-4'>
//                 <button
//                   onClick={handleCancel}
//                   className='p-2 hover:bg-base-muted-30 rounded-lg transition-colors'
//                 >
//                   <IoArrowBack className='w-5 h-5 text-base-muted' />
//                 </button>
//                 <div>
//                   <h1 className='text-2xl font-bold text-base-foreground'>
//                     {project.name}
//                   </h1>
//                   <p className='text-base-muted mt-1'>
//                     {project.description || '프로젝트 상세 내용이 없습니다.'}
//                   </p>
//                 </div>
//               </div>
//               <div className='flex items-center gap-3'>
//                 <Button size='md' color='muted' onClick={handleCancel}>
//                   취소
//                 </Button>
//                 <Button size='md' color='primary'>
//                   작성 완료
//                 </Button>
//               </div>
//             </div>
//           </div>

//           {/* 메인 콘텐츠 */}
//           <div className='bg-base-white rounded-xl p-6 shadow-sm'>
//             <div className='space-y-6'></div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default ProjectDetail;
