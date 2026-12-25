import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FloatingPopup, PlayerRecord, SavedGameState, ScreenView, StageId } from './types';
import { REQUIRED_KEYS_FOR_VAULT, STAGE_MAP, STAGES } from './data/gameData';
import { soundEngine } from './utils/sound';
import { createFreshState, getRankTitle, loadSavedState, saveGameState } from './utils/storage';
import { ConfettiBurst, FloatingPopupsLayer } from './components/EffectsOverlay';
import { GameHeader } from './components/GameHeader';
import { MapScreen } from './components/MapScreen';
import { QuizScreen, type StageFinishPayload } from './components/QuizScreen';
import { StartScreen } from './components/StartScreen';
import { VaultScreen } from './components/VaultScreen';
import { VictoryScreen } from './components/VictoryScreen';

const NEXT_STAGE_ORDER: Partial<Record<StageId, StageId>> = {
  jungle: 'lagoon',
  lagoon: 'cave',
  cave: 'ruins',
  ruins: 'vault',
};

export default function App() {
  const [gameState, setGameState] = useState<SavedGameState>(() => {
    const loaded = loadSavedState();
    soundEngine.setEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [screen, setScreen] = useState<ScreenView>('START');
  const [activeStageId, setActiveStageId] = useState<StageId>('jungle');
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiActive, setConfettiActive] = useState(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const popupIdRef = useRef(0);

  // Save to localStorage whenever gameState changes
  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  // Global active play timer (ticks only during adventure gameplay before chest is unlocked)
  useEffect(() => {
    const shouldTick =
      (screen === 'MAP' || screen === 'QUIZ' || screen === 'VAULT') &&
      !gameState.chestUnlocked;
    if (!shouldTick) return;

    const timer = window.setInterval(() => {
      setGameState((prev) => ({
        ...prev,
        elapsedSec: prev.elapsedSec + 1,
      }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, gameState.chestUnlocked]);

  const keysCollected = useMemo(
    () =>
      STAGES.filter((s) => !s.isVault && gameState.stages[s.id].hasKey).length,
    [gameState.stages]
  );

  const hasExistingProgress = useMemo(() => {
    return (
      gameState.totalAnswered > 0 ||
      gameState.elapsedSec > 0 ||
      keysCollected > 0 ||
      gameState.score > 0
    );
  }, [gameState.totalAnswered, gameState.elapsedSec, keysCollected, gameState.score]);

  const pushPopup = useCallback(
    (text: string, tone: FloatingPopup['tone'], x = 50, y = 26) => {
      const id = ++popupIdRef.current;
      setPopups((prev) => [...prev, { id, text, tone, x, y }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 980);
    },
    []
  );

  const triggerConfetti = useCallback(() => {
    setConfettiActive(true);
    setConfettiKey((k) => k + 1);
    window.setTimeout(() => {
      setConfettiActive(false);
    }, 3600);
  }, []);

  const handleToggleSound = () => {
    setGameState((prev) => {
      const nextEnabled = !prev.soundEnabled;
      soundEngine.setEnabled(nextEnabled);
      if (nextEnabled) {
        soundEngine.click();
      }
      return { ...prev, soundEnabled: nextEnabled };
    });
  };

  const handleStartNew = (playerName: string) => {
    soundEngine.click();
    setGameState((prev) => ({
      ...createFreshState(playerName, prev.records, prev.soundEnabled),
      lastPlayedAt: new Date().toISOString(),
    }));
    setScreen('MAP');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinue = (playerName: string) => {
    soundEngine.click();
    setGameState((prev) => ({
      ...prev,
      playerName,
      lastPlayedAt: new Date().toISOString(),
    }));
    setScreen('MAP');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearRecords = () => {
    soundEngine.click();
    setGameState((prev) => ({ ...prev, records: [] }));
  };

  const handleSelectStagePlay = (stageId: StageId) => {
    soundEngine.click();
    setActiveStageId(stageId);
    if (stageId === 'vault') {
      if (keysCollected >= REQUIRED_KEYS_FOR_VAULT) {
        setScreen('VAULT');
      }
    } else if (gameState.stages[stageId].unlocked) {
      setScreen('QUIZ');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSpendCoins = (amount: number, label: string): boolean => {
    if (gameState.coins < amount) return false;
    setGameState((prev) => ({
      ...prev,
      coins: Math.max(0, prev.coins - amount),
      hintsUsed: prev.hintsUsed + 1,
    }));
    pushPopup(`-${amount} เหรียญ (${label})`, 'blue', 50, 32);
    return true;
  };

  const handleCorrectAnswer = (points: number, coins: number, newStreak: number) => {
    setGameState((prev) => ({
      ...prev,
      coins: prev.coins + coins,
      totalAnswered: prev.totalAnswered + 1,
      totalCorrect: prev.totalCorrect + 1,
      streak: newStreak,
      maxStreak: Math.max(prev.maxStreak, newStreak),
    }));
    soundEngine.coin();
    pushPopup(`+${points} คะแนน`, 'green', 44, 28);
    pushPopup(`+${coins} เหรียญ`, 'gold', 58, 34);
  };

  const handleWrongAnswer = () => {
    setGameState((prev) => ({
      ...prev,
      totalAnswered: prev.totalAnswered + 1,
      streak: 0,
    }));
  };

  const handleStageComplete = (payload: StageFinishPayload) => {
    if (payload.passed) {
      triggerConfetti();
    }

    setGameState((prev) => {
      const stagePrev = prev.stages[payload.stageId];
      const nextBestScore = Math.max(stagePrev.bestScore, payload.stageScore);
      const scoreDelta = payload.passed
        ? Math.max(0, nextBestScore - stagePrev.bestScore)
        : 0;

      const updatedStages = {
        ...prev.stages,
        [payload.stageId]: {
          ...stagePrev,
          completed: stagePrev.completed || payload.passed,
          hasKey: stagePrev.hasKey || payload.passed,
          bestScore: nextBestScore,
          bestTimeSec:
            payload.passed
              ? stagePrev.bestTimeSec === null
                ? payload.stageTimeSec
                : Math.min(stagePrev.bestTimeSec, payload.stageTimeSec)
              : stagePrev.bestTimeSec,
          stars: Math.max(stagePrev.stars, payload.stars),
          attempts: stagePrev.attempts + 1,
        },
      };

      // Unlock next stage automatically upon passing
      if (payload.passed) {
        const nextStageId = NEXT_STAGE_ORDER[payload.stageId];
        if (nextStageId) {
          updatedStages[nextStageId] = {
            ...updatedStages[nextStageId],
            unlocked: true,
          };
        }
      }

      // Compute clean cumulative score from best scores across stages + vault bonus if already unlocked
      const stagesScoreSum = (['jungle', 'lagoon', 'cave', 'ruins'] as StageId[]).reduce(
        (sum, id) => sum + updatedStages[id].bestScore,
        0
      );
      const vaultBonus = prev.chestUnlocked ? 500 : 0;

      if (payload.passed && !stagePrev.hasKey) {
        pushPopup(`ได้รับ${STAGE_MAP[payload.stageId].keyName}!`, 'gold', 50, 22);
      } else if (scoreDelta > 0) {
        pushPopup(`สถิติใหม่ +${scoreDelta} คะแนน!`, 'green', 50, 22);
      }

      return {
        ...prev,
        score: stagesScoreSum + vaultBonus,
        coins: prev.coins + payload.stageCoinsEarned,
        stages: updatedStages,
        lastPlayedAt: new Date().toISOString(),
      };
    });
  };

  const handleUnlockTreasure = () => {
    triggerConfetti();

    setGameState((prev) => {
      if (prev.chestUnlocked) return prev;

      const stagesScoreSum = (['jungle', 'lagoon', 'cave', 'ruins'] as StageId[]).reduce(
        (sum, id) => sum + prev.stages[id].bestScore,
        0
      );
      const finalScore = stagesScoreSum + 500;
      const finalCoins = prev.coins + 300;
      const accuracy =
        prev.totalAnswered > 0
          ? Math.round((prev.totalCorrect / prev.totalAnswered) * 100)
          : 100;

      const newRecord: PlayerRecord = {
        id: `${Date.now()}`,
        playerName: prev.playerName || 'นักล่าสมบัติ',
        totalScore: finalScore,
        totalTimeSec: prev.elapsedSec,
        coins: finalCoins,
        accuracy,
        rankTitle: getRankTitle(finalScore, accuracy),
        completedAt: new Date().toISOString(),
      };

      const updatedRecords = [newRecord, ...prev.records]
        .sort((a, b) =>
          b.totalScore !== a.totalScore
            ? b.totalScore - a.totalScore
            : a.totalTimeSec - b.totalTimeSec
        )
        .slice(0, 10);

      pushPopup('+500 คะแนนพิชิตเกาะ!', 'green', 44, 24);
      pushPopup('+300 เหรียญทอง!', 'gold', 58, 30);

      return {
        ...prev,
        score: finalScore,
        coins: finalCoins,
        chestUnlocked: true,
        stages: {
          ...prev.stages,
          vault: {
            ...prev.stages.vault,
            unlocked: true,
            completed: true,
            hasKey: true,
            stars: 3,
            bestScore: 500,
            bestTimeSec: prev.elapsedSec,
            attempts: prev.stages.vault.attempts + 1,
          },
        },
        records: updatedRecords,
        lastPlayedAt: new Date().toISOString(),
      };
    });
  };

  const handleRestartAll = () => {
    soundEngine.click();
    setGameState((prev) => ({
      ...createFreshState(prev.playerName, prev.records, prev.soundEnabled),
      lastPlayedAt: new Date().toISOString(),
    }));
    setScreen('MAP');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    soundEngine.click();
    setScreen('START');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoMap = () => {
    soundEngine.click();
    setScreen('MAP');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EFE2] text-[#2B1B10]">
      <GameHeader
        screen={screen}
        playerName={gameState.playerName}
        coins={gameState.coins}
        keysCollected={keysCollected}
        score={gameState.score}
        elapsedSec={gameState.elapsedSec}
        soundEnabled={gameState.soundEnabled}
        onToggleSound={handleToggleSound}
        onGoHome={handleGoHome}
        onGoMap={handleGoMap}
      />

      <main className="flex-1">
        {screen === 'START' && (
          <StartScreen
            savedState={gameState}
            hasExistingProgress={hasExistingProgress}
            keysCollected={keysCollected}
            onStartNew={handleStartNew}
            onContinue={handleContinue}
            onClearRecords={handleClearRecords}
          />
        )}

        {screen === 'MAP' && (
          <MapScreen
            savedState={gameState}
            keysCollected={keysCollected}
            onSelectStagePlay={handleSelectStagePlay}
            onOpenVictorySummary={() => {
              soundEngine.click();
              setScreen('VICTORY');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRestartAll={handleRestartAll}
          />
        )}

        {screen === 'QUIZ' && (
          <QuizScreen
            stage={STAGE_MAP[activeStageId]}
            playerCoins={gameState.coins}
            alreadyHasKey={gameState.stages[activeStageId].hasKey}
            onSpendCoins={handleSpendCoins}
            onFreeHintUsed={() =>
              setGameState((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }))
            }
            onCorrectAnswer={handleCorrectAnswer}
            onWrongAnswer={handleWrongAnswer}
            onStageComplete={handleStageComplete}
            onBackToMap={handleGoMap}
          />
        )}

        {screen === 'VAULT' && (
          <VaultScreen
            alreadyUnlocked={gameState.chestUnlocked}
            onUnlockTreasure={handleUnlockTreasure}
            onGoVictory={() => {
              soundEngine.click();
              setScreen('VICTORY');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToMap={handleGoMap}
          />
        )}

        {screen === 'VICTORY' && (
          <VictoryScreen
            savedState={gameState}
            onPlayAgain={handleRestartAll}
            onBackToMap={handleGoMap}
          />
        )}
      </main>

      <ConfettiBurst active={confettiActive} triggerKey={confettiKey} />
      <FloatingPopupsLayer popups={popups} />
    </div>
  );
}
