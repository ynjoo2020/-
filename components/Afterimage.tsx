import React from 'react';
import type { Afterimage as AfterimageType } from '../types';

const Afterimage: React.FC<Omit<AfterimageType, 'id'>> = ({ x, y, size, color }) => {
  return (
    <div
      className="absolute pointer-events-none rounded-full"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: color.replace('0.7', '0.4'), // Make it more transparent
        boxShadow: `0 0 15px 5px ${color.replace('0.7', '0.4')}`,
        transform: 'translate(-50%, -50%)',
        animation: 'afterimage-fade 0.6s ease-out forwards',
      }}
      aria-hidden="true"
    />
  );
};

export default Afterimage;
