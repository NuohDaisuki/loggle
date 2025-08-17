// Icon.tsx

import {
  FaFileLines,
  FaLightbulb,
  FaUser,
  FaCircleQuestion,
  FaGear,
  FaChevronUp,
  FaChevronDown,
  FaArrowRightFromBracket,
  FaCat,
  FaX,
  FaStar,
  FaRegStar,
  FaInstagram,
  FaYoutube,
  FaSquareXTwitter,
  FaCalendarDays,
  FaKey,
} from 'react-icons/fa6';

import CustomLoggleIcon from './CustomLoggleIcon';

const iconComponents = {
  loggle: CustomLoggleIcon,
  key: FaKey,
  file: FaFileLines,
  bulb: FaLightbulb,
  user: FaUser,
  help: FaCircleQuestion,
  setting: FaGear,
  up: FaChevronUp,
  down: FaChevronDown,
  logout: FaArrowRightFromBracket,
  close: FaX,
  cat: FaCat,
  star: FaRegStar,
  starFilled: FaStar,
  insta: FaInstagram,
  youtube: FaYoutube,
  twitter: FaSquareXTwitter,
  calendar: FaCalendarDays,
};

export { iconComponents };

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
