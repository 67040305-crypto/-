import React, { useState } from 'react';
import { Award, Compass, KeyRound, Map, Play, RotateCcw, Trophy, X } from 'lucide-react';
import type { PlayerRecord, SavedGameState } from '../types';
import { MAP_IMAGE_URL, REQUIRED_KEYS_FOR_VAULT } from '../data/gameData';
import { formatTime } from '../utils/storage';
import { SafeImage } from './SafeImage';

interface StartScreenProps {
  savedState: SavedGameState;
  hasExistingProgress: boolean;
  keysCollected: number;
  onStartNew: (playerName: string) => void;
  onContinue: (playerName: string) => void;
  onClearRecords: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  savedState,
  hasExistingProgress,
  keysCollected,
  onStartNew,
  onContinue,
  onClearRecords,
}) => {
  const [nameInput, setNameInput] = useState(savedState.playerName || '');
  const [nameError, setNameError] = useState('');
  const [showRecords, setShowRecords] = useState(false);

  const validateAndGetName = (): string | null => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('กรุณากรอกชื่อเล่นนักผจญภัยก่อนออกเดินทาง');
      return null;
    }
    if (trimmed.length > 20) {
      setNameError('ชื่อเล่นควรมีความยาวไม่เกิน 20 ตัวอักษร');
      return null;
    }
    setNameError('');
    return trimmed;
  };

  const handlePrimaryStart = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = validateAndGetName();
    if (!cleanName) return;
    if (hasExistingProgress && !savedState.chestUnlocked) {
      onContinue(cleanName);
    } else {
      onStartNew(cleanName);
    }
  };

  const handleFreshAdventure = () => {
    const cleanName = validateAndGetName();
    if (!cleanName) return;
    onStartNew(cleanName);
  };

  const completedStagesCount = (['jungle', 'lagoon', 'cave', 'ruins'] as const).filter(
    (id) => savedState.stages[id].completed
  ).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Hero Banner */}
      <section className="relative flex-1 flex items-center justify-center overflow-hidden px-4 py-8 sm:py-12">
        {/* Background Map Artwork with warm measured scrim */}
        <div className="absolute inset-0">
          <SafeImage
            src={MAP_IMAGE_URL}
            alt="แผนที่เกาะปริศนาสำหรับการผจญภัยล่าสมบัติ"
            className="w-full h-full object-cover scale-[1.02]"
            fallbackLabel="เกาะปริศนา"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#2B1B10]/70 via-[#2B1B10]/55 to-[#F6EFE2]" />
        </div>

        {/* Main Content Grid */}
        <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Game Identity & Pitch */}
          <div className="lg:col-span-7 text-center lg:text-left text-[#FFFBF2] space-y-4">
            <p className="font-display text-xs sm:text-sm font-semibold tracking-wide text-[#FDE68A]">
              ภารกิจผจญภัย · 4 ด่านปริศนา · 1 หีบสมบัติในตำนาน
            </p>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.15] drop-shadow-lg [text-wrap:balance]">
              เกมล่าสมบัติ
              <span className="block text-[#FBBF24] mt-1">เกาะปริศนา</span>
            </h1>
            <p className="text-base sm:text-lg text-[#FFFBF2]/95 max-w-xl mx-auto lg:mx-0 leading-relaxed drop-shadow">
              ออกสำรวจป่ากระซิบ อ่าวปะการัง ถ้ำผลึกอำพัน และวิหารหินโบราณ
              ตอบปริศนาเพื่อสะสมเหรียญทองและกุญแจครบ 4 ดอก แล้วปลดล็อกมหาสมบัติบนยอดเขา
            </p>

            {/* Quick 3-step visual guide */}
            <div className="pt-2 grid grid-cols-3 gap-2 sm:gap-4 max-w-lg mx-auto lg:mx-0">
              <div className="bg-[#2B1B10]/65 backdrop-blur-sm border border-[#FBBF24]/35 rounded-xl p-2.5 sm:p-3 text-center">
                <Map className="w-5 h-5 sm:w-6 sm:h-6 text-[#38BDF8] mx-auto mb-1" />
                <p className="font-display text-xs sm:text-sm font-semibold text-white">1. สำรวจแผนที่</p>
              </div>
              <div className="bg-[#2B1B10]/65 backdrop-blur-sm border border-[#FBBF24]/35 rounded-xl p-2.5 sm:p-3 text-center">
                <KeyRound className="w-5 h-5 sm:w-6 sm:h-6 text-[#4ADE80] mx-auto mb-1" />
                <p className="font-display text-xs sm:text-sm font-semibold text-white">2. เก็บ 4 กุญแจ</p>
              </div>
              <div className="bg-[#2B1B10]/65 backdrop-blur-sm border border-[#FBBF24]/35 rounded-xl p-2.5 sm:p-3 text-center">
                <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-[#FBBF24] mx-auto mb-1" />
                <p className="font-display text-xs sm:text-sm font-semibold text-white">3. เปิดหีบสมบัติ</p>
              </div>
            </div>
          </div>

          {/* Right: Player Entry Card */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handlePrimaryStart}
              className="parchment-panel rounded-2xl p-5 sm:p-7 space-y-5 animate-pop-in"
            >
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#2B1B10]">
                  {hasExistingProgress && !savedState.chestUnlocked
                    ? 'ยินดีต้อนรับกลับ!'
                    : 'ลงชื่อนักผจญภัย'}
                </h2>
                <p className="text-sm text-[#6B4E35] mt-1">
                  เล่นได้ทันที ไม่ต้องสมัครสมาชิก บันทึกความคืบหน้าไว้ในเบราว์เซอร์นี้อัตโนมัติ
                </p>
              </div>

              {hasExistingProgress && !savedState.chestUnlocked && (
                <div className="rounded-xl bg-[#EEF6E8] border border-[#86EFAC] p-3.5 text-sm text-[#14532D]">
                  <div className="font-display font-semibold mb-1">พบการผจญภัยที่ค้างไว้</div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm tabular-nums">
                    <span>ผ่าน {completedStagesCount}/4 ด่าน</span>
                    <span aria-hidden="true">·</span>
                    <span>กุญแจ {keysCollected}/{REQUIRED_KEYS_FOR_VAULT}</span>
                    <span aria-hidden="true">·</span>
                    <span>{savedState.coins} เหรียญ</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTime(savedState.elapsedSec)}</span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="player-nickname"
                  className="block font-display font-semibold text-sm text-[#3E2716]"
                >
                  ชื่อเล่นของคุณ
                </label>
                <input
                  id="player-nickname"
                  type="text"
                  maxLength={20}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="เช่น กัปตันนนท์, แพรว, ต้นกล้า"
                  className="w-full h-12 px-4 rounded-xl bg-white border-2 border-[#D6BFA0] text-[#2B1B10] placeholder:text-[#A38B70] text-base font-medium focus:outline-none focus:border-[#D97706] focus:ring-4 focus:ring-[#F59E0B]/20 transition-colors"
                  autoComplete="nickname"
                />
                {nameError && (
                  <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  className="btn-adventure-gold w-full min-h-[52px] px-5 rounded-xl font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>
                    {hasExistingProgress && !savedState.chestUnlocked
                      ? 'ผจญภัยต่อจากเดิม'
                      : 'เริ่มออกผจญภัย'}
                  </span>
                </button>

                {hasExistingProgress && !savedState.chestUnlocked && (
                  <button
                    type="button"
                    onClick={handleFreshAdventure}
                    className="w-full min-h-[44px] px-4 rounded-xl border border-[#C9AF89] bg-white/80 hover:bg-[#F5E8D0] text-[#5A3820] font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>เริ่มเกมใหม่ตั้งแต่ด่าน 1</span>
                  </button>
                )}
              </div>

              <div className="pt-2 border-t border-[#E6D5B8] flex items-center justify-between gap-3 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => setShowRecords(true)}
                  className="flex items-center gap-1.5 font-display font-semibold text-[#0284C7] hover:text-[#0369A1] min-h-[40px] cursor-pointer whitespace-nowrap"
                >
                  <Award className="w-4 h-4" />
                  <span>สถิติผู้พิชิต ({savedState.records.length})</span>
                </button>
                <span className="text-[#7D6145] tabular-nums">สุ่มคำถามใหม่ทุกรอบ</span>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Bottom Compact Overview Strip */}
      <footer className="max-w-5xl w-full mx-auto px-4 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#6B4E35]">
          <span className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#D97706]" />
            คลังปริศนา 35 ข้อ พร้อมคำใบ้ 2 ระดับ
          </span>
          <span className="flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-[#15803D]" />
            ใช้เหรียญแลกคำใบ้พิเศษและตัวช่วยตัดช้อยส์
          </span>
          <span className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-[#0284C7]" />
            รองรับมือถือ แท็บเล็ต และคอมพิวเตอร์
          </span>
        </div>
      </footer>

      {/* Personal Best Records Modal */}
      {showRecords && (
        <RecordsModal
          records={savedState.records}
          onClose={() => setShowRecords(false)}
          onClearRecords={onClearRecords}
        />
      )}
    </div>
  );
};

interface RecordsModalProps {
  records: PlayerRecord[];
  onClose: () => void;
  onClearRecords: () => void;
}

const RecordsModal: React.FC<RecordsModalProps> = ({ records, onClose, onClearRecords }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#2B1B10]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="records-title"
    >
      <div
        className="parchment-panel rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5D4B7] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#D97706]" />
            <h3 id="records-title" className="font-display font-bold text-lg text-[#2B1B10]">
              ทำเนียบผู้พิชิตเกาะปริศนา
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-[#EFE2C8] flex items-center justify-center text-[#5A3820] cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {records.length === 0 ? (
            <div className="text-center py-8 text-[#7D6145]">
              <Award className="w-10 h-10 mx-auto mb-2 text-[#D6BFA0]" />
              <p className="font-display font-semibold text-base text-[#5A3820]">ยังไม่มีสถิติบันทึกไว้</p>
              <p className="text-sm mt-1">พิชิตทั้ง 4 ด่านและเปิดหีบสมบัติเพื่อบันทึกชื่อของคุณ!</p>
            </div>
          ) : (
            <div className="divide-y divide-[#EADBC0]">
              {records.map((rec, idx) => (
                <div key={rec.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-[#D97706] tabular-nums w-5">
                        {idx + 1}.
                      </span>
                      <span className="font-display font-bold text-base text-[#2B1B10] truncate">
                        {rec.playerName}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B4E35] pl-7 mt-0.5 tabular-nums">
                      {rec.rankTitle} · แม่นยำ {rec.accuracy}% · เวลา {formatTime(rec.totalTimeSec)}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-display font-extrabold text-base text-[#15803D]">
                      {rec.totalScore}
                    </div>
                    <div className="text-xs text-[#7D6145]">คะแนน</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-[#E5D4B7] flex items-center justify-between gap-3 bg-[#F7ECDA]">
          {records.length > 0 ? (
            <button
              type="button"
              onClick={onClearRecords}
              className="text-xs font-display font-semibold text-[#B91C1C] hover:underline min-h-[40px] cursor-pointer"
            >
              ล้างสถิติทั้งหมด
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-adventure-wood min-h-[40px] px-4 rounded-xl font-display font-semibold text-sm cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
