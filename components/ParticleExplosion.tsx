import React, { useMemo } from 'react';
import type { ParticleExplosion as ParticleExplosionType } from '../types';

const ParticleExplosion: React.FC<Omit<ParticleExplosionType, 'id'>> = ({ x, y, size, color, particleCount }) => {
  const particles = useMemo(() => {
    return Array.from({ length: particleCount }).map((_, i) => {
      const angle = (i / particleCount) * 2 * Math.PI;
      const distance = (Math.random() * 0.5 + 0.5) * size * 1.5;
      const particleSize = Math.random() * 4 + 2;
      const duration = Math.random() * 0.2 + 0.3;

      return {
        style: {
          '--tx': `${Math.cos(angle) * distance}px`,
          '--ty': `${Math.sin(angle) * distance}px`,
          width: `${particleSize}px`,
          height: `${particleSize}px`,
          backgroundColor: color,
          animation: `particle-effect ${duration}s ease-out forwards`,
        } as React.CSSProperties,
      };
    });
  }, [particleCount, size, color]);

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: `${x}%`,
        top: `${y}%`,
      }}
      aria-hidden="true"
    >
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={p.style}
        />
      ))}
    </div>
  );
};

export default ParticleExplosion;
