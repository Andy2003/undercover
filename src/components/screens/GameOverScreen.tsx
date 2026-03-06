import type { Assignment, WordPair } from '../../types';

type MrWhiteGuessResult = {
  guess: string;
  correct: boolean;
} | null;

type GameOverScreenProps = {
  gameMessage: string;
  assignments: Assignment[];
  pairInPlay: WordPair | null;
  mrWhiteGuessResult: MrWhiteGuessResult;
  onRestartSameNames: () => void;
  onBackSetup: () => void;
};

export function GameOverScreen({
  gameMessage,
  assignments,
  pairInPlay,
  mrWhiteGuessResult,
  onRestartSameNames,
  onBackSetup
}: GameOverScreenProps) {
  const hasMrWhite = assignments.some((p) => p.role === 'mr_white');

  return (
    <section className="card center">
      <h2>Spiel beendet</h2>
      <p>{gameMessage}</p>

      {hasMrWhite && mrWhiteGuessResult && (
        <p className={mrWhiteGuessResult.correct ? 'info' : 'warn'}>
          Mr. White Tipp: "{mrWhiteGuessResult.guess}" -{' '}
          {mrWhiteGuessResult.correct ? 'richtig erraten' : 'nicht richtig erraten'}
        </p>
      )}

      <details>
        <summary>Rollen anzeigen</summary>
        <ul>
          {assignments.map((p) => (
            <li key={p.name}>
              {p.name}: {p.role === 'civilian' ? 'Zivilist' : p.role === 'undercover' ? 'Undercover' : 'Mr. White'} | Begriff:{' '}
              {p.role === 'mr_white' ? '—' : p.word}
            </li>
          ))}
        </ul>
        {pairInPlay && (
          <p className="muted">
            Verwendetes Begriffspaar: {pairInPlay.civilian} / {pairInPlay.undercover}
          </p>
        )}
      </details>

      <div className="row center-row">
        <button onClick={onRestartSameNames}>Noch ein Spiel mit gleichen Namen</button>
        <button onClick={onBackSetup}>Zurück zu Einstellungen</button>
      </div>
    </section>
  );
}
