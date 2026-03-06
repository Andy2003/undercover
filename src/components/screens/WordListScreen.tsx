import type { WordPair } from '../../types';

type WordListScreenProps = {
  csvInput: string;
  csvMessage: string;
  wordPairsCount: number;
  usedPairs: WordPair[];
  blacklistInput: string;
  onBlacklistInputChange: (value: string) => void;
  onAddToBlacklist: () => void;
  onRemoveFromBlacklist: (pair: WordPair) => void;
  onClearBlacklist: () => void;
  onCsvInputChange: (value: string) => void;
  onImportCsv: () => void;
  onExportCsv: () => void;
  onLoadDefault: () => void;
  onBack: () => void;
};

export function WordListScreen({
  csvInput,
  csvMessage,
  wordPairsCount,
  usedPairs,
  blacklistInput,
  onBlacklistInputChange,
  onAddToBlacklist,
  onRemoveFromBlacklist,
  onClearBlacklist,
  onCsvInputChange,
  onImportCsv,
  onExportCsv,
  onLoadDefault,
  onBack
}: WordListScreenProps) {
  const hasBlacklist = usedPairs.length > 0;
  const blacklistPromptBlock = hasBlacklist
    ? `
- Verwende keine Wortpaare aus der unten stehenden Blacklist.

Blacklist (bereits verwendet, nicht erneut nutzen):

\`\`\`csv
${usedPairs.map((pair) => `${pair.civilian},${pair.undercover}`).join('\n')}
\`\`\``
    : '';

  return (
    <section className="card">
      <h2>Wortliste</h2>
      <p className="muted">CSV-Format pro Zeile: zivilist,undercover</p>
      <div className="prompt-box">
        <p className="label">KI-Prompt für 100 Wortpaare</p>
        <p className="muted">
          Ersetze <code>[ALTER]</code> durch das Alter eurer Gruppe (z. B. 12), damit die Begriffe
          passend schwer sind.
        </p>
        <pre className="prompt-code">{`Erstelle 100 Wortpaare für das Partyspiel Undercover.
Zielgruppe: Kinder/Jugendliche/Erwachsene mit Alter [ALTER].
Regeln für die Ausgabe:
- Jede Zeile genau im Format: wort 1,wort 2
- Beide Wörter sollen ähnlich, aber nicht identisch sein.
- Marken sind erlaubt.
- Keine beleidigenden oder sexuellen Begriffe.
- Sprache: Deutsch
- Genau 100 Zeilen, ohne Nummerierung, ohne Überschriften.
- Verwende keine Adjektive oder Verben.
- Verwende nicht die Wörter aus dem Beispiel.${blacklistPromptBlock}

Beispiel output:

\`\`\`csv
Adidas,Nike
Cola,Sprite
Strand,Wüste
Kaffee,Tee
\`\`\`
`}</pre>
      </div>

      <textarea
        value={csvInput}
        onChange={(e) => onCsvInputChange(e.target.value)}
        placeholder={'strand,wüste\nkaffee,tee'}
        rows={10}
      />
      <div className="row">
        <button onClick={onImportCsv}>CSV importieren</button>
        <button onClick={onExportCsv}>CSV exportieren</button>
        <button onClick={onLoadDefault}>Standard laden</button>
      </div>

      <div className="card subcard">
        <h3>Blacklist (bereits verwendet)</h3>
        <p className="muted">Format zum Hinzufügen: wort1,wort2</p>
        <div className="row">
          <input
            value={blacklistInput}
            onChange={(e) => onBlacklistInputChange(e.target.value)}
            placeholder="z. B. Strand,Wüste"
          />
          <button onClick={onAddToBlacklist}>Zur Blacklist</button>
          <button onClick={onClearBlacklist} disabled={usedPairs.length === 0}>
            Blacklist leeren
          </button>
        </div>
        {usedPairs.length === 0 && <p className="muted">Keine Einträge in der Blacklist.</p>}
        {usedPairs.length > 0 && (
          <ul>
            {usedPairs.map((pair) => {
              const key = `${pair.civilian}::${pair.undercover}`;
              return (
                <li key={key}>
                  {pair.civilian} / {pair.undercover}{' '}
                  <button className="small" type="button" onClick={() => onRemoveFromBlacklist(pair)}>
                    entfernen
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="muted">Gespeicherte Wortpaare: {wordPairsCount}</p>
      {csvMessage && <p className="info">{csvMessage}</p>}
      <button onClick={onBack}>Zurück</button>
    </section>
  );
}
