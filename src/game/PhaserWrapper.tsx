'use client';

import { useEffect, useRef } from 'react';
import type Phaser from 'phaser';

interface PhaserWrapperProps {
  config: Phaser.Types.Core.GameConfig;
}

export default function PhaserWrapper({ config }: PhaserWrapperProps) {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      import('phaser'),
      import('./scenes/GameScene'),
    ]).then(([{ Game }, { default: GameScene }]) => {
      if (cancelled) return;

      if (!gameRef.current) {
        gameRef.current = new Game({
          ...config,
          scene: [GameScene],
        });
      }
    });

    return () => {
      cancelled = true;

      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [config]);

  return <div id={config.parent as string} className="w-full h-full" />;
}
