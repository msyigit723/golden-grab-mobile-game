'use client';

import { useEffect, useRef } from 'react';
import type { Game } from 'phaser';

interface PhaserWrapperProps {
  config: Phaser.Types.Core.GameConfig;
}

export default function PhaserWrapper({ config }: PhaserWrapperProps) {
  const gameRef = useRef<Game | null>(null);

  useEffect(() => {
    let game: Game | null = null;
    
    import('phaser').then(({ Game }) => {
      if (!gameRef.current) {
        gameRef.current = new Game(config);
        game = gameRef.current;
      }
    });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [config]);

  return <div id={config.parent as string} className="w-full h-full" />;
}
