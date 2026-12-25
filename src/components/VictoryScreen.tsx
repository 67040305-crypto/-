import React from 'react';
import {
  Award,
  Clock,
  Coins,
  KeyRound,
  Map,
  RotateCcw,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import type { SavedGameState } from '../types';
import { CHEST_IMAGE_URL, STAGES } from '../data/gameData';
import { formatTime, getRankTitle } from '../utils/storage';
import { SafeImage } from './SafeImage';

interface VictoryScreenProps {
  savedState: SavedGameState;
  onPlayAgain: () => void;
  onBackToMap: () => void;
}

const KEY_STAGES = STAGES.filter((s) => !s.isVault);

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  savedState,
  onPlayAgain,
  onBackToMap,
}) => {
  const accuracy =
    savedState.totalAnswered > 0
      ? Math.round((savedState.totalCorrect / savedState.totalAnswered) * 100)
      : 100;

  const rankTitle = getRankTitle(savedState.score, accuracy);
  const totalStars = KEY_STAGES.reduce((sum, s) => sum + savedState.stages[s.id].stars, 0);
  const maxStars = KEY_STAGES.length * 3;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10 space-y-6">
      {/* Hero Victory Showcase */}
      <section className="parchment-panel rounded-3xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 relative min-h-[260px] bg-[#2B1B10]">
            <SafeImage
              src={CHEST_IMAGE_URL}
              alt="หีบสมบัติทองคำที่เปิดออกพร้อมอัญมณี"
              className="w-full h-full object-cover"
              fallbackLabel="หีบสมบัติทองคำ"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B1B10]/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-[#FFFBF2]">
              <p className="font-display text-xs font-semibold text-[#FDE68A]">
                นักผจญภัยผู้พิชิตเกาะ
              </p>
              <h2 className="font-display font-extrabold text-2xl truncate">
                {savedState.playerName || 'นักล่าสมบัติ'}
              </h2>
            </div>
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
            <div>
              <p className="font-display text-xs sm:text-sm font-bold text-[#15803D] flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#D97706]" />
                <span>ภารกิจล่าสมบัติสำเร็จสมบูรณ์</span>
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2B1B10] mt-1 leading-tight">
                {rankTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#6B4E35] mt-1.5 leading-relaxed">
                คุณได้ไขปริศนาผ่านทั้ง 4 ด่าน รวบรวมกุญแจครบทุกดอก และเปิดหีบสมบัติในตำนานได้สำเร็จ!
              </p>
            </div>

            {/* Key Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3 text-center">
                <Trophy className="w-4 h-4 text-[#D97706] mx-auto mb-1" />
                <div className="font-display font-extrabold text-xl text-[#2B1B10] tabular-nums">
                  {savedState.score}
                </div>
                <div className="text-xs text-[#6B4E35]">คะแนนรวม</div>
              </div>
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3 text-center">
                <Clock className="w-4 h-4 text-[#0284C7] mx-auto mb-1" />
                <div className="font-display font-extrabold text-xl text-[#2B1B10] tabular-nums">
                  {formatTime(savedState.elapsedSec)}
                </div>
                <div className="text-xs text-[#6B4E35]">เวลารวม</div>
              </div>
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3 text-center">
                <Coins className="w-4 h-4 text-[#D97706] mx-auto mb-1" />
                <div className="font-display font-extrabold text-xl text-[#92400E] tabular-nums">
                  {savedState.coins}
                </div>
                <div className="text-xs text-[#6B4E35]">เหรียญคงเหลือ</div>
              </div>
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3 text-center">
                <Target className="w-4 h-4 text-[#15803D] mx-auto mb-1" />
                <div className="font-display font-extrabold text-xl text-[#15803D] tabular-nums">
                  {accuracy}%
                </div>
                <div className="text-xs text-[#6B4E35]">ความแม่นยำ</div>
              </div>
            </div>

            {/* Extra Stats Row */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#5A3820] tabular-nums">
              <span>ดาวสะสม: {totalStars}/{maxStars}</span>
              <span aria-hidden="true">·</span>
              <span>ตอบถูกต่อเนื่องสูงสุด: {savedState.maxStreak} ข้อ</span>
              <span aria-hidden="true">·</span>
              <span>ใช้คำใบ้/ตัวช่วย: {savedState.hintsUsed} ครั้ง</span>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={onPlayAgain}
                className="btn-adventure-gold flex-1 min-h-[50px] px-5 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-5 h-5" />
                <span>เล่นใหม่อีกครั้ง</span>
              </button>
              <button
                type="button"
                onClick={onBackToMap}
                className="btn-adventure-wood min-h-[50px] px-5 rounded-xl font-display font-semibold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Map className="w-5 h-5" />
                <span>กลับไปที่แผนที่</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Breakdown & Hall of Fame Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stage Breakdown */}
        <section className="lg:col-span-6 parchment-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#2B1B10]">
              สรุปผลงานแต่ละด่าน
            </h2>
          </div>

          <div className="divide-y divide-[#EADBC0]">
            {KEY_STAGES.map((stage) => {
              const prog = savedState.stages[stage.id];
              return (
                <div key={stage.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] flex items-center justify-center shrink-0">
                      <KeyRound className="w-5 h-5" style={{ color: stage.keyColor }} />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm sm:text-base text-[#2B1B10] truncate">
                        ด่าน {stage.order}: {stage.name}
                      </div>
                      <div className="text-xs text-[#6B4E35] tabular-nums">
                        {stage.keyName} · เวลา {prog.bestTimeSec !== null ? formatTime(prog.bestTimeSec) : '--:--'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center justify-end gap-0.5 mb-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= prog.stars
                              ? 'text-[#F59E0B] fill-[#F59E0B]'
                              : 'text-[#D6C3A5]'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="font-display font-bold text-sm text-[#15803D] tabular-nums">
                      {prog.bestScore} คะแนน
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Personal Best Records */}
        <section className="lg:col-span-6 parchment-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D97706]" />
            <h2 className="font-display font-bold text-lg text-[#2B1B10]">
              ทำเนียบสถิติในเครื่องนี้
            </h2>
          </div>

          {savedState.records.length === 0 ? (
            <p className="text-sm text-[#7D6145] py-6 text-center">
              สถิติของคุณจะถูกบันทึกไว้ที่นี่อัตโนมัติ
            </p>
          ) : (
            <div className="divide-y divide-[#EADBC0]">
              {savedState.records.slice(0, 6).map((rec, idx) => (
                <div key={rec.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-[#D97706] tabular-nums w-5">
                        {idx + 1}.
                      </span>
                      <span className="font-display font-bold text-sm sm:text-base text-[#2B1B10] truncate">
                        {rec.playerName}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B4E35] pl-7 tabular-nums">
                      {rec.rankTitle} · {formatTime(rec.totalTimeSec)} · แม่นยำ {rec.accuracy}%
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums font-display font-extrabold text-base text-[#15803D]">
                    {rec.totalScore}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
