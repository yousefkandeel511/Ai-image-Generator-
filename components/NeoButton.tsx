import React from 'react';

interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
  fullWidth?: boolean;
}

const NeoButton: React.FC<NeoButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "font-mono font-bold py-3 px-6 border-4 border-black transition-all transform active:translate-x-1 active:translate-y-1 active:shadow-none shadow-hard focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2";
  
  const variants = {
    primary: "bg-acid-lime hover:bg-lime-300 text-black",
    secondary: "bg-white hover:bg-gray-100 text-black",
    accent: "bg-acid-pink hover:bg-pink-400 text-white",
    danger: "bg-red-500 hover:bg-red-400 text-white",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      {...props}
    >
      {children}
    </button>
  );
};

export default NeoButton;
