'use client';

import dynamic from 'next/dynamic';
import type Phaser from 'phaser';

const PhaserWrapper = dynamic(() => import('./PhaserWrapper'), { ssr: false });

export const getGameConfig = (parent: string): Phaser.Types.Core.GameConfig => ({
  type: 0,
  parent,
  width: 960,
  height: 540,
  scale: {
    mode: 2,
    autoCenter: 1,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0, x: 0 },
      debug: false,
    },
  },
  scene: [],
  backgroundColor: '#18181b',
});

export default function GameComponent() {
  const config = getGameConfig('phaser-container');

  return (
    <div className="w-full h-full flex items-center justify-center bg-zinc-950 absolute inset-0">
      <PhaserWrapper config={config} />
    </div>
  );
}
