import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Gem,
  KeyRound,
  Lock,
  MapPin,
  Play,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import type { SavedGameState, StageConfig, StageId } from '../types';
import { MAP_IMAGE_URL, REQUIRED_KEYS_FOR_VAULT, STAGES } from '../data/gameData';
import { formatTime } from '../utils/storage';
import { SafeImage } from './SafeImage';

interface MapScreenProps {
  savedState: SavedGameState;
  keysCollected: number;
  onSelectStagePlay: (stageId: StageId) => void;
  onOpenVictorySummary: () => void;
  onRestartAll: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  savedState,
  keysCollected,
  onSelectStagePlay,
  onOpenVictorySummary,
  onRestartAll,
}) => {
  // Default select the latest unlocked uncompleted stage (or vault if all 4 keys gathered)
  const defaultStageId: StageId = useMemo(() => {
    if (keysCollected >= REQUIRED_KEYS_FOR_VAULT) return 'vault';
    const next = STAGES.find(
      (s) => !s.isVault && savedState.stages[s.id].unlocked && !savedState.stages[s.id].completed
    );
    return next ? next.id : 'jungle';
  }, [keysCollected, savedState.stages]);

  const [selectedId, setSelectedId] = useState<StageId>(defaultStageId);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedStage: StageConfig =
    STAGES.find((s) => s.id === selectedId) || STAGES[0];
  const selectedProgress = savedState.stages[selectedStage.id];

  const isVaultReady = keysCollected >= REQUIRED_KEYS_FOR_VAULT;
  const canPlaySelected = selectedStage.isVault ? isVaultReady : selectedProgress.unlocked;

  // Build SVG path polyline points connecting stages 1 -> 2 -> 3 -> 4 -> 5
  const pathSegments = STAGES.slice(0, -1).map((stage, idx) => {
    const next = STAGES[idx + 1];
    const lit = savedState.stages[stage.id].completed || (next.isVault && isVaultReady);
    return {
      key: `${stage.id}-${next.id}`,
      x1: stage.mapX,
      y1: stage.mapY,
      x2: next.mapX,
      y2: next.mapY,
      lit,
    };
  });

  const nonVaultStages = STAGES.filter((s) => !s.isVault);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Top Intro & Key Rack Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2B1B10] leading-tight">
            แผนที่เกาะปริศนา
          </h1>
          <p className="text-sm sm:text-base text-[#6B4E35] mt-0.5">
            {isVaultReady && !savedState.chestUnlocked
              ? 'ยอดเยี่ยม! คุณเก็บกุญแจครบ 4 ดอกแล้ว กดที่หีบสมบัติบนยอดเขาเพื่อปลดล็อก!'
              : savedState.chestUnlocked
              ? `ยินดีด้วย ${savedState.playerName}! คุณค้นพบมหาสมบัติแล้ว สามารถเล่นซ้ำเพื่อทำสถิติใหม่ได้`
              : `เลือกด่านบนแผนที่เพื่อไขปริศนา เก็บกุญแจให้ครบ ${REQUIRED_KEYS_FOR_VAULT} ดอก`}
          </p>
        </div>

        {/* Visual Key Collection Tray */}
        <div
          className="parchment-panel rounded-xl px-3.5 py-2.5 flex items-center gap-3 self-start md:self-auto"
          aria-label="กุญแจที่สะสมได้"
        >
          <span className="font-display font-bold text-xs sm:text-sm text-[#5A3820] whitespace-nowrap">
            กุญแจของคุณ
          </span>
          <div className="flex items-center gap-2">
            {nonVaultStages.map((s) => {
              const has = savedState.stages[s.id].hasKey;
              return (
                <div
                  key={s.id}
                  title={has ? `${s.keyName} (ได้รับแล้ว)` : `${s.keyName} (ยังไม่ได้รับ)`}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-transform ${
                    has
                      ? 'bg-[#FEF3C7] border-[#F59E0B] shadow-sm scale-100'
                      : 'bg-[#EFE6D6] border-[#D6C3A5] opacity-60'
                  }`}
                >
                  <KeyRound
                    className="w-5 h-5"
                    style={{ color: has ? s.keyColor : '#9A846B' }}
                  />
                </div>
              );
            })}
          </div>
          <span className="font-display font-extrabold text-sm text-[#15803D] tabular-nums whitespace-nowrap">
            {keysCollected}/{REQUIRED_KEYS_FOR_VAULT}
          </span>
        </div>
      </div>

      {/* Main Split: Interactive Map (Left/Top) + Mission Panel (Right/Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Map Canvas */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border-[3px] border-[#6E4526] shadow-xl bg-[#0B4F6C] select-none">
            <SafeImage
              src={MAP_IMAGE_URL}
              alt="แผนที่โต้ตอบของเกาะปริศนาแสดง 5 ตำแหน่งด่าน"
              className="w-full h-full object-cover"
              fallbackLabel="แผนที่เกาะปริศนา"
            />

            {/* Soft edge vignette for pin clarity */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E140B]/35 via-transparent to-[#1E140B]/15 pointer-events-none" />

            {/* Animated Adventure Trail Overlay */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {pathSegments.map((seg) => (
                <g key={seg.key}>
                  {/* Dark stroke outline for contrast */}
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke="rgba(43,27,16,0.55)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  {/* Dashed path */}
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke={seg.lit ? '#FBBF24' : '#FFFBF2'}
                    strokeWidth="0.75"
                    strokeDasharray="2.2 2"
                    strokeLinecap="round"
                    className={seg.lit ? 'animate-dash-flow' : ''}
                  />
                </g>
              ))}
            </svg>

            {/* Interactive Landmark Pins */}
            {STAGES.map((stage) => {
              const prog = savedState.stages[stage.id];
              const isSelected = selectedId === stage.id;
              const unlocked = stage.isVault ? isVaultReady : prog.unlocked;
              const completed = stage.isVault ? savedState.chestUnlocked : prog.completed;

              const pinBg = completed
                ? 'bg-[#16A34A] text-white border-[#DCFCE7]'
                : stage.isVault && unlocked
                ? 'bg-[#F59E0B] text-[#2B1B10] border-[#FFFBEB] animate-float-slow'
                : unlocked
                ? 'bg-[#0284C7] text-white border-[#E0F2FE]'
                : 'bg-[#5A4634] text-[#E5D5C0] border-[#A68E74]';

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  style={{ left: `${stage.mapX}%`, top: `${stage.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FBBF24] rounded-full ${
                    isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                  }`}
                  aria-label={`ด่านที่ ${stage.order}: ${stage.name} (${
                    completed ? 'ผ่านแล้ว' : unlocked ? 'พร้อมเล่น' : 'ยังล็อกอยู่'
                  })`}
                >
                  <span
                    className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full border-[3px] shadow-lg flex items-center justify-center transition-all ${pinBg} ${
                      isSelected ? 'ring-4 ring-[#FBBF24]' : ''
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
                    ) : stage.isVault ? (
                      <Gem className="w-5 h-5 sm:w-6 sm:h-6" />
                    ) : unlocked ? (
                      <span className="font-display font-extrabold text-base sm:text-lg tabular-nums">
                        {stage.order}
                      </span>
                    ) : (
                      <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </span>

                  {/* Crisp compact map label */}
                  <span
                    className={`mt-1 px-2 py-0.5 rounded-md font-display font-bold text-[10px] sm:text-xs whitespace-nowrap shadow-md border ${
                      isSelected
                        ? 'bg-[#2B1B10] text-[#FDE68A] border-[#FBBF24]'
                        : 'bg-[#FFFBF2]/95 text-[#2B1B10] border-[#D9C39E]'
                    }`}
                  >
                    {stage.isVault ? 'หีบสมบัติ' : stage.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Stage Quick Selector Pills (especially handy on small mobile screens) */}
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {STAGES.map((stage) => {
              const prog = savedState.stages[stage.id];
              const unlocked = stage.isVault ? isVaultReady : prog.unlocked;
              const completed = stage.isVault ? savedState.chestUnlocked : prog.completed;
              const active = selectedId === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  className={`min-h-[44px] px-1.5 py-1.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                    active
                      ? 'bg-[#3E2716] text-[#FFFBF2] border-[#D97706] shadow-sm'
                      : completed
                      ? 'bg-[#ECFDF5] text-[#14532D] border-[#86EFAC] hover:bg-[#DCFCE7]'
                      : unlocked
                      ? 'bg-[#FFFBF2] text-[#2B1B10] border-[#D9C39E] hover:bg-[#F5E8D0]'
                      : 'bg-[#ECE3D4] text-[#7D6A56] border-[#D3C4AE]'
                  }`}
                >
                  <span className="font-display font-bold text-[11px] sm:text-xs leading-tight whitespace-nowrap truncate max-w-full">
                    {stage.isVault ? 'หีบ' : `ด่าน ${stage.order}`}
                  </span>
                  <span className="text-[10px] opacity-85 whitespace-nowrap">
                    {completed ? 'ผ่านแล้ว' : unlocked ? 'พร้อม' : 'ล็อก'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Stage Details Panel */}
        <aside className="lg:col-span-4 parchment-panel rounded-2xl overflow-hidden flex flex-col">
          {/* Stage Artwork Preview */}
          <div className="relative h-44 sm:h-48 lg:h-52 w-full overflow-hidden shrink-0">
            <SafeImage
              src={selectedStage.image}
              alt={selectedStage.name}
              className={`w-full h-full object-cover ${
                !canPlaySelected ? 'grayscale-[40%] brightness-75' : ''
              }`}
              fallbackLabel={selectedStage.name}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B1B10]/85 via-[#2B1B10]/30 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 text-[#FFFBF2]">
              <p className="font-display text-xs font-semibold text-[#FDE68A]">
                {selectedStage.isVault
                  ? 'บทสรุปการผจญภัย'
                  : `ด่านที่ ${selectedStage.order} · ความยาก: ${selectedStage.difficultyLabel}`}
              </p>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-snug">
                {selectedStage.name}
              </h2>
            </div>
          </div>

          {/* Stage Details Body */}
          <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4">
            <p className="text-sm sm:text-base text-[#4B3423] leading-relaxed">
              {selectedStage.lore}
            </p>

            {/* Rewards & Stats (clean rows, no pill clutter) */}
            <div className="border-y border-[#E5D4B7] py-3 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B4E35] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  ภารกิจในด่าน
                </span>
                <span className="font-display font-semibold text-[#2B1B10] tabular-nums">
                  {selectedStage.isVault
                    ? 'ไขรหัส & เสียบ 4 กุญแจ'
                    : `ตอบคำถาม ${selectedStage.questionCount} ข้อ`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B4E35] flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#D97706]" />
                  รางวัลเมื่อผ่าน
                </span>
                <span className="font-display font-semibold text-[#92400E] tabular-nums">
                  +{selectedStage.coinReward} เหรียญ · {selectedStage.keyName}
                </span>
              </div>
              {selectedProgress.completed && !selectedStage.isVault && (
                <div className="flex items-center justify-between">
                  <span className="text-[#6B4E35] flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-[#15803D]" />
                    สถิติดีที่สุดของคุณ
                  </span>
                  <span className="font-display font-semibold text-[#15803D] tabular-nums flex items-center gap-1.5">
                    <span>{selectedProgress.bestScore} คะแนน</span>
                    {selectedProgress.bestTimeSec !== null && (
                      <span className="text-[#6B4E35] font-normal">
                        ({formatTime(selectedProgress.bestTimeSec)})
                      </span>
                    )}
                  </span>
                </div>
              )}
              {selectedProgress.stars > 0 && !selectedStage.isVault && (
                <div className="flex items-center justify-between">
                  <span className="text-[#6B4E35]">ดาวที่ได้รับ</span>
                  <span className="flex items-center gap-0.5" aria-label={`${selectedProgress.stars} จาก 3 ดาว`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= selectedProgress.stars
                            ? 'text-[#F59E0B] fill-[#F59E0B]'
                            : 'text-[#D6C3A5]'
                        }`}
                      />
                    ))}
                  </span>
                </div>
              )}
            </div>

            {/* Primary Stage Action */}
            <div className="mt-auto space-y-2.5">
              {canPlaySelected ? (
                <button
                  type="button"
                  onClick={() => onSelectStagePlay(selectedStage.id)}
                  className={`${
                    selectedStage.isVault ? 'btn-adventure-gold' : 'btn-adventure-green'
                  } w-full min-h-[50px] px-5 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap`}
                >
                  {selectedStage.isVault ? (
                    <>
                      <KeyRound className="w-5 h-5" />
                      <span>
                        {savedState.chestUnlocked ? 'เปิดดูหีบสมบัติอีกครั้ง' : 'ปลดล็อกหีบสมบัติ'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      <span>
                        {selectedProgress.completed ? 'เล่นด่านนี้ซ้ำ (สุ่มใหม่)' : 'เริ่มด่านนี้'}
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <div className="rounded-xl bg-[#EFE6D6] border border-[#D3C1A3] p-3.5 text-center text-sm text-[#5A4634]">
                  <div className="font-display font-bold flex items-center justify-center gap-1.5 text-[#3E2716]">
                    <Lock className="w-4 h-4" />
                    <span>ด่านนี้ยังไม่ปลดล็อก</span>
                  </div>
                  <p className="text-xs mt-1">
                    {selectedStage.isVault
                      ? `สะสมกุญแจให้ครบ ${REQUIRED_KEYS_FOR_VAULT} ดอก (ตอนนี้มี ${keysCollected}/${REQUIRED_KEYS_FOR_VAULT})`
                      : `กรุณาผ่านด่านที่ ${selectedStage.order - 1} ก่อน`}
                  </p>
                </div>
              )}

              {savedState.chestUnlocked && (
                <button
                  type="button"
                  onClick={onOpenVictorySummary}
                  className="btn-adventure-blue w-full min-h-[44px] px-4 rounded-xl font-display font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4" />
                  <span>ดูสรุปผลรางวัล</span>
                </button>
              )}

              <div className="pt-1 flex justify-end">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="text-xs font-display font-semibold text-[#8A6A4E] hover:text-[#B91C1C] flex items-center gap-1 min-h-[36px] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>รีเซ็ตเริ่มเกมใหม่</span>
                  </button>
                ) : (
                  <div className="w-full flex items-center justify-between gap-2 bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg px-3 py-2 text-xs">
                    <span className="text-[#991B1B] font-semibold">ล้างความคืบหน้ารอบนี้?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmReset(false);
                          onRestartAll();
                        }}
                        className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-display font-semibold cursor-pointer"
                      >
                        ยืนยัน
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2.5 py-1 rounded bg-white border border-[#D6BFA0] text-[#5A3820] font-display font-semibold cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
