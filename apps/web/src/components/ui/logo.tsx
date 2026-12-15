import React from 'react';

interface LogoProps {
  className?: string;
  height?: number;
  /** 'light' = white (default, for dark backgrounds), 'dark' = dark text */
  variant?: 'light' | 'dark';
}

export function OpenHireLogo({ className = '', height = 36, variant = 'light' }: LogoProps) {
  // brightness(0) collapses all colors to black, invert(1) flips to white.
  // For 'dark' variant we skip the inversion so it shows dark on light bg.
  const style: React.CSSProperties = {
    height,
    width: 'auto',
    filter: variant === 'dark' ? 'brightness(0)' : 'brightness(0) invert(1)',
  };

  return (
    <img
      src="/logo.svg"
      alt="OpenHire"
      className={className}
      style={style}
      draggable={false}
    />
  );
}
