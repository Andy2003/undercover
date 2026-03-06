import { useState } from 'react';

type RuleFlags = {
  hasMinPlayers: boolean;
  hasWordPairs: boolean;
  hasAtMostOneMrWhite: boolean;
  hasValidSum: boolean;
  hasCivilianSideMajority: boolean;
  hasExactPlayerCount: boolean;
};

type PlayersScreenProps = {
  newPlayer: string;
  playersLib: string[];
  selectedPlayers: string[];
  playerTarget: number;
  civiliansCount: number;
  undercovers: number;
  mrWhites: number;
  canStartRound: boolean;
  ruleFlags: RuleFlags;
  onSetNewPlayer: (value: string) => void;
  onAddPlayer: () => void;
  onToggleSelected: (name: string, checked: boolean) => void;
  onRemoveLibPlayer: (name: string) => void;
  onDragStart: (index: number) => void;
  onDropAt: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onBack: () => void;
  onStart: () => void;
};

export function PlayersScreen({
  newPlayer,
  playersLib,
  selectedPlayers,
  playerTarget,
  civiliansCount,
  undercovers,
  mrWhites,
  canStartRound,
  ruleFlags,
  onSetNewPlayer,
  onAddPlayer,
  onToggleSelected,
  onRemoveLibPlayer,
  onDragStart,
  onDropAt,
  onMoveUp,
  onMoveDown,
  onBack,
  onStart
}: PlayersScreenProps) {
  const [dropIndex, setDropIndex] = useState(-1);

  return (
    <section className="card">
      <h2>Spieler</h2>
      <p className="muted">Name eingeben oder aus gespeicherten Namen auswaehlen.</p>
      <p className="muted">
        Ausgewaehlt: {selectedPlayers.length} / {playerTarget}
      </p>

      <div className="row">
        <input
          value={newPlayer}
          onChange={(e) => onSetNewPlayer(e.target.value)}
          placeholder="Spielername"
          onKeyDown={(e) => {
            if (e.key === 'Enter') onAddPlayer();
          }}
        />
        <button onClick={onAddPlayer}>Hinzufuegen</button>
      </div>

      <p className="label">Gespeicherte Namen</p>
      <div className="chips">
        {playersLib.length === 0 && <p className="muted">Noch keine gespeicherten Namen.</p>}
        {playersLib.map((name) => {
          const selected = selectedPlayers.includes(name);
          return (
            <div key={name} className={`chip ${selected ? 'selected' : ''}`}>
              <label>
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={(e) => onToggleSelected(name, e.target.checked)}
                />
                {name}
              </label>
              <button className="small danger" onClick={() => onRemoveLibPlayer(name)}>
                x
              </button>
            </div>
          );
        })}
      </div>

      <p className="label">Sitzreihenfolge (Drag & Drop)</p>
      <ol className="selected-order">
        {selectedPlayers.map((name, idx) => (
          <li
            key={name}
            className={dropIndex === idx ? 'insert-target' : ''}
            onDragOver={(e) => {
              e.preventDefault();
              setDropIndex(idx);
            }}
            onDragLeave={() => setDropIndex((prev) => (prev === idx ? -1 : prev))}
            onDragEnd={() => setDropIndex(-1)}
            onDrop={() => {
              onDropAt(idx);
              setDropIndex(-1);
            }}
          >
            <div className="order-item">
              <div className="order-left">
                <span
                  className="drag-handle"
                  draggable
                  title="Zum Verschieben ziehen"
                  onDragStart={() => onDragStart(idx)}
                  onDragEnd={() => setDropIndex(-1)}
                >
                  ≡
                </span>
                <span>{name}</span>
              </div>
              <div className="order-actions">
                <button
                  type="button"
                  className="small"
                  onClick={() => onMoveUp(idx)}
                  disabled={idx === 0}
                >
                  hoch
                </button>
                <button
                  type="button"
                  className="small"
                  onClick={() => onMoveDown(idx)}
                  disabled={idx === selectedPlayers.length - 1}
                >
                  runter
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <p className="muted">
        Rollen aktiv: {undercovers} Undercover, {mrWhites} Mr. White, {civiliansCount} Zivilisten
      </p>

      {!canStartRound && (
        <div className="warn">
          {!ruleFlags.hasExactPlayerCount && <p>Fehler: genau {playerTarget} Spieler auswaehlen</p>}
          {!ruleFlags.hasMinPlayers && <p>Fehler: mindestens 3 Spieler</p>}
          {!ruleFlags.hasWordPairs && <p>Fehler: mindestens 1 Wortpaar</p>}
          {!ruleFlags.hasAtMostOneMrWhite && <p>Fehler: maximal 1 Mr. White</p>}
          {!ruleFlags.hasValidSum && <p>Fehler: Rollen-Summe darf Spieleranzahl nicht uebersteigen</p>}
          {!ruleFlags.hasCivilianSideMajority && (
            <p>Fehler: Zivilisten + Mr. White muss groesser als Undercover sein</p>
          )}
        </div>
      )}

      <div className="row">
        <button onClick={onBack}>Zurueck</button>
        <button onClick={onStart} disabled={!canStartRound}>
          Spiel starten
        </button>
      </div>
    </section>
  );
}
