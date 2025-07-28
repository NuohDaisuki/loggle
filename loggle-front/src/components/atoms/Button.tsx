import React from 'react';
import styles from '../../styles/Button.module.css';
import type { buttonVariant } from './Button.variants';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  variant?: buttonVariant;//|'b_cancel'|'b_register'|'b_edit'|'b_next'|'b_delete'|'b_use default'|'b_change'|'b_back'|'b_login'|'b_close'|'b_browse'|'b_calendar number'|'b_calendar arrow'|'b_generate markdown'|'b_project folder'|'b_write log'|'b_delete account';
  size?:'small'; //|'medium'|'large';
  icon?:React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  variant = 'b_confirm',
  size = 'small',
  icon,
}) => {
  const variantClass = variant && styles[variant] ? styles[variant] : '';
  const sizeClass = size && styles[size] ? styles[size] : '';


  return(

  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
     className={`${styles.button} ${className} ${variantClass} ${sizeClass}`.trim()
    }
  >
    {icon && <span className={styles.iconWrapper}>{icon}</span>}
    {children}
  </button>
  );
};

export default Button;
