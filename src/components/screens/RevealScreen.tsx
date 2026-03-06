import type { Assignment } from '../../types';

type RevealScreenProps = {
  current: Assignment;
  showSecret: boolean;
  onShowSecret: () => void;
  onNext: () => void;
};

export function RevealScreen({ current, showSecret, onShowSecret, onNext }: RevealScreenProps) {
  return (
    <section className="card center">
      <h2>Rollenverteilung</h2>
      <p>Gerät weitergeben an: {current.name}</p>

      {!showSecret ? (
        <button onClick={onShowSecret}>Geheimnis anzeigen</button>
      ) : (
        <div className="secret-box">
          {current.role === 'mr_white' ? (
            <p>
              Du bist <strong>Mr. White</strong>. Du bekommst kein Wort.
            </p>
          ) : (
            <p>
              Dein Hinweiswort: <strong>{current.word}</strong>
            </p>
          )}
          <button onClick={onNext}>Verdecken & weitergeben</button>
        </div>
      )}
    </section>
  );
}
