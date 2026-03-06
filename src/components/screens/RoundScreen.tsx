import { useState } from 'react';
import type { Assignment } from '../../types';

type AlivePlayer = {
  name: string;
  idx: number;
};

type RoundScreenProps = {
  startPlayerName: string;
  startPlayerIndex: number;
  aliveCivilians: number;
  aliveUndercovers: number;
  gameMessage: string;
  alivePlayers: AlivePlayer[];
  assignments: Assignment[];
  votedOutIndex: number;
  onSelectVote: (idx: number) => void;
  onConfirmElimination: () => void;
  onAbort: () => void;
};

export function RoundScreen({
  startPlayerName,
  startPlayerIndex,
  aliveCivilians,
  aliveUndercovers,
  gameMessage,
  alivePlayers,
  assignments,
  votedOutIndex,
  onSelectVote,
  onConfirmElimination,
  onAbort
}: RoundScreenProps) {
  const [showRevealPanel, setShowRevealPanel] = useState(false);
  const [revealIdx, setRevealIdx] = useState(-1);
  const [confirmReady, setConfirmReady] = useState(false);
  const [showRevealed, setShowRevealed] = useState(false);

  const selected = revealIdx >= 0 ? assignments[revealIdx] : null;

  function choosePlayer(idx: number): void {
    setRevealIdx(idx);
    setConfirmReady(false);
    setShowRevealed(false);
  }

  return (
    <section className="card">
      <h2>Diskussion & Abstimmung</h2>
      <p>
        Startspieler für den Hinweis: <strong className="start-highlight">{startPlayerName}</strong>
      </p>
      <p className="muted">
        Im Spiel: {aliveCivilians} Zivilisten, {aliveUndercovers} Undercover
      </p>
      <p className="muted">Nach der Diskussion unten die eliminierte Person auswählen.</p>
      {gameMessage && <p className="info">{gameMessage}</p>}

      <div className="vote-grid">
        {alivePlayers.map((p) => (
          <button
            key={p.name}
            className={`${votedOutIndex === p.idx ? 'active' : ''} ${p.idx === startPlayerIndex ? 'starter' : ''}`.trim()}
            onClick={() => onSelectVote(p.idx)}
          >
            {p.name}
            {p.idx === startPlayerIndex && <span className="starter-badge">Start</span>}
          </button>
        ))}
      </div>

      <div className="row">
        <button disabled={votedOutIndex < 0} onClick={onConfirmElimination}>
          Eliminierung bestätigen
        </button>
        <button onClick={onAbort}>Abbrechen</button>
        <button
          type="button"
          className="icon-eye-btn"
          title="Begriff erneut aufdecken"
          onClick={() => setShowRevealPanel((prev) => !prev)}
        >
          👁 Aufdecken
        </button>
      </div>

      {showRevealPanel && (
        <div className="card subcard">
          <h3>Eigenen Begriff erneut aufdecken</h3>
          <p className="muted">Nur nutzen, wenn wirklich nur die betreffende Person auf das Gerät schaut.</p>

          <div className="chips">
            {assignments.map((player, idx) => (
              <button
                key={player.name}
                type="button"
                className={`small ${revealIdx === idx ? 'active-chip' : ''}`}
                onClick={() => choosePlayer(idx)}
              >
                {player.name}
              </button>
            ))}
          </div>

          {selected && !showRevealed && (
            <div className="row">
              <label className="check-inline">
                <input
                  type="checkbox"
                  checked={confirmReady}
                  onChange={(e) => setConfirmReady(e.target.checked)}
                />
                Ich bestätige: Nur {selected.name} schaut jetzt auf den Bildschirm.
              </label>
              <button disabled={!confirmReady} onClick={() => setShowRevealed(true)}>
                Begriff jetzt aufdecken
              </button>
            </div>
          )}

          {selected && showRevealed && (
            <div className="secret-box">
              {selected.role === 'mr_white' ? (
                <p>
                  {selected.name}: <strong>Mr. White</strong> (kein Begriff)
                </p>
              ) : (
                <p>
                  {selected.name}: <strong>{selected.word}</strong>
                </p>
              )}
              <button
                onClick={() => {
                  setShowRevealed(false);
                  setConfirmReady(false);
                }}
              >
                Wieder verbergen
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
