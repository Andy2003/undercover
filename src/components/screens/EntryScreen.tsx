import type { Assignment } from '../../types';

type EntryScreenProps = {
  playerTarget: number;
  entryIndex: number;
  entryNameInput: string;
  entryShowSecret: boolean;
  currentAssignment: Assignment | null;
  savedNames: string[];
  nameError: string;
  isLastPlayer: boolean;
  onSetEntryNameInput: (value: string) => void;
  onPickSavedName: (name: string) => void;
  onConfirmName: () => void;
  onEditName: () => void;
  onPrevPlayer: () => void;
  onNextPlayer: () => void;
  onBackSetup: () => void;
  onBackWords: () => void;
};

export function EntryScreen({
  playerTarget,
  entryIndex,
  entryNameInput,
  entryShowSecret,
  currentAssignment,
  savedNames,
  nameError,
  isLastPlayer,
  onSetEntryNameInput,
  onPickSavedName,
  onConfirmName,
  onEditName,
  onPrevPlayer,
  onNextPlayer,
  onBackSetup,
  onBackWords
}: EntryScreenProps) {
  if (!currentAssignment) return null;

  return (
    <section className="card">
      <h2>
        Spieler {entryIndex + 1} von {playerTarget}
      </h2>

      {!entryShowSecret ? (
        <>
          <p className="muted">Gerät an die nächste Person geben und Namen eingeben.</p>
          <div className="row">
            <input
              value={entryNameInput}
              onChange={(e) => onSetEntryNameInput(e.target.value)}
              placeholder="Dein Name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') onConfirmName();
              }}
            />
            <button onClick={onConfirmName}>Name bestätigen</button>
          </div>

          {nameError && <p className="warn">Fehler: {nameError}</p>}

          <p className="label">Oder aus gespeicherten Namen wählen:</p>
          <div className="chips">
            {savedNames.length === 0 && <p className="muted">Keine passenden gespeicherten Namen übrig.</p>}
            {savedNames.map((name) => (
              <button key={name} type="button" className="small" onClick={() => onPickSavedName(name)}>
                {name}
              </button>
            ))}
          </div>

          <div className="row">
            <button onClick={onBackSetup}>Zurück zu Einstellungen</button>
            <button onClick={onBackWords}>Zurück zur Wortliste</button>
            <button onClick={onPrevPlayer} disabled={entryIndex === 0}>
              Vorheriger Spieler
            </button>
          </div>
        </>
      ) : (
        <div className="center">
          <p>
            Name: <strong>{currentAssignment.name}</strong>
          </p>
          <div className="secret-box">
            {currentAssignment.role === 'mr_white' ? (
              <p>
                Du bist <strong>Mr. White</strong>. Du bekommst keinen Begriff.
              </p>
            ) : (
              <p>
                Dein Begriff: <strong>{currentAssignment.word}</strong>
              </p>
            )}
          </div>

          <div className="row center-row">
            <button onClick={onEditName}>Name ändern</button>
            <button onClick={onNextPlayer}>{isLastPlayer ? 'Spiel starten' : 'Verdecken & weitergeben'}</button>
          </div>
        </div>
      )}
    </section>
  );
}
