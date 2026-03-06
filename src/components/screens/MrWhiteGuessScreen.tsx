type MrWhiteGuessScreenProps = {
  gameMessage: string;
  mrWhiteGuess: string;
  onGuessChange: (value: string) => void;
  onSubmitGuess: () => void;
  onWrongGuess: () => void;
};

export function MrWhiteGuessScreen({
  gameMessage,
  mrWhiteGuess,
  onGuessChange,
  onSubmitGuess,
  onWrongGuess
}: MrWhiteGuessScreenProps) {
  return (
    <section className="card">
      <h2>Mr. White: Letzter Tipp</h2>
      <p>{gameMessage}</p>
      <div className="row">
        <input
          value={mrWhiteGuess}
          onChange={(e) => onGuessChange(e.target.value)}
          placeholder="Begriff der Zivilisten raten"
        />
        <button onClick={onSubmitGuess}>Tipp prüfen</button>
      </div>
      <button onClick={onWrongGuess}>Falsch geraten</button>
    </section>
  );
}
