import { RoleControl } from '../RoleControl';
type SetupScreenProps = {
  playerTarget: number;
  onPlayerTargetChange: (value: number) => void;
  undercovers: number;
  mrWhites: number;
  civiliansCount: number;
  onIncreaseUndercovers: () => void;
  onDecreaseUndercovers: () => void;
  onIncreaseMrWhites: () => void;
  onDecreaseMrWhites: () => void;
  canIncreaseUndercovers: boolean;
  canIncreaseMrWhites: boolean;
  errors: string[];
  remainingCount: number;
  onOpenWords: () => void;
  onStart: () => void;
};

export function SetupScreen({
  playerTarget,
  onPlayerTargetChange,
  undercovers,
  mrWhites,
  civiliansCount,
  onIncreaseUndercovers,
  onDecreaseUndercovers,
  onIncreaseMrWhites,
  onDecreaseMrWhites,
  canIncreaseUndercovers,
  canIncreaseMrWhites,
  errors,
  remainingCount,
  onOpenWords,
  onStart
}: SetupScreenProps) {
  return (
    <section className="card">
      <h2>Spiel-Einstellungen</h2>

      <label className="block">
        Anzahl Spieler: <strong>{playerTarget}</strong>
      </label>
      <input
        type="range"
        min={3}
        max={20}
        value={playerTarget}
        onChange={(e) => onPlayerTargetChange(Number(e.target.value))}
      />

      <div className="roles-column">
        <div className="role-control static">
          <span>{civiliansCount} Zivilisten</span>
        </div>
        <RoleControl
          label="Undercover"
          value={undercovers}
          onMinus={onDecreaseUndercovers}
          onPlus={onIncreaseUndercovers}
          disableMinus={undercovers <= 0}
          disablePlus={!canIncreaseUndercovers}
        />
        <RoleControl
          label="Mr. White"
          value={mrWhites}
          onMinus={onDecreaseMrWhites}
          onPlus={onIncreaseMrWhites}
          disableMinus={mrWhites <= 0}
          disablePlus={!canIncreaseMrWhites}
        />
      </div>

      <p className="muted">Übrige Wortpaare: {remainingCount}</p>

      {errors.length > 0 && (
        <div className="warn">
          {errors.map((error) => (
            <p key={error}>Fehler: {error}</p>
          ))}
        </div>
      )}

      <div className="row">
        <button onClick={onOpenWords}>Wortliste bearbeiten</button>
        <button onClick={onStart} disabled={errors.length > 0}>
          Namen & Begriffe starten
        </button>
      </div>
    </section>
  );
}
