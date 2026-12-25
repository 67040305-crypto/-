import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  KeyRound,
  Lightbulb,
  RotateCcw,
  Scissors,
  Star,
  XCircle,
} from 'lucide-react';
import type { ShuffledQuestion, StageConfig } from '../types';
import {
  buildShuffledQuestionsForStage,
  FIFTY_FIFTY_COST,
  HINT_2_COST,
} from '../data/gameData';
import { soundEngine } from '../utils/sound';
import { formatTime } from '../utils/storage';
import { SafeImage } from './SafeImage';

export interface StageFinishPayload {
  stageId: StageConfig['id'];
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  stageScore: number;
  stageCoinsEarned: number;
  stageTimeSec: number;
  stars: number;
  hintsUsedInStage: number;
  maxStreakInStage: number;
}

interface QuizScreenProps {
  stage: StageConfig;
  playerCoins: number;
  alreadyHasKey: boolean;
  onSpendCoins: (amount: number, label: string) => boolean;
  onFreeHintUsed: () => void;
  onCorrectAnswer: (points: number, coins: number, newStreak: number) => void;
  onWrongAnswer: () => void;
  onStageComplete: (payload: StageFinishPayload) => void;
  onBackToMap: () => void;
}

const CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง'];

export const QuizScreen: React.FC<QuizScreenProps> = ({
  stage,
  playerCoins,
  alreadyHasKey,
  onSpendCoins,
  onFreeHintUsed,
  onCorrectAnswer,
  onWrongAnswer,
  onStageComplete,
  onBackToMap,
}) => {
  const [runSeed, setRunSeed] = useState(0);
  const questions: ShuffledQuestion[] = useMemo(
    () => buildShuffledQuestionsForStage(stage.id, stage.questionCount),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stage.id, stage.questionCount, runSeed]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [shakeWrong, setShakeWrong] = useState(false);

  // Per-stage running metrics
  const [stageSeconds, setStageSeconds] = useState(0);
  const [questionStartSec, setQuestionStartSec] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [stageScore, setStageScore] = useState(0);
  const [stageCoinsEarned, setStageCoinsEarned] = useState(0);
  const [localStreak, setLocalStreak] = useState(0);
  const [maxLocalStreak, setMaxLocalStreak] = useState(0);
  const [hintsUsedInStage, setHintsUsedInStage] = useState(0);
  const [summaryShown, setSummaryShown] = useState(false);
  const [lastResultEarned, setLastResultEarned] = useState<{ pts: number; coins: number } | null>(null);

  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedChoiceIdx !== null;
  const passThreshold = Math.ceil(stage.questionCount * 0.6); // 2 out of 3

  // Local stage timer (pauses once summary is shown)
  useEffect(() => {
    if (summaryShown) return;
    const id = window.setInterval(() => {
      setStageSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [summaryShown, runSeed]);

  // Reset per-question UI state
  const advanceQuestion = () => {
    soundEngine.click();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedChoiceIdx(null);
      setHintLevel(0);
      setEliminatedIndices([]);
      setLastResultEarned(null);
      setQuestionStartSec(stageSeconds);
    } else {
      const passed = correctCount >= passThreshold;
      const bonusCoins = passed ? stage.coinReward : Math.round(stageCoinsEarned * 0.25);
      const stars = !passed ? 0 : correctCount === stage.questionCount ? 3 : 2;

      if (passed) {
        soundEngine.stageClear();
      } else {
        soundEngine.wrong();
      }

      setSummaryShown(true);
      onStageComplete({
        stageId: stage.id,
        passed,
        correctCount,
        totalQuestions: stage.questionCount,
        stageScore: passed ? stageScore + 100 : stageScore,
        stageCoinsEarned: bonusCoins,
        stageTimeSec: stageSeconds,
        stars,
        hintsUsedInStage,
        maxStreakInStage: maxLocalStreak,
      });
    }
  };

  const handleSelectChoice = (idx: number) => {
    if (isAnswered || eliminatedIndices.includes(idx)) return;
    const choice = currentQuestion.choices[idx];
    setSelectedChoiceIdx(idx);

    if (choice.isCorrect) {
      const timeTaken = Math.max(1, stageSeconds - questionStartSec);
      const speedBonus = timeTaken <= 12 ? 40 : timeTaken <= 25 ? 20 : 0;
      const noHintBonus = hintLevel === 0 ? 30 : hintLevel === 1 ? 10 : 0;
      const newStreak = localStreak + 1;
      const streakBonus = newStreak >= 2 ? 25 * (newStreak - 1) : 0;
      const totalPts = 100 + speedBonus + noHintBonus + streakBonus;
      const earnedCoins = 20 + (timeTaken <= 15 ? 10 : 0) + (hintLevel === 0 ? 10 : 0);

      soundEngine.correct();
      setCorrectCount((c) => c + 1);
      setStageScore((s) => s + totalPts);
      setStageCoinsEarned((c) => c + earnedCoins);
      setLocalStreak(newStreak);
      setMaxLocalStreak((m) => Math.max(m, newStreak));
      setLastResultEarned({ pts: totalPts, coins: earnedCoins });
      onCorrectAnswer(totalPts, earnedCoins, newStreak);
    } else {
      soundEngine.wrong();
      setLocalStreak(0);
      setLastResultEarned({ pts: 0, coins: 0 });
      setShakeWrong(true);
      window.setTimeout(() => setShakeWrong(false), 360);
      onWrongAnswer();
    }
  };

  const handleRevealHint1 = () => {
    if (hintLevel >= 1 || isAnswered) return;
    soundEngine.hint();
    setHintLevel(1);
    setHintsUsedInStage((h) => h + 1);
    onFreeHintUsed();
  };

  const handleBuyHint2 = () => {
    if (hintLevel >= 2 || isAnswered) return;
    if (playerCoins < HINT_2_COST) return;
    const ok = onSpendCoins(HINT_2_COST, 'คำใบ้พิเศษ');
    if (ok) {
      soundEngine.hint();
      setHintLevel(2);
      setHintsUsedInStage((h) => h + 1);
    }
  };

  const handleUseFiftyFifty = () => {
    if (eliminatedIndices.length > 0 || isAnswered) return;
    if (playerCoins < FIFTY_FIFTY_COST) return;
    const wrongIndices = currentQuestion.choices
      .map((c, idx) => (!c.isCorrect ? idx : -1))
      .filter((idx) => idx >= 0);
    if (wrongIndices.length < 2) return;

    const ok = onSpendCoins(FIFTY_FIFTY_COST, 'ตัดตัวเลือก 50/50');
    if (ok) {
      soundEngine.click();
      // Pick 2 wrong answers randomly to remove
      const shuffledWrong = [...wrongIndices].sort(() => Math.random() - 0.5);
      setEliminatedIndices(shuffledWrong.slice(0, 2));
      setHintsUsedInStage((h) => h + 1);
    }
  };

  const handleRetryStage = () => {
    soundEngine.click();
    setRunSeed((s) => s + 1);
    setCurrentIndex(0);
    setSelectedChoiceIdx(null);
    setHintLevel(0);
    setEliminatedIndices([]);
    setStageSeconds(0);
    setQuestionStartSec(0);
    setCorrectCount(0);
    setStageScore(0);
    setStageCoinsEarned(0);
    setLocalStreak(0);
    setMaxLocalStreak(0);
    setHintsUsedInStage(0);
    setLastResultEarned(null);
    setSummaryShown(false);
  };

  // Keyboard shortcuts: 1-4 to pick answer, Enter to go next
  useEffect(() => {
    if (summaryShown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!isAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        handleSelectChoice(idx);
      } else if (isAnswered && e.key === 'Enter') {
        advanceQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (summaryShown) {
    const passed = correctCount >= passThreshold;
    const stars = !passed
      ? 0
      : correctCount === stage.questionCount
      ? 3
      : 2;

    return (
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <div className="parchment-panel rounded-3xl overflow-hidden animate-pop-in">
          <div className="relative h-44 sm:h-52 w-full">
            <SafeImage
              src={stage.image}
              alt={stage.name}
              className="w-full h-full object-cover"
              fallbackLabel={stage.name}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B1B10]/90 via-[#2B1B10]/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-4 text-center px-4 text-[#FFFBF2]">
              <p className="font-display text-xs sm:text-sm font-semibold text-[#FDE68A]">
                สรุปผลด่านที่ {stage.order}: {stage.name}
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl mt-0.5">
                {passed ? 'ผ่านด่านสำเร็จ!' : 'อีกนิดเดียวเท่านั้น!'}
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-8 text-center space-y-6">
            {/* Stars */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform ${
                    n <= stars
                      ? 'text-[#F59E0B] fill-[#F59E0B] scale-105'
                      : 'text-[#D6C3A5]'
                  }`}
                />
              ))}
            </div>

            {/* Key Award Box */}
            {passed ? (
              <div className="rounded-2xl bg-[#ECFDF5] border-2 border-[#4ADE80] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-center gap-3 text-left">
                <span
                  className="w-14 h-14 rounded-xl bg-white border-2 border-[#F59E0B] shadow-md flex items-center justify-center shrink-0 animate-float-slow"
                >
                  <KeyRound className="w-8 h-8" style={{ color: stage.keyColor }} />
                </span>
                <div>
                  <p className="font-display font-extrabold text-lg text-[#14532D]">
                    {alreadyHasKey
                      ? `ยืนยัน${stage.keyName}สำเร็จ!`
                      : `ได้รับ${stage.keyName}!`}
                  </p>
                  <p className="text-sm text-[#166534]">
                    {alreadyHasKey
                      ? 'คุณเคยเก็บกุญแจดอกนี้แล้ว แต่ยังได้รับเหรียญและคะแนนพิเศษเพิ่ม!'
                      : stage.order < 4
                      ? `ปลดล็อกด่านที่ ${stage.order + 1} บนแผนที่เกาะเรียบร้อยแล้ว`
                      : 'ครบทั้ง 4 ดอกแล้ว! กลับไปปลดล็อกหีบสมบัติบนยอดเขาได้เลย'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] p-4 text-sm text-[#991B1B]">
                <p className="font-display font-bold text-base mb-1">
                  ต้องตอบถูกอย่างน้อย {passThreshold} จาก {stage.questionCount} ข้อเพื่อรับกุญแจ
                </p>
                <p>ลองใหม่อีกครั้ง ระบบจะสุ่มชุดคำถามใหม่ให้คุณฝึกไหวพริบ!</p>
              </div>
            )}

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#15803D] tabular-nums">
                  {correctCount}/{stage.questionCount}
                </div>
                <div className="text-xs text-[#6B4E35] mt-0.5">ตอบถูก</div>
              </div>
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#92400E] tabular-nums">
                  +{passed ? stage.coinReward : Math.round(stageCoinsEarned * 0.25)}
                </div>
                <div className="text-xs text-[#6B4E35] mt-0.5">โบนัสเหรียญ</div>
              </div>
              <div className="rounded-xl bg-[#F7ECDA] border border-[#E5D4B7] p-3">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#0284C7] tabular-nums">
                  {formatTime(stageSeconds)}
                </div>
                <div className="text-xs text-[#6B4E35] mt-0.5">เวลาที่ใช้</div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              {passed ? (
                <button
                  type="button"
                  onClick={onBackToMap}
                  className="btn-adventure-gold w-full min-h-[50px] px-6 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>กลับสู่แผนที่เกาะ</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRetryStage}
                  className="btn-adventure-green w-full min-h-[50px] px-6 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>ลองใหม่อีกครั้ง</span>
                </button>
              )}

              <button
                type="button"
                onClick={passed ? handleRetryStage : onBackToMap}
                className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl border border-[#C9AF89] bg-white hover:bg-[#F5E8D0] text-[#5A3820] font-display font-semibold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {passed ? (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    <span>เล่นซ้ำ</span>
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-4 h-4" />
                    <span>แผนที่</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Scenic Stage Banner */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-[#6E4526] shadow-lg h-32 sm:h-44">
        <SafeImage
          src={stage.image}
          alt={stage.name}
          className="w-full h-full object-cover"
          fallbackLabel={stage.name}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2B1B10]/85 via-[#2B1B10]/55 to-[#2B1B10]/30" />
        <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between text-[#FFFBF2]">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToMap}
              className="min-h-[36px] px-3 rounded-lg bg-[#2B1B10]/65 hover:bg-[#2B1B10]/85 border border-white/20 text-xs sm:text-sm font-display font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>กลับแผนที่</span>
            </button>

            <div className="flex items-center gap-3 text-xs sm:text-sm font-display font-semibold tabular-nums">
              {localStreak >= 2 && (
                <span className="flex items-center gap-1 text-[#FBBF24]">
                  <Flame className="w-4 h-4 fill-[#FBBF24]" />
                  <span>ต่อเนื่อง {localStreak}</span>
                </span>
              )}
              <span className="flex items-center gap-1 text-[#BAE6FD]">
                <Clock className="w-4 h-4" />
                <span>{formatTime(stageSeconds)}</span>
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="font-display text-xs font-semibold text-[#FDE68A]">
                ด่านที่ {stage.order} · {stage.subtitle}
              </p>
              <h1 className="font-display font-extrabold text-xl sm:text-3xl leading-tight">
                {stage.name}
              </h1>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-[#FDE68A] font-display">ความคืบหน้า</p>
              <p className="font-display font-extrabold text-lg sm:text-xl tabular-nums">
                ข้อ {currentIndex + 1}/{questions.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Step progress bar */}
      <div className="flex items-center gap-2">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
              idx < currentIndex
                ? 'bg-[#16A34A]'
                : idx === currentIndex
                ? 'bg-[#F59E0B]'
                : 'bg-[#DFCFAF]'
            }`}
          />
        ))}
      </div>

      {/* Question Card */}
      <div
        className={`parchment-panel rounded-2xl p-5 sm:p-7 space-y-5 ${
          shakeWrong ? 'animate-shake-x' : 'animate-pop-in'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#6B4E35]">
          <span className="font-display font-semibold text-[#0284C7]">
            หมวด: {currentQuestion.category}
          </span>
          <span className="tabular-nums">
            ความยาก: {currentQuestion.difficulty === 1 ? 'พื้นฐาน' : currentQuestion.difficulty === 2 ? 'ปานกลาง' : 'ท้าทาย'}
          </span>
        </div>

        <h2 className="font-display font-bold text-lg sm:text-2xl text-[#2B1B10] leading-snug">
          {currentQuestion.prompt}
        </h2>

        {/* Hint & Lifeline Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isAnswered || hintLevel >= 1}
            onClick={handleRevealHint1}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-display font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              hintLevel >= 1
                ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                : 'bg-white border-[#D6BFA0] text-[#5A3820] hover:bg-[#FEF3C7] cursor-pointer disabled:opacity-50'
            }`}
          >
            <Lightbulb className="w-4 h-4 text-[#D97706]" />
            <span>{hintLevel >= 1 ? 'เปิดคำใบ้ 1 แล้ว' : 'ดูคำใบ้ (ฟรี)'}</span>
          </button>

          <button
            type="button"
            disabled={isAnswered || hintLevel >= 2 || playerCoins < HINT_2_COST}
            onClick={handleBuyHint2}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-display font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              hintLevel >= 2
                ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                : playerCoins < HINT_2_COST
                ? 'bg-[#EFE8DB] border-[#D6C3A5] text-[#9C866D] cursor-not-allowed'
                : 'bg-white border-[#D6BFA0] text-[#5A3820] hover:bg-[#FEF3C7] cursor-pointer disabled:opacity-50'
            }`}
          >
            <Coins className="w-4 h-4 text-[#D97706]" />
            <span>
              {hintLevel >= 2 ? 'เปิดคำใบ้พิเศษแล้ว' : `คำใบ้พิเศษ (${HINT_2_COST})`}
            </span>
          </button>

          <button
            type="button"
            disabled={isAnswered || eliminatedIndices.length > 0 || playerCoins < FIFTY_FIFTY_COST}
            onClick={handleUseFiftyFifty}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-display font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              eliminatedIndices.length > 0
                ? 'bg-[#E0F2FE] border-[#38BDF8] text-[#075985]'
                : playerCoins < FIFTY_FIFTY_COST
                ? 'bg-[#EFE8DB] border-[#D6C3A5] text-[#9C866D] cursor-not-allowed'
                : 'bg-white border-[#D6BFA0] text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer disabled:opacity-50'
            }`}
          >
            <Scissors className="w-4 h-4" />
            <span>
              {eliminatedIndices.length > 0 ? 'ตัดช้อยส์แล้ว' : `ตัด 50/50 (${FIFTY_FIFTY_COST})`}
            </span>
          </button>
        </div>

        {/* Revealed Hints Display */}
        {hintLevel >= 1 && (
          <div className="rounded-xl bg-[#FFF7DF] border border-[#F5C55B] p-3.5 sm:p-4 text-sm text-[#5A3820] space-y-1.5 animate-pop-in">
            <p className="leading-relaxed">
              <strong className="font-display text-[#92400E]">คำใบ้ 1:</strong> {currentQuestion.hint1}
            </p>
            {hintLevel >= 2 && (
              <p className="leading-relaxed pt-1 border-t border-[#F3DC9B]">
                <strong className="font-display text-[#92400E]">คำใบ้พิเศษ:</strong>{' '}
                {currentQuestion.hint2}
              </p>
            )}
          </div>
        )}

        {/* Answer Choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.choices.map((choice, idx) => {
            const isEliminated = eliminatedIndices.includes(idx);
            const isPicked = selectedChoiceIdx === idx;
            const showCorrect = isAnswered && choice.isCorrect;
            const showWrong = isAnswered && isPicked && !choice.isCorrect;

            let btnStyle =
              'bg-white border-[#D6BFA0] text-[#2B1B10] hover:border-[#D97706] hover:bg-[#FFF9EC] cursor-pointer shadow-sm';
            if (isEliminated) {
              btnStyle =
                'bg-[#EFE9DF] border-[#E0D4C3] text-[#A89681] line-through opacity-60 cursor-not-allowed';
            } else if (showCorrect) {
              btnStyle =
                'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] ring-2 ring-[#22C55E]/30 shadow-sm';
            } else if (showWrong) {
              btnStyle =
                'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B] ring-2 ring-[#EF4444]/30';
            } else if (isAnswered) {
              btnStyle = 'bg-[#F8F3EA] border-[#E3D5BF] text-[#8B7660] opacity-75';
            }

            return (
              <button
                key={`${currentQuestion.id}-${idx}`}
                type="button"
                disabled={isAnswered || isEliminated}
                onClick={() => handleSelectChoice(idx)}
                className={`min-h-[60px] p-4 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F59E0B]/40 ${btnStyle}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg font-display font-bold text-sm flex items-center justify-center shrink-0 ${
                      showCorrect
                        ? 'bg-[#16A34A] text-white'
                        : showWrong
                        ? 'bg-[#DC2626] text-white'
                        : 'bg-[#F3E6CE] text-[#5A3820]'
                    }`}
                  >
                    {CHOICE_LABELS[idx]}
                  </span>
                  <span className="font-display font-semibold text-sm sm:text-base leading-snug">
                    {choice.text}
                  </span>
                </div>

                {showCorrect && <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />}
                {showWrong && <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Instant Explanation & Next Action */}
        {isAnswered && (
          <div
            className={`rounded-2xl p-4 sm:p-5 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
              currentQuestion.choices[selectedChoiceIdx!].isCorrect
                ? 'bg-[#ECFDF5] border-[#4ADE80] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
            }`}
          >
            <div className="space-y-1">
              <div className="font-display font-bold text-base flex flex-wrap items-center gap-2">
                <span>
                  {currentQuestion.choices[selectedChoiceIdx!].isCorrect
                    ? 'ถูกต้อง! เยี่ยมมาก'
                    : 'ยังไม่ถูกนะ ไม่เป็นไร!'}
                </span>
                {lastResultEarned && lastResultEarned.pts > 0 && (
                  <span className="text-sm font-semibold text-[#92400E] tabular-nums">
                    (+{lastResultEarned.pts} คะแนน · +{lastResultEarned.coins} เหรียญ)
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed opacity-95">{currentQuestion.explanation}</p>
            </div>

            <button
              type="button"
              onClick={advanceQuestion}
              className="btn-adventure-gold min-h-[48px] px-6 rounded-xl font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>
                {currentIndex + 1 < questions.length ? 'ข้อถัดไป' : 'ดูสรุปด่าน'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
