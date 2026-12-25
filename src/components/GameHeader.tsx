import React from 'react';
import { Clock, Coins, Compass, KeyRound, Map, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { ScreenView } from '../types';
import { REQUIRED_KEYS_FOR_VAULT } from '../data/gameData';
import { formatTime } from '../utils/storage';

interface GameHeaderProps {
  screen: ScreenView;
  playerName: string;
  coins: number;
  keysCollected: number;
  score: number;
  elapsedSec: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onGoHome: () => void;
  onGoMap: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  screen,
  playerName,
  coins,
  keysCollected,
  score,
  elapsedSec,
  soundEnabled,
  onToggleSound,
  onGoHome,
  onGoMap,
}) => {
  const showHud = screen !== 'START';

  return (
    <header className="sticky top-0 z-40 h-14 sm:h-16 bg-[#3E2716]/95 backdrop-blur-md border-b border-[#8C5B32]/60 text-[#FFFBF2] shadow-md">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand / Home trigger */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 shrink-0 min-h-[44px] px-1 rounded-lg hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
          aria-label="กลับหน้าแรก"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FBBF24] to-[#D97706] flex items-center justify-center text-[#2B1B10] shadow-sm shrink-0">
            <Compass className="w-5 h-5" />
          </span>
          <span className="font-display font-bold text-sm sm:text-lg tracking-tight whitespace-nowrap">
            <span className="hidden sm:inline">เกมล่าสมบัติ: </span>เกาะปริศนา
          </span>
        </button>

        {/* Live Game Stats (clean unboxed metrics with separators) */}
        {showHud && (
          <div
            className="flex items-center gap-2.5 sm:gap-5 text-xs sm:text-sm font-medium overflow-x-auto no-scrollbar py-1"
            aria-label="สถานะการผจญภัย"
          >
            {playerName && (
              <span className="hidden lg:inline text-[#FDE68A] font-display font-semibold truncate max-w-[120px] whitespace-nowrap">
                {playerName}
              </span>
            )}
            <span className="flex items-center gap-1 text-[#FDE68A] tabular-nums whitespace-nowrap shrink-0" title="เหรียญทอง">
              <Coins className="w-4 h-4 text-[#FBBF24] shrink-0" />
              <span className="font-display font-bold">{coins}</span>
            </span>
            <span className="flex items-center gap-1 text-[#86EFAC] tabular-nums whitespace-nowrap shrink-0" title="กุญแจที่สะสมได้">
              <KeyRound className="w-4 h-4 text-[#4ADE80] shrink-0" />
              <span className="font-display font-bold">
                {keysCollected}/{REQUIRED_KEYS_FOR_VAULT}
              </span>
            </span>
            <span className="hidden sm:flex items-center gap-1 text-[#FFFBF2] tabular-nums whitespace-nowrap shrink-0" title="คะแนนรวม">
              <Trophy className="w-4 h-4 text-[#FBBF24] shrink-0" />
              <span className="font-display font-bold">{score}</span>
            </span>
            <span className="flex items-center gap-1 text-[#BAE6FD] tabular-nums whitespace-nowrap shrink-0" title="เวลาที่ใช้">
              <Clock className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span className="font-display font-semibold">{formatTime(elapsedSec)}</span>
            </span>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {(screen === 'QUIZ' || screen === 'VAULT' || screen === 'VICTORY') && (
            <button
              type="button"
              onClick={onGoMap}
              className="min-h-[40px] px-2.5 sm:px-3.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#FFFBF2] text-xs sm:text-sm font-display font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              <Map className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">แผนที่</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            className="min-h-[44px] min-w-[44px] rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            aria-label={soundEnabled ? 'ปิดเสียงประกอบ' : 'เปิดเสียงประกอบ'}
            title={soundEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#FDE68A]" />
            ) : (
              <VolumeX className="w-5 h-5 text-white/60" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
