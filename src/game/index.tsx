'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type Phaser from 'phaser';
import { claimPrize } from '@/app/actions';

import GameUI from './GameUI';

const PhaserWrapper = dynamic(() => import('./PhaserWrapper'), { ssr: false });

// ── Dynamically load premium Google Fonts (game-module scoped) ──
function useGameFonts() {
  useEffect(() => {
    // Only inject if not already present
    const FONT_LINK_ID = 'golden-game-fonts';
    if (document.getElementById(FONT_LINK_ID)) return;

    const link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;500&display=swap';
    document.head.appendChild(link);

    return () => {
      const el = document.getElementById(FONT_LINK_ID);
      if (el) el.remove();
    };
  }, []);
}

export const getGameConfig = (parent: string): Phaser.Types.Core.GameConfig => ({
  type: 0,
  parent,
  width: '100%',
  height: '100%',
  // @ts-expect-error - Phaser typings might not export resolution directly on GameConfig in this version
  resolution: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
  scale: {
    mode: 5, // RESIZE
    autoCenter: 1, // CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0, x: 0 },
      debug: false,
    },
  },
  scene: [],
  backgroundColor: '#111111',
});

export default function GameComponent() {
  useGameFonts();
  
  // Use state to ensure config is only created on client side
  const [config, setConfig] = useState<Phaser.Types.Core.GameConfig | null>(null);

  useEffect(() => {
    // eslint-disable-next-line
    setConfig(getGameConfig('phaser-container'));
  }, []);

  useEffect(() => {
    const handleClaim = async () => {
      const result = await claimPrize();
      // Dispatch result back to Phaser
      window.dispatchEvent(
        new CustomEvent('prize_claimed_result', { detail: result })
      );
    };

    window.addEventListener('claim_prize', handleClaim);
    
    // Premium Letterbox / Responsive Resize handling for iOS Safari & Instagram In-App Browser
    const handleResize = () => {
      // Dispatch a standard resize event to trigger Phaser's ScaleManager
      window.dispatchEvent(new Event('resize'));
    };
    
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }
    
    return () => {
      window.removeEventListener('claim_prize', handleClaim);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
    };
  }, []);

  if (!config) return null;

  return (
    <div
      className="w-full h-full flex items-center justify-center absolute inset-0 overflow-hidden"
      style={{
        background: '#111111',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <PhaserWrapper config={config} />
        <GameUI />
      </div>
    </div>
  );
}
