'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type Phaser from 'phaser';
import { claimPrize } from '@/app/actions';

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
  backgroundColor: '#111111',
});

export default function GameComponent() {
  useGameFonts();
  const config = getGameConfig('phaser-container');

  useEffect(() => {
    const handleClaim = async () => {
      const result = await claimPrize();
      // Dispatch result back to Phaser
      window.dispatchEvent(
        new CustomEvent('prize_claimed_result', { detail: result })
      );
    };

    window.addEventListener('claim_prize', handleClaim);
    return () => {
      window.removeEventListener('claim_prize', handleClaim);
    };
  }, []);

  return (
    <div
      className="w-full h-full flex items-center justify-center absolute inset-0"
      style={{
        background: '#111111',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <PhaserWrapper config={config} />
    </div>
  );
}
