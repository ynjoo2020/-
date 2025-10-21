import React from 'react';
import { Bubble as BubbleType, BubbleKind } from '../types';

interface BubbleProps {
  bubble: BubbleType;
  onPop: (bubble: BubbleType) => void;
}

const Bubble: React.FC<BubbleProps> = ({ bubble, onPop }) => {
  const { id, x, y, size, color, kind } = bubble;

  const getBubbleStyles = () => {
    let specificStyles: React.CSSProperties = {};
    switch (kind) {
      case BubbleKind.Poison:
        specificStyles = {
          background: 'radial-gradient(circle at 30% 30%, #a7b5c9, rgba(100, 116, 139, 0.8))',
          borderColor: 'rgba(71, 85, 105, 1)',
          borderWidth: '3px',
        };
        break;
      case BubbleKind.Bomb:
        specificStyles = {
          background: 'radial-gradient(circle at 30% 30%, #9ca3af, rgba(30, 41, 59, 0.9))',
          animation: 'pulse 1.5s infinite ease-in-out',
        };
        break;
      case BubbleKind.TimeSlow:
        specificStyles = { background: 'radial-gradient(circle at 30% 30%, #7dd3fc, rgba(14, 165, 233, 0.8))' };
        break;
      case BubbleKind.ScoreDoubler:
        specificStyles = {
          background: 'radial-gradient(circle at 30% 30%, #fef08a, rgba(234, 179, 8, 0.8))',
          borderColor: 'rgba(253, 224, 71, 1)',
        };
        break;
      default:
        specificStyles = { background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), ${color})` };
        break;
    }
    return specificStyles;
  };

  const renderBubbleContent = () => {
    const iconStyle: React.CSSProperties = {
        fontSize: `${size * 0.5}px`,
        textShadow: '0 0 5px black',
    };
    switch (kind) {
      case BubbleKind.Poison:
        return <span style={iconStyle} role="img" aria-label="poison">☠️</span>;
      case BubbleKind.Bomb:
        return <span style={iconStyle} role="img" aria-label="bomb">💣</span>;
      case BubbleKind.TimeSlow:
        return <span style={iconStyle} role="img" aria-label="time slow">⏳</span>;
      case BubbleKind.ScoreDoubler:
        return <span style={{...iconStyle, fontSize: `${size * 0.4}px`, color: 'white', fontWeight: 'bold' }}>2x</span>;
      default:
        return null;
    }
  }

  return (
    <div
      className="absolute rounded-full border-2 border-white/60 cursor-pointer transition-transform duration-100 ease-in-out hover:scale-110 flex justify-center items-center animate-wobble"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}px`,
        height: `${size}px`,
        boxShadow: 'inset 0 0 10px rgba(255, 255, 255, 0.7)',
        transform: 'translate(-50%, -50%)',
        ...getBubbleStyles(),
      }}
      onClick={(e) => {
        e.stopPropagation();
        onPop(bubble);
      }}
    >
        {renderBubbleContent()}
    </div>
  );
};

export default Bubble;