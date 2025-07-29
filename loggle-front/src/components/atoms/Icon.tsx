// Icon.tsx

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

import CustomLoggleIcon from './CustomLoggleIcon';

const iconComponents = {
  loggle: CustomLoggleIcon,
  file: FaFileLines,
  bulb: FaLightbulb,
  user: FaUser,
  hospital: FaCircleQuestion,
  setting: FaGear,
  up: FaChevronUp,
  logout: FaArrowRightFromBracket,
  cat: FaCat,
};

export type IconName = keyof typeof iconComponents;

interface IconProps {
  name: IconName;
  className?: string;
  size?: number;
  onClick?: () => void;
}

export const Icon = ({
  name,
  className = '',
  size = 24,
  onClick,
}: IconProps) => {
  const IconComponent = iconComponents[name];

  if (!IconComponent) {
    return null;
  }

  return <IconComponent className={className} size={size} onClick={onClick} />;
};
