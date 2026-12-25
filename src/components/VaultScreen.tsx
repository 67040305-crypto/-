import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lightbulb,
  Lock,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import type { ShuffledQuestion } from '../types';
import {
  buildShuffledQuestionsForStage,
  CHEST_IMAGE_URL,
  STAGES,
} from '../data/gameData';
import { soundEngine } from '../utils/sound';
import { SafeImage } from './SafeImage';

interface VaultScreenProps {
  alreadyUnlocked: boolean;
  onUnlockTreasure: () => void;
  onGoVictory: () => void;
  onBackToMap: () => void;
}

const KEY_STAGES = STAGES.filter((s) => !s.isVault);

export const VaultScreen: React.FC<VaultScreenProps> = ({
  alreadyUnlocked,
  onUnlockTreasure,
  onGoVictory,
  onBackToMap,
}) => {
  const [phase, setPhase] = useState<'RIDDLE' | 'LOCKS' | 'OPENED'>(
    alreadyUnlocked ? 'OPENED' : 'RIDDLE'
  );
  const finalQuestion: ShuffledQuestion = useMemo(
    () => buildShuffledQuestionsForStage('vault', 1)[0],
    []
  );

  const [showHint, setShowHint] = useState(false);
  const [wrongMsg, setWrongMsg] = useState(false);
  const [insertedKeys, setInsertedKeys] = useState<string[]>(
    alreadyUnlocked ? KEY_STAGES.map((s) => s.id) : []
  );

  const handleRiddleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      soundEngine.correct();
      setWrongMsg(false);
      setPhase('LOCKS');
    } else {
      soundEngine.wrong();
      setWrongMsg(true);
      window.setTimeout(() => setWrongMsg(false), 1200);
    }
  };

  const handleInsertKey = (stageId: string) => {
    if (insertedKeys.includes(stageId)) return;
    soundEngine.keyUnlock();
    const next = [...insertedKeys, stageId];
    setInsertedKeys(next);

    if (next.length === KEY_STAGES.length) {
      window.setTimeout(() => {
        soundEngine.chestOpen();
        setPhase('OPENED');
        onUnlockTreasure();
      }, 450);
    }
  };

  const handleInsertAllKeys = () => {
    if (insertedKeys.length === KEY_STAGES.length) return;
    soundEngine.keyUnlock();
    setInsertedKeys(KEY_STAGES.map((s) => s.id));
    window.setTimeout(() => {
      soundEngine.chestOpen();
      setPhase('OPENED');
      onUnlockTreasure();
    }, 450);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-6">
      {/* Top Back Action */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMap}
          className="min-h-[42px] px-4 rounded-xl bg-white border border-[#D6BFA0] hover:bg-[#F5E8D0] text-[#5A3820] font-display font-semibold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับแผนที่</span>
        </button>
        <span className="font-display font-semibold text-sm text-[#92400E] tabular-nums">
          ขั้นตอน: {phase === 'RIDDLE' ? '1/2 ไขรหัส' : phase === 'LOCKS' ? '2/2 ไขกุญแจ' : 'ปลดล็อกสำเร็จ!'}
        </span>
      </div>

      {/* Main Vault Card */}
      <div className="parchment-panel rounded-3xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left: Treasure Chest Visual */}
          <div className="md:col-span-5 relative min-h-[260px] md:min-h-[420px] bg-[#2B1B10] overflow-hidden flex items-center justify-center">
            <SafeImage
              src={CHEST_IMAGE_URL}
              alt="หีบสมบัติในตำนาน"
              className={`w-full h-full object-cover transition-all duration-700 ${
                phase === 'OPENED'
                  ? 'brightness-110 scale-105'
                  : 'brightness-[0.38] saturate-75 scale-100'
              }`}
              fallbackLabel="หีบสมบัติในตำนาน"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B1B10]/85 via-transparent to-[#2B1B10]/25" />

            {phase !== 'OPENED' ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-[#FFFBF2]">
                <div className="w-20 h-20 rounded-full bg-[#3E2716]/90 border-4 border-[#F59E0B] shadow-2xl flex items-center justify-center mb-3 animate-chest-glow">
                  <Lock className="w-10 h-10 text-[#FBBF24]" />
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl drop-shadow">
                  หีบสมบัติถูกล็อกอยู่
                </h2>
                <p className="text-sm text-[#FDE68A] mt-1 tabular-nums">
                  ใส่กุญแจแล้ว {insertedKeys.length}/4 ดอก
                </p>
              </div>
            ) : (
              <div className="absolute bottom-4 inset-x-4 text-center text-[#FFFBF2]">
                <div className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-[#FDE68A] bg-[#2B1B10]/70 px-3 py-1 rounded-full">
                  <Unlock className="w-4 h-4 text-[#4ADE80]" />
                  <span>ปลดล็อกมหาสมบัติสำเร็จ!</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Interactive Phase Content */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
            {phase === 'RIDDLE' && (
              <div className="space-y-5 animate-pop-in">
                <div>
                  <p className="font-display text-xs sm:text-sm font-semibold text-[#D97706]">
                    บททดสอบสุดท้ายก่อนเปิดหีบ
                  </p>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2B1B10] mt-1">
                    รหัสลับแห่งวิหารทองคำ
                  </h1>
                </div>

                <p className="font-display font-bold text-lg text-[#3E2716] leading-snug">
                  {finalQuestion.prompt}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.hint();
                    setShowHint(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-display font-semibold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>{showHint ? finalQuestion.hint1 : 'กดดูคำใบ้ฟรี'}</span>
                </button>

                <div className={`grid grid-cols-1 gap-2.5 ${wrongMsg ? 'animate-shake-x' : ''}`}>
                  {finalQuestion.choices.map((choice, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleRiddleAnswer(choice.isCorrect)}
                      className="min-h-[52px] px-4 py-3 rounded-xl bg-white border-2 border-[#D6BFA0] hover:border-[#D97706] hover:bg-[#FFF9EC] text-[#2B1B10] font-display font-semibold text-base text-left transition-colors cursor-pointer"
                    >
                      {choice.text}
                    </button>
                  ))}
                </div>

                {wrongMsg && (
                  <p className="text-sm font-semibold text-[#B91C1C]" role="alert">
                    ยังไม่ถูกต้อง ลองอ่านคำใบ้แล้วเลือกใหม่อีกครั้ง!
                  </p>
                )}
              </div>
            )}

            {phase === 'LOCKS' && (
              <div className="space-y-5 animate-pop-in">
                <div>
                  <p className="font-display text-xs sm:text-sm font-semibold text-[#15803D]">
                    ไขรหัสสำเร็จ! ขั้นตอนสุดท้าย
                  </p>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2B1B10] mt-1">
                    เสียบกุญแจทั้ง 4 ดอก
                  </h1>
                  <p className="text-sm text-[#6B4E35] mt-1">
                    กดที่แม่กุญแจแต่ละดอกเพื่อหมุนเปิดสลักหีบสมบัติ
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {KEY_STAGES.map((stage) => {
                    const unlocked = insertedKeys.includes(stage.id);
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => handleInsertKey(stage.id)}
                        disabled={unlocked}
                        className={`min-h-[82px] p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                          unlocked
                            ? 'bg-[#ECFDF5] border-[#22C55E] text-[#14532D]'
                            : 'bg-white border-[#D6BFA0] hover:border-[#F59E0B] hover:bg-[#FFFBEB] text-[#2B1B10] cursor-pointer shadow-sm active:scale-95'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {unlocked ? (
                            <CheckCircle2 className="w-6 h-6 text-[#16A34A]" />
                          ) : (
                            <KeyRound className="w-6 h-6" style={{ color: stage.keyColor }} />
                          )}
                        </div>
                        <span className="font-display font-bold text-xs sm:text-sm">
                          {stage.keyName}
                        </span>
                        <span className="text-[11px] opacity-80">
                          {unlocked ? 'ปลดล็อกแล้ว' : 'แตะเพื่อไข'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleInsertAllKeys}
                  className="btn-adventure-gold w-full min-h-[50px] rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Unlock className="w-5 h-5" />
                  <span>ไขกุญแจเปิดหีบสมบัติทันที</span>
                </button>
              </div>
            )}

            {phase === 'OPENED' && (
              <div className="space-y-5 animate-pop-in text-center md:text-left">
                <div className="inline-flex items-center gap-2 text-[#15803D] font-display font-bold text-sm">
                  <Sparkles className="w-5 h-5 text-[#F59E0B]" />
                  <span>ยินดีด้วย! คุณคือผู้พิชิตเกาะปริศนา</span>
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-[#2B1B10] leading-tight">
                  ค้นพบหีบสมบัติในตำนานแล้ว!
                </h1>
                <p className="text-sm sm:text-base text-[#5A3820] leading-relaxed">
                  กุญแจทั้ง 4 ดอกส่องแสงทองอร่ามและปลดสลักหีบสมบัติสำเร็จ
                  รับโบนัส <strong>+300 เหรียญทอง</strong> และ <strong>+500 คะแนนพิชิตเกาะ</strong>!
                </p>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={onGoVictory}
                    className="btn-adventure-gold flex-1 min-h-[52px] px-6 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Trophy className="w-5 h-5" />
                    <span>ดูสรุปผลรางวัลทั้งหมด</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
