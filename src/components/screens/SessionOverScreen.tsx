type SessionOverScreenProps = {
  gamesTarget: number;
  civiliansWon: number;
  infiltratorsWon: number;
  onRestart: () => void;
};

export function SessionOverScreen({
  gamesTarget,
  civiliansWon,
  infiltratorsWon,
  onRestart
}: SessionOverScreenProps) {
  return (
    <section className="card center">
      <h2>Spielserie fertig</h2>
      <p>
        Endstand nach {gamesTarget} Spielen: Zivilisten {civiliansWon} - {infiltratorsWon} Infiltratoren
      </p>
      <button onClick={onRestart}>Neue Serie starten</button>
    </section>
  );
}
