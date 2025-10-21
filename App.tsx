import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Bubble from './components/Bubble';
import Scoreboard from './components/Scoreboard';
import StartScreen from './components/StartScreen';
import GameOverScreen from './components/GameOverScreen';
import ParticleExplosion from './components/ParticleExplosion';
import Afterimage from './components/Afterimage';
import { GameState, BubbleKind } from './types';
import type { Bubble as BubbleType, ParticleExplosion as ParticleExplosionType, Afterimage as AfterimageType } from './types';
import { playPopSound } from './utils/audio';

const GAME_DURATION = 30; // seconds
const BUBBLE_INTERVAL = 400; // ms
const BUBBLE_COLORS = [
  'rgba(236, 72, 153, 0.7)', // pink-500
  'rgba(168, 85, 247, 0.7)', // purple-500
  'rgba(96, 165, 250, 0.7)', // blue-400
  'rgba(52, 211, 153, 0.7)', // emerald-400
  'rgba(251, 191, 36, 0.7)', // amber-400
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.Start);
  const [score, setScore] = useState<number>(0);
  const [bubbles, setBubbles] = useState<BubbleType[]>([]);
  const [particleExplosions, setParticleExplosions] = useState<ParticleExplosionType[]>([]);
  const [afterimages, setAfterimages] = useState<AfterimageType[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<number>(GAME_DURATION);
  const [combo, setCombo] = useState({ count: 0, color: '' });
  const [activeEffects, setActiveEffects] = useState({ timeSlow: false, scoreDoubler: false });
  const [isShaking, setIsShaking] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const bubbleIntervalRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const timeSlowTimeoutRef = useRef<number | null>(null);
  const scoreDoublerTimeoutRef = useRef<number | null>(null);

  const backgroundShapes = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => {
        const size = Math.random() * 150 + 50;
        return {
            id: i,
            size,
            parallaxStrength: Math.random() * 0.4 + 0.1,
            animationClass: Math.random() > 0.5 ? 'bg-shape-float' : 'bg-shape-pulse',
            initialStyle: {
                width: `${size}px`,
                height: `${size}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDuration: `${Math.random() * 20 + 15}s`,
                animationDelay: `${Math.random() * 5}s`,
                opacity: Math.random() * 0.5 + 0.2,
            }
        };
    });
  }, []);
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
        setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const createBubble = useCallback(() => {
    const size = Math.random() * 65 + 15; // 15px to 80px
    const rand = Math.random();
    let kind: BubbleKind;

    if (rand < 0.8) kind = BubbleKind.Normal;
    else if (rand < 0.88) kind = BubbleKind.Poison;
    else if (rand < 0.94) kind = BubbleKind.Bomb;
    else if (rand < 0.97) kind = BubbleKind.TimeSlow;
    else kind = BubbleKind.ScoreDoubler;
    
    const newBubble: BubbleType = {
      id: Date.now() + Math.random(),
      x: 50,
      y: 50,
      size: size,
      speed: Math.random() * 1.5 + 0.5,
      color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      angle: Math.random() * 2 * Math.PI,
      kind,
    };
    setBubbles((prevBubbles) => [...prevBubbles, newBubble]);
  }, []);

  const createVisualEffects = (bubble: BubbleType) => {
    const explosion: ParticleExplosionType = {
      id: Date.now() + Math.random(),
      x: bubble.x,
      y: bubble.y,
      size: bubble.size,
      color: bubble.kind === BubbleKind.Bomb ? 'rgba(255, 165, 0, 1)' : bubble.color,
      particleCount: bubble.kind === BubbleKind.Bomb ? 20 : 10,
    };
    setParticleExplosions(prev => [...prev, explosion]);
    setTimeout(() => {
        setParticleExplosions(prev => prev.filter(p => p.id !== explosion.id));
    }, 500);

    const afterimage: AfterimageType = {
      id: Date.now() + Math.random(),
      x: bubble.x,
      y: bubble.y,
      size: bubble.size,
      color: bubble.color,
    };
    setAfterimages(prev => [...prev, afterimage]);
    setTimeout(() => {
        setAfterimages(prev => prev.filter(a => a.id !== afterimage.id));
    }, 600);
  }

  const popBubble = useCallback((bubbleToPop: BubbleType) => {
    playPopSound(bubbleToPop.kind);
    createVisualEffects(bubbleToPop);
    
    setBubbles((prev) => prev.filter((b) => b.id !== bubbleToPop.id));
    
    const scoreMultiplier = activeEffects.scoreDoubler ? 2 : 1;

    switch (bubbleToPop.kind) {
      case BubbleKind.Poison:
        setScore((s) => Math.max(0, s - 150));
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
        setCombo({ count: 0, color: '' });
        break;

      case BubbleKind.Bomb:
        setBubbles(prevBubbles => {
            const BOMB_RADIUS = 20;
            const nearbyBubbles = prevBubbles.filter(b => {
                const distance = Math.hypot(b.x - bubbleToPop.x, b.y - bubbleToPop.y);
                return distance < BOMB_RADIUS;
            });

            nearbyBubbles.forEach(b => {
              playPopSound(b.kind);
              createVisualEffects(b);
            });
            const pointsFromExplosion = nearbyBubbles.reduce((total, b) => total + Math.floor(100 - b.size), 0);
            setScore(s => s + (pointsFromExplosion * scoreMultiplier));
            
            return prevBubbles.filter(b => !nearbyBubbles.find(nb => nb.id === b.id));
        });
        setScore(s => s + (50 * scoreMultiplier));
        setCombo({ count: 0, color: '' });
        break;

      case BubbleKind.TimeSlow:
        setActiveEffects(e => ({ ...e, timeSlow: true }));
        if (timeSlowTimeoutRef.current) clearTimeout(timeSlowTimeoutRef.current);
        timeSlowTimeoutRef.current = window.setTimeout(() => {
          setActiveEffects(e => ({ ...e, timeSlow: false }));
        }, 3000);
        break;

      case BubbleKind.ScoreDoubler:
        setActiveEffects(e => ({ ...e, scoreDoubler: true }));
        if (scoreDoublerTimeoutRef.current) clearTimeout(scoreDoublerTimeoutRef.current);
        scoreDoublerTimeoutRef.current = window.setTimeout(() => {
          setActiveEffects(e => ({ ...e, scoreDoubler: false }));
        }, 5000);
        break;

      case BubbleKind.Normal:
        const isCombo = bubbleToPop.color === combo.color && combo.count > 0;
        const newComboCount = isCombo ? combo.count + 1 : 1;
        setCombo({ count: newComboCount, color: bubbleToPop.color });
        
        const points = Math.floor(100 - bubbleToPop.size);
        const comboBonus = isCombo ? combo.count * 10 : 0;
        setScore(s => s + (points + comboBonus) * scoreMultiplier);
        break;
    }
  }, [activeEffects.scoreDoubler, combo]);

  const gameLoop = useCallback(() => {
    const speedModifier = activeEffects.timeSlow ? 0.4 : 1;
    setBubbles((prevBubbles) =>
      prevBubbles
        .map((b) => {
          const movementFactor = b.speed * 0.1 * speedModifier;
          const newX = b.x + movementFactor * Math.cos(b.angle);
          const newY = b.y + movementFactor * Math.sin(b.angle);
          return { ...b, x: newX, y: newY };
        })
        .filter((b) => b.y > -10 && b.y < 110 && b.x > -10 && b.x < 110)
    );
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [activeEffects.timeSlow]);

  const stopGame = useCallback(() => {
    setGameState(GameState.GameOver);
    if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (timeSlowTimeoutRef.current) clearTimeout(timeSlowTimeoutRef.current);
    if (scoreDoublerTimeoutRef.current) clearTimeout(scoreDoublerTimeoutRef.current);
    bubbleIntervalRef.current = null;
    timerIntervalRef.current = null;
    gameLoopRef.current = null;
  }, []);

  const startGame = useCallback(() => {
    setScore(0);
    setBubbles([]);
    setParticleExplosions([]);
    setAfterimages([]);
    setTimeRemaining(GAME_DURATION);
    setGameState(GameState.Playing);
    setCombo({ count: 0, color: '' });
    setActiveEffects({ timeSlow: false, scoreDoubler: false });
    setIsShaking(false);
    
    timerIntervalRef.current = window.setInterval(() => {
      setTimeRemaining((prevTime) => {
        if (prevTime <= 1) {
          stopGame();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop, stopGame]);

  useEffect(() => {
    if (gameState === GameState.Playing) {
        const interval = activeEffects.timeSlow ? BUBBLE_INTERVAL * 2 : BUBBLE_INTERVAL;
        if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
        bubbleIntervalRef.current = window.setInterval(createBubble, interval);
    } else if (bubbleIntervalRef.current) {
        clearInterval(bubbleIntervalRef.current);
    }
    return () => {
        if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
    }
  }, [gameState, activeEffects.timeSlow, createBubble]);

  useEffect(() => {
    return () => { // Cleanup on unmount
      if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      if (timeSlowTimeoutRef.current) clearTimeout(timeSlowTimeoutRef.current);
      if (scoreDoublerTimeoutRef.current) clearTimeout(scoreDoublerTimeoutRef.current);
    };
  }, []);

  return (
    <main className={`w-screen h-screen bg-transparent overflow-hidden relative select-none ${gameState === GameState.Playing ? 'cursor-crosshair' : ''} ${isShaking ? 'animate-shake' : ''}`}>
      <div id="background-wrap">
        {backgroundShapes.map((shape) => {
          const offsetX = (mousePosition.x / window.innerWidth - 0.5) * shape.size * shape.parallaxStrength;
          const offsetY = (mousePosition.y / window.innerHeight - 0.5) * shape.size * shape.parallaxStrength;
          const parallaxContainerStyle: React.CSSProperties = {
              ...shape.initialStyle,
              position: 'absolute',
              transform: `translate(${offsetX}px, ${offsetY}px)`,
              transition: 'transform 0.2s ease-out'
          };
          return (
              <div key={shape.id} style={parallaxContainerStyle}>
                  <div className={`bg-shape-base ${shape.animationClass}`}></div>
              </div>
          );
        })}
      </div>
      {gameState === GameState.Start && <StartScreen onStart={startGame} />}
      {gameState === GameState.GameOver && <GameOverScreen score={score} onRestart={startGame} />}
      
      {particleExplosions.map((explosion) => (
        <ParticleExplosion key={explosion.id} {...explosion} />
      ))}
      {afterimages.map((image) => (
        <Afterimage key={image.id} {...image} />
      ))}

      {gameState === GameState.Playing && (
          <>
            <Scoreboard score={score} time={timeRemaining} combo={combo.count} isTimeSlow={activeEffects.timeSlow} isScoreDoubler={activeEffects.scoreDoubler} />
            {bubbles.map((bubble) => (
                <Bubble key={bubble.id} bubble={bubble} onPop={popBubble} />
            ))}
          </>
      )}
    </main>
  );
};

export default App;