import React from "react";
import { scoreFor } from "../constants";
import "./EndScreen.css";

function wikiUrl(article) {
  return article.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(article.title.replaceAll(" ", "_"))}`;
}

export default function EndScreen({ history, settings, startGame, goToMenu, error }) {
  const totalScore = history.reduce((sum, r) => sum + r.points, 0);
  const maxScore = history.length * scoreFor([], 0, settings);

  return (
    <div className="over">
      <h2 className="over-title">Game Over</h2>
      <p className="over-score">
        You got {totalScore} out of {maxScore} points
      </p>
      {error && (
        <p className="over-error">
          {error}
          {history.length === 0 && " No rounds were completed."}
        </p>
      )}
      <hr className="over-divider" />
      {history.map((r, i) => (
        <section key={i} className="over-round">
          <h3>
            Round {i + 1} <span className="over-points">({r.points} points)</span>
          </h3>
          {r.chain.map((article, t) => {
            let symbol;
            let cls;
            let label;

            if (t + 1 < r.reached) {
              const streak = settings.roundStyle === "streak";
              symbol = streak ? "✓" : "✕";
              cls = streak ? "correct" : "missed";
              label = streak ? "Correct" : "Missed";
            } else if (t + 1 === r.reached) {
              symbol = r.solved ? "✓" : "✕";
              cls = r.solved ? "correct" : "missed";
              label = r.solved ? "Correct" : "Missed";
            } else {
              symbol = "?";
              label = "Not Reached";
              cls = "unreached";
            }

            const entry = r.log[t];
            const chips = [];
            if (entry) {
              entry.guesses.forEach((g, i) => chips.push({ text: g, kind: entry.marks[i] === "partial" ? "partial" : "missed" }));
              if (entry.correct) chips.push({ text: entry.correct, kind: "correct" });
            }

            return (
              <div key={t} className={`over-tier over-${cls}`}>
                <span className="over-dot" title={label} aria-label={label}>
                  {symbol}
                </span>
                <span>Tier {t + 1}:</span>
                <a href={wikiUrl(article)} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
                <div className="over-guesses">
                  {chips.map((c, i) => (
                    <span key={i} className={`over-chip over-chip-${c.kind}`}>
                      {c.text}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      ))}
      <div className="over-buttons">
        <button onClick={startGame}>Play Again</button>
        <button onClick={goToMenu}>Back to Menu</button>
      </div>
      <p className="over-credit">
        Text from{" "}
        <a href="https://wikipedia.org" target="_blank" rel="noopener noreferrer">
          Wikipedia
        </a>
        , modified (censored).{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY-SA 4.0
        </a>
      </p>
    </div>
  );
}
