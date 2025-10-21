export enum BubbleKind {
  Normal,
  Bomb,
  TimeSlow,
  ScoreDoubler,
  Poison,
}

export interface Bubble {
  id: number;
  x: number; // percentage from left
  y: number; // percentage from top
  size: number; // in pixels
  speed: number;
  color: string;
  angle: number; // in radians
  kind: BubbleKind;
}

export interface ParticleExplosion {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  particleCount: number;
}

export interface Afterimage {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}


export enum GameState {
  Start,
  Playing,
  GameOver,
}