import React from "react";
import "./ProgressCard.css";

export default function ProgressCard({ tierLog, shown, total, wrongGuesses, tierResult }) {
  const rows = Array.from({ length: total }, (_, i) => i);

  return (
    <aside className="progress">
      <h3 className="progress-title">Your Progress</h3>
      {rows.map((i) => {
        let status;
        let guesses = [];

        if (i < shown - 1) {
          const entry = tierLog[i];
          status = entry?.status === "failed" ? "Failed" : entry?.status === "correct" ? "Correct" : "Skipped";
          guesses = [...(entry?.guesses || []), ...(entry?.correct ? [entry.correct] : [])];
        } else if (i === shown - 1) {
          status = tierResult === "correct" ? "Correct!" : "You are here";
          guesses = wrongGuesses;
        } else {
          status = "???";
        }

        return (
          <div key={i} className={`progress-row ${i === shown - 1 ? "progress-current" : ""}`}>
            <div>
              Tier {i + 1}: {status}
            </div>
            {guesses.length > 0 && <div className="progress-guesses">{guesses.join(", ")}</div>}
          </div>
        );
      })}
    </aside>
  );
}
