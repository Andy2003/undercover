import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_WORD_PAIRS, STORAGE_KEYS } from './constants';
import { EntryScreen } from './components/screens/EntryScreen';
import { GameOverScreen } from './components/screens/GameOverScreen';
import { MrWhiteGuessScreen } from './components/screens/MrWhiteGuessScreen';
import { RevealScreen } from './components/screens/RevealScreen';
import { RoundScreen } from './components/screens/RoundScreen';
import { SetupScreen } from './components/screens/SetupScreen';
import { WordListScreen } from './components/screens/WordListScreen';
import type { Assignment, Phase, WordPair } from './types';
import { parseCsvPairs, toCsv } from './utils/csv';
import {
  buildAssignments,
  countAlive,
  maxMrWhites,
  maxUndercovers,
  pickRandom,
  randomClueStarterIndex
} from './utils/game';
import { isFuzzyWordMatch } from './utils/stringMatch';
import { loadJson, saveJson } from './utils/storage';

type MrWhiteGuessResult = {
  guess: string;
  correct: boolean;
} | null;

function roleLabel(role: Assignment['role']): string {
  if (role === 'undercover') return 'Undercover';
  if (role === 'mr_white') return 'Mr. White';
  return 'Zivilist';
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function pairKey(pair: WordPair): string {
  const [a, b] = [normalizeToken(pair.civilian), normalizeToken(pair.undercover)].sort();
  return `${a}||${b}`;
}

function decodePairKey(key: string): WordPair {
  const [a = '', b = ''] = key.split('||');
  return { civilian: a, undercover: b };
}

export default function App() {
  const [playersLib, setPlayersLib] = useState<string[]>(() => loadJson(STORAGE_KEYS.players, []));
  const [wordPairs, setWordPairs] = useState<WordPair[]>(() =>
    loadJson(STORAGE_KEYS.wordPairs, DEFAULT_WORD_PAIRS)
  );
  const [usedPairKeys, setUsedPairKeys] = useState<string[]>(() => loadJson(STORAGE_KEYS.usedPairs, []));

  const [phase, setPhase] = useState<Phase>('setup');

  const [playerTarget, setPlayerTarget] = useState(3);
  const [undercovers, setUndercovers] = useState(1);
  const [mrWhites, setMrWhites] = useState(1);

  const [csvInput, setCsvInput] = useState('');
  const [csvMessage, setCsvMessage] = useState('');
  const [blacklistInput, setBlacklistInput] = useState('');

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [pairInPlay, setPairInPlay] = useState<WordPair | null>(null);
  const [currentStarter, setCurrentStarter] = useState(-1);

  const [entryIndex, setEntryIndex] = useState(0);
  const [entryNameInput, setEntryNameInput] = useState('');
  const [entryShowSecret, setEntryShowSecret] = useState(false);
  const [entryNameError, setEntryNameError] = useState('');

  const [revealIndex, setRevealIndex] = useState(0);
  const [showRevealSecret, setShowRevealSecret] = useState(false);

  const [votedOutIndex, setVotedOutIndex] = useState(-1);
  const [mrWhiteGuess, setMrWhiteGuess] = useState('');
  const [mrWhiteGuessResult, setMrWhiteGuessResult] = useState<MrWhiteGuessResult>(null);
  const [gameMessage, setGameMessage] = useState('');
  const [popupMessage, setPopupMessage] = useState('');

  useEffect(() => {
    saveJson(STORAGE_KEYS.players, playersLib);
  }, [playersLib]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.wordPairs, wordPairs);
  }, [wordPairs]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.usedPairs, usedPairKeys);
  }, [usedPairKeys]);

  useEffect(() => {
    setUndercovers((prev) => Math.min(prev, maxUndercovers(playerTarget, mrWhites)));
  }, [playerTarget, mrWhites]);

  useEffect(() => {
    setMrWhites((prev) => Math.min(prev, maxMrWhites(playerTarget, undercovers)));
  }, [playerTarget, undercovers]);

  const usedSet = useMemo(() => new Set(usedPairKeys), [usedPairKeys]);
  const remainingPairs = useMemo(
    () => wordPairs.filter((pair) => !usedSet.has(pairKey(pair))),
    [wordPairs, usedSet]
  );

  const blacklistPairs = useMemo(() => {
    return usedPairKeys.map((key) => {
      const found = wordPairs.find((pair) => pairKey(pair) === key);
      return found ?? decodePairKey(key);
    });
  }, [usedPairKeys, wordPairs]);

  const civiliansCount = playerTarget - (undercovers + mrWhites);

  const hasMinPlayers = playerTarget >= 3;
  const hasWordPairs = wordPairs.length > 0;
  const hasRemainingPairs = remainingPairs.length > 0;
  const hasAtMostOneMrWhite = mrWhites <= 1;
  const hasValidSum = civiliansCount >= 0;
  const hasCivilianSideMajority = civiliansCount + mrWhites > undercovers;

  const setupErrors = [
    !hasMinPlayers ? 'mindestens 3 Spieler' : '',
    !hasWordPairs ? 'mindestens 1 Wortpaar' : '',
    !hasRemainingPairs ? 'keine übrigen Wortpaare mehr verfügbar' : '',
    !hasAtMostOneMrWhite ? 'maximal 1 Mr. White' : '',
    !hasValidSum ? 'Rollen-Summe darf Spieleranzahl nicht übersteigen' : '',
    !hasCivilianSideMajority ? 'Zivilisten + Mr. White muss größer als Undercover sein' : ''
  ].filter(Boolean);

  const canStartGame = setupErrors.length === 0;

  const alivePlayers = useMemo(
    () => assignments.map((p, idx) => ({ ...p, idx })).filter((p) => p.alive),
    [assignments]
  );

  const currentEntry = assignments[entryIndex] ?? null;

  const usedNames = assignments
    .map((a, idx) => (idx === entryIndex ? '' : a.name.trim()))
    .filter((n) => Boolean(n));

  const savedNamesForEntry = playersLib.filter((name) => !usedNames.includes(name));

  function importCsv(): void {
    const parsed = parseCsvPairs(csvInput);
    if (!parsed.length) {
      setCsvMessage('Keine gültigen Zeilen gefunden. Format: zivilist,undercover');
      return;
    }
    setWordPairs(parsed);
    setCsvMessage(`${parsed.length} Wortpaare importiert.`);
  }

  function exportCsv(): void {
    setCsvInput(toCsv(wordPairs));
    setCsvMessage('Wortliste in das Textfeld exportiert.');
  }

  function addUsedPair(pair: WordPair): void {
    const key = pairKey(pair);
    setUsedPairKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }

  function chooseUnusedPairOrFail(): WordPair | null {
    if (remainingPairs.length === 0) {
      setGameMessage('Keine übrigen Wortpaare mehr verfügbar. Bitte Blacklist prüfen.');
      setPhase('setup');
      return null;
    }

    const pair = pickRandom(remainingPairs);
    addUsedPair(pair);
    return pair;
  }

  function resetRoundState(): void {
    setCurrentStarter(-1);
    setVotedOutIndex(-1);
    setMrWhiteGuess('');
    setMrWhiteGuessResult(null);
    setGameMessage('');
    setPopupMessage('');
  }

  function resetAllState(): void {
    setAssignments([]);
    setPairInPlay(null);
    setEntryIndex(0);
    setEntryNameInput('');
    setEntryShowSecret(false);
    setEntryNameError('');
    setRevealIndex(0);
    setShowRevealSecret(false);
    resetRoundState();
  }

  function startEntryFlow(): void {
    if (!canStartGame) return;

    const pair = chooseUnusedPairOrFail();
    if (!pair) return;

    const placeholders = Array.from({ length: playerTarget }, (_, idx) => `Spieler ${idx + 1}`);
    const created = buildAssignments(placeholders, { undercovers, mrWhites }, pair).map((a) => ({
      ...a,
      name: ''
    }));

    setPairInPlay(pair);
    setAssignments(created);
    setEntryIndex(0);
    setEntryNameInput('');
    setEntryShowSecret(false);
    setEntryNameError('');
    resetRoundState();
    setPhase('entry');
  }

  function startRevealFlowWithNames(names: string[]): void {
    if (!canStartGame) return;

    const pair = chooseUnusedPairOrFail();
    if (!pair) return;

    const created = buildAssignments(names, { undercovers, mrWhites }, pair);

    setPairInPlay(pair);
    setAssignments(created);
    setRevealIndex(0);
    setShowRevealSecret(false);
    resetRoundState();
    setPhase('reveal');
  }

  function confirmEntryName(): void {
    const clean = entryNameInput.trim();
    if (!clean) {
      setEntryNameError('Bitte Namen eingeben.');
      return;
    }

    if (usedNames.includes(clean)) {
      setEntryNameError('Name wurde bereits verwendet.');
      return;
    }

    setAssignments((prev) =>
      prev.map((a, idx) =>
        idx === entryIndex
          ? {
              ...a,
              name: clean
            }
          : a
      )
    );

    setPlayersLib((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setEntryNameError('');
    setEntryShowSecret(true);
  }

  function goPrevEntry(): void {
    if (entryIndex === 0) return;

    const nextIndex = entryIndex - 1;
    setEntryIndex(nextIndex);
    setEntryShowSecret(false);
    setEntryNameError('');
    setEntryNameInput(assignments[nextIndex]?.name ?? '');
  }

  function nextEntryOrStartRound(): void {
    if (!entryShowSecret) return;

    if (entryIndex < playerTarget - 1) {
      const nextIndex = entryIndex + 1;
      setEntryIndex(nextIndex);
      setEntryShowSecret(false);
      setEntryNameError('');
      setEntryNameInput(assignments[nextIndex]?.name ?? '');
      return;
    }

    const starter = randomClueStarterIndex(assignments);
    setCurrentStarter(starter);
    setPhase('round');
  }

  function finishRevealTurn(): void {
    if (revealIndex < assignments.length - 1) {
      setRevealIndex((prev) => prev + 1);
      setShowRevealSecret(false);
      return;
    }

    const starter = randomClueStarterIndex(assignments);
    setCurrentStarter(starter);
    setPhase('round');
  }

  function handleGameResult(result: 'civilians' | 'infiltrators'): void {
    if (result === 'civilians') {
      setGameMessage('Zivilisten gewinnen: Alle Infiltratoren sind raus.');
    } else {
      setGameMessage('Infiltratoren gewinnen: Nur noch ein Zivilist lebt.');
    }
    setPhase('game_over');
  }

  function resolveWinOrContinue(nextAssignments: Assignment[], roundMessage?: string): void {
    const aliveCivilians = countAlive(nextAssignments, 'civilian');
    const aliveUndercovers = countAlive(nextAssignments, 'undercover');
    const aliveMrWhite = countAlive(nextAssignments, 'mr_white');

    if (aliveUndercovers === 0 && aliveMrWhite === 0) {
      handleGameResult('civilians');
      return;
    }

    if (aliveCivilians <= 1) {
      handleGameResult('infiltrators');
      return;
    }

    const nextStarter = randomClueStarterIndex(nextAssignments);
    setCurrentStarter(nextStarter);
    setVotedOutIndex(-1);
    setPhase('round');
    setGameMessage(roundMessage ?? 'Nächste Runde: Hinweis geben und abstimmen.');
  }

  function eliminateSelected(): void {
    if (votedOutIndex < 0) return;

    const eliminated = assignments[votedOutIndex];
    if (!eliminated) return;

    const nextAssignments = assignments.map((p, idx) =>
      idx === votedOutIndex
        ? {
            ...p,
            alive: false
          }
        : p
    );

    setAssignments(nextAssignments);
    const revealText = `${eliminated.name} war ${roleLabel(eliminated.role)}.`;
    setPopupMessage(revealText);

    if (eliminated.role === 'mr_white') {
      setPhase('mrwhite_guess');
      setGameMessage(`${revealText} Mr. White darf einen Begriff raten.`);
      return;
    }

    resolveWinOrContinue(nextAssignments);
  }

  function submitMrWhiteGuess(): void {
    const guess = mrWhiteGuess.trim();
    const target = pairInPlay?.civilian?.trim() || '';
    const correct = isFuzzyWordMatch(guess, target);

    setMrWhiteGuessResult({ guess, correct });

    if (correct) {
      handleGameResult('infiltrators');
      return;
    }

    resolveWinOrContinue(assignments);
  }

  function markMrWhiteWrongWithoutGuess(): void {
    setMrWhiteGuessResult({ guess: mrWhiteGuess.trim() || '(kein Tipp)', correct: false });
    resolveWinOrContinue(assignments);
  }

  function backToSetup(): void {
    resetAllState();
    setPhase('setup');
  }

  function restartWithSameNames(): void {
    const names = assignments.map((a) => a.name).filter((n) => Boolean(n));
    if (names.length !== assignments.length || names.length < 3) {
      backToSetup();
      return;
    }
    startRevealFlowWithNames(names);
  }

  function increaseUndercovers(): void {
    setUndercovers((prev) => Math.min(prev + 1, maxUndercovers(playerTarget, mrWhites)));
  }

  function decreaseUndercovers(): void {
    setUndercovers((prev) => Math.max(0, prev - 1));
  }

  function increaseMrWhites(): void {
    setMrWhites((prev) => Math.min(prev + 1, maxMrWhites(playerTarget, undercovers)));
  }

  function decreaseMrWhites(): void {
    setMrWhites((prev) => Math.max(0, prev - 1));
  }

  function addBlacklistEntry(): void {
    const [a, b] = blacklistInput.split(',').map((p) => p.trim());
    if (!a || !b) {
      setCsvMessage('Blacklist-Format: wort1,wort2');
      return;
    }

    const key = pairKey({ civilian: a, undercover: b });
    setUsedPairKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setBlacklistInput('');
  }

  function removeBlacklistEntry(pair: WordPair): void {
    const key = pairKey(pair);
    setUsedPairKeys((prev) => prev.filter((k) => k !== key));
  }

  return (
    <main className="app">
      <header className="hero">
        <h1>Undercover</h1>
        <p>Lokales Partyspiel für ein Gerät</p>
      </header>

      {phase === 'setup' && (
        <SetupScreen
          playerTarget={playerTarget}
          onPlayerTargetChange={setPlayerTarget}
          undercovers={undercovers}
          mrWhites={mrWhites}
          civiliansCount={Math.max(0, civiliansCount)}
          onIncreaseUndercovers={increaseUndercovers}
          onDecreaseUndercovers={decreaseUndercovers}
          onIncreaseMrWhites={increaseMrWhites}
          onDecreaseMrWhites={decreaseMrWhites}
          canIncreaseUndercovers={undercovers < maxUndercovers(playerTarget, mrWhites)}
          canIncreaseMrWhites={mrWhites < maxMrWhites(playerTarget, undercovers)}
          errors={setupErrors}
          remainingCount={remainingPairs.length}
          onOpenWords={() => setPhase('words')}
          onStart={startEntryFlow}
        />
      )}

      {phase === 'words' && (
        <WordListScreen
          csvInput={csvInput}
          csvMessage={csvMessage}
          wordPairsCount={wordPairs.length}
          usedPairs={blacklistPairs}
          blacklistInput={blacklistInput}
          onBlacklistInputChange={setBlacklistInput}
          onAddToBlacklist={addBlacklistEntry}
          onRemoveFromBlacklist={removeBlacklistEntry}
          onClearBlacklist={() => setUsedPairKeys([])}
          onCsvInputChange={setCsvInput}
          onImportCsv={importCsv}
          onExportCsv={exportCsv}
          onLoadDefault={() => {
            setWordPairs(DEFAULT_WORD_PAIRS);
            setCsvMessage('Standard-Wortliste wiederhergestellt.');
          }}
          onBack={() => setPhase('setup')}
        />
      )}

      {phase === 'entry' && (
        <EntryScreen
          playerTarget={playerTarget}
          entryIndex={entryIndex}
          entryNameInput={entryNameInput}
          entryShowSecret={entryShowSecret}
          currentAssignment={currentEntry}
          savedNames={savedNamesForEntry}
          nameError={entryNameError}
          isLastPlayer={entryIndex === playerTarget - 1}
          onSetEntryNameInput={setEntryNameInput}
          onPickSavedName={(name) => {
            setEntryNameInput(name);
            setEntryNameError('');
          }}
          onConfirmName={confirmEntryName}
          onEditName={() => setEntryShowSecret(false)}
          onPrevPlayer={goPrevEntry}
          onNextPlayer={nextEntryOrStartRound}
          onBackSetup={backToSetup}
          onBackWords={() => setPhase('words')}
        />
      )}

      {phase === 'reveal' && assignments[revealIndex] && (
        <RevealScreen
          current={assignments[revealIndex]}
          showSecret={showRevealSecret}
          onShowSecret={() => setShowRevealSecret(true)}
          onNext={finishRevealTurn}
        />
      )}

      {phase === 'round' && (
        <RoundScreen
          startPlayerName={assignments[currentStarter]?.name ?? '-'}
          startPlayerIndex={currentStarter}
          aliveCivilians={countAlive(assignments, 'civilian')}
          aliveUndercovers={countAlive(assignments, 'undercover')}
          gameMessage={gameMessage}
          alivePlayers={alivePlayers}
          assignments={assignments}
          votedOutIndex={votedOutIndex}
          onSelectVote={setVotedOutIndex}
          onConfirmElimination={eliminateSelected}
          onAbort={backToSetup}
        />
      )}

      {phase === 'mrwhite_guess' && (
        <MrWhiteGuessScreen
          gameMessage={gameMessage}
          mrWhiteGuess={mrWhiteGuess}
          onGuessChange={setMrWhiteGuess}
          onSubmitGuess={submitMrWhiteGuess}
          onWrongGuess={markMrWhiteWrongWithoutGuess}
        />
      )}

      {phase === 'game_over' && (
        <GameOverScreen
          gameMessage={gameMessage}
          assignments={assignments}
          pairInPlay={pairInPlay}
          mrWhiteGuessResult={mrWhiteGuessResult}
          onRestartSameNames={restartWithSameNames}
          onBackSetup={backToSetup}
        />
      )}

      {popupMessage && (
        <div className="popup-backdrop" onClick={() => setPopupMessage('')}>
          <div className="popup-card" onClick={(e) => e.stopPropagation()}>
            <p>{popupMessage}</p>
            <button onClick={() => setPopupMessage('')}>Weiter</button>
          </div>
        </div>
      )}
    </main>
  );
}
