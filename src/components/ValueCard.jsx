import React from "react";
import { scoreFor, roundPool, tierCost, guess_value, streakScore } from "../constants";
import "./ValueCard.css";

export default function ValueCard({ tierLog, wrongCount, settings, tierResult }) {
  // Points left in the round pool after earlier tiers were lost.
  const lastStand = settings.guesses > 1 && wrongCount === settings.guesses - 1 && tierResult === null;
  const streak = settings.roundStyle === "streak";
  const banked = tierLog.reduce((sum, e) => sum + (e.points || 0), 0);
  // tierCost only understands ladder entries, so only compute the pool in ladder mode.
  const pool = streak ? 0 : roundPool(settings) - tierLog.reduce((sum, e) => sum + tierCost(e, settings), 0);
  const value = streak ? streakScore(wrongCount, settings) : scoreFor(tierLog, wrongCount, settings);

  return (
    <aside className="value">
      <h3 className="value-title">{tierResult === "correct" ? "Points Earned" : "Current Value"}</h3>
      <div className="value-total">{tierResult === "failed" ? 0 : value}</div>
      <div className="value-break">{tierResult === "failed" ? (streak ? "Round over" : "Tier lost") : streak ? `Banked this round: ${banked}` : `Round pool left: ${pool}`}</div>
      {wrongCount > 0 && tierResult === null && <div className="value-break">Wrong guesses: -{wrongCount * guess_value}</div>}
      {lastStand && <div className="value-break value-last">LAST STAND! POINTS ARE TRIPLED!!</div>}
    </aside>
  );
}
