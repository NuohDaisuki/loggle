import { useNavigate } from 'react-router-dom';
import type { ProjectItem } from '@/types/project';

interface ProjectTableProps {
  projects: ProjectItem[];
}

const ProjectTable = ({ projects }: ProjectTableProps) => {
  if (projects.length === 0) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-gray-500'>프로젝트가 없습니다.</div>
      </div>
    );
  }
  const navigate = useNavigate();

  return (
    <div className='overflow-x-auto'>
      <table className='min-w-full border border-gray-200 rounded-lg overflow-hidden'>
        <thead className='bg-gray-50 border-b border-gray-200'>
          <tr>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700'>
              번호
            </th>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700'>
              프로젝트 이름
            </th>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700 hidden sm:table-cell'>
              생성일
            </th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project, index) => (
            <tr
              key={`${project.devlogProjectId}-${index}`}
              onClick={() => navigate(`/projects/${project.devlogProjectId}`)} // ✅ 이동
              className='border-b hover:bg-gray-50 transition-colors duration-150 cursor-pointer'
            >
              <td className='px-4 py-3 text-sm text-gray-600'>{index + 1}</td>
              <td className='px-4 py-3 text-sm font-medium text-gray-800'>
                {project.title}
              </td>
              <td className='px-4 py-3 text-sm text-gray-500 hidden sm:table-cell'>
                {new Date(project.createdAt ?? Date.now()).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProjectTable;
