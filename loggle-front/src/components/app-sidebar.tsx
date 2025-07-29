import {
  FaFileLines,
  FaLightbulb,
  FaUser,
  FaCircleQuestion,
  FaGear,
  FaChevronUp,
  FaArrowRightFromBracket,
  FaCat,
} from 'react-icons/fa6';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarTrigger,
  SidebarHeader,
} from '@/components/ui/sidebar';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

// Menu items.
const items = [
  {
    title: '개발일지',
    url: '#',
    icon: FaFileLines,
  },
  {
    title: '회고',
    url: '#',
    icon: FaLightbulb,
  },
  {
    title: 'Help',
    url: '#',
    icon: FaCircleQuestion,
  },
  {
    title: 'Settings',
    url: '#',
    icon: FaGear,
  },
];

export function AppSidebar() {
  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader >
        <SidebarMenu>
          <SidebarMenuItem className='flex items-center justify-between'>
            <SidebarMenuButton size='lg' asChild>
              <a
                href='/'
                className='flex items-center group-data-[collapsible=icon]:hidden pl-5'
              >
                <img src='/favicon.svg' alt='Logo' className='w-5'/>
                <span className='ml-1'>로글</span>
              </a>
            </SidebarMenuButton>
            <SidebarTrigger size='lg' />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className='mt-30'>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title} className='mt-3'>
                  <SidebarMenuButton size='default' asChild>
                    <a href={item.url} className='pl-5'>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        {/* <SidebarMenu>
          <SidebarMenuItem> */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild={undefined}>
            <SidebarMenuButton size='default'>
              <FaCat /> Username
              <FaChevronUp className='ml-auto' />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side='top'
            className='w-[--radix-popper-anchor-width]'
          >
            <DropdownMenuItem>
              <FaUser />
              <span>마이페이지</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FaArrowRightFromBracket />
              <span>로그아웃</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* </SidebarMenuItem>
        </SidebarMenu> */}
      </SidebarFooter>
    </Sidebar>
  );
}
