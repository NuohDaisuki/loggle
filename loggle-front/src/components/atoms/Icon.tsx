import React from 'react';
//import styles from '../../styles/Icon.module.css';
import type { iconVariant } from './Icon.variants';
import type { IconType } from 'react-icons';
import { IoHomeOutline } from "react-icons/io5"; //<IoHomeSharp />
import { FaBook } from "react-icons/fa"; //<FaBook />
import { CgProfile } from "react-icons/cg"; //<CgProfile />
import { IoMdHelpCircleOutline } from "react-icons/io"; //<IoMdHelpCircleOutline />
import { FaRegImage } from "react-icons/fa6"; //<FaRegImage />
import { FaRegCalendarAlt } from "react-icons/fa"; //<FaRegCalendarAlt />

const iconMap: Record<iconVariant, IconType> = {
    i_home: IoHomeOutline,
    i_book: FaBook,
    i_mypage: CgProfile,
    i_help: IoMdHelpCircleOutline,
    i_galary: FaRegImage,
    i_calendar: FaRegCalendarAlt,
};

interface IconProps{
    type: iconVariant;
    size?: number;
    className?: string;
    style?: React.CSSProperties;
}

const Icon: React.FC<IconProps> = ({
    type,
    size=24,
    className = '',
    style
}) => {
    const IconComponent = iconMap[type];
    if(!IconComponent) return null;
    return(
        <IconComponent
        size={size}
        className={className}
        style={style}
        aria-label={type}
        />
    );
};

export default Icon;