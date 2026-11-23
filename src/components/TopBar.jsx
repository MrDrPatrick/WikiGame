import React from "react";
import { categories } from "../constants";
import "./TopBar.css";

export default function TopBar({ screen, settings, round, tier, score }) {
  const source = categories.find((c) => c.name === settings.category)?.label ?? settings.category;

  return (
    <header className="topbar">
      <span className="topbar-name">Wikipedia Article Guessing Game</span>
      {screen !== "menu" && (
        <div className="topbar-info">
          <span>Source: {source}</span>
          {screen === "playing" && (
            <>
              <span>
                Round {round}/{settings.rounds}
              </span>
              <span>
                Tier {tier}/{settings.tiers}
              </span>
            </>
          )}
          <span>Score: {score}</span>
        </div>
      )}
    </header>
  );
}
