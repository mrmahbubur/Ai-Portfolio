import React from 'react';

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'header' | 'footer' | 'nav';
}

export const Container: React.FC<ContainerProps> = ({
  children,
  className = '',
  as: Component = 'div',
}) => {
  return (
    <Component
      className={`w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 min-w-0 ${className}`}
    >
      {children}
    </Component>
  );
};
