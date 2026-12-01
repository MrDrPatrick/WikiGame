import React, { useState } from "react";
import { blur_start, blur_step, blur_floor, skipCost } from "../constants";
import { getNames, blockTitle, censor } from "../textUtils";
import "./PlayScreen.css";
import ProgressCard from "./ProgressCard";
import ValueCard from "./ValueCard";

export default function PlayScreen({ current, chain, shown, settings, round, loadingChain, wrongGuesses, guessedWords, tierResult, guess, setGuess, handleGuess, nextTier, finishRound, tierLog, quitToMenu, guessMarks }) {
  const [failedSrc, setFailedSrc] = useState(null);

  const src = current.thumbnail?.source;
  const showPlaceholder = !src || failedSrc === src;
  const showHint = wrongGuesses.length >= 1;
  const names = getNames(current);
  const revealed = tierResult === "correct";
  const floor = settings.keepBlur ? blur_floor : 0;
  const blurPx = revealed ? 0 : Math.max(floor, blur_start - blur_step * wrongGuesses.length);
  const show = (text) => (revealed ? text : censor(text, names, guessedWords));
  const hasNextTier = shown < chain.length;
  const noMoreTiers = !loadingChain && shown >= chain.length;
  const finishLabel = round >= settings.rounds ? "Finish Game" : "Next Round";
  const streak = settings.roundStyle === "streak";
  const lastTier = noMoreTiers || shown >= settings.tiers;

  const canAutoFocus = window.matchMedia("(pointer: fine)").matches;

  return (
    <div className="play-layout">
      <div className="play-side">
        <ProgressCard tierLog={tierLog} shown={shown} total={loadingChain ? settings.tiers : chain.length} wrongGuesses={wrongGuesses} tierResult={tierResult} />
        <ValueCard tierLog={tierLog} wrongCount={wrongGuesses.length} settings={settings} tierResult={tierResult} />
      </div>

      <div className="play">
        <h2 className="play-title"> {revealed ? current.title : blockTitle(current.title, guessedWords)}</h2>
        <hr className="play-divider" />
        {settings.showImage && <div className="play-image-wrap">{showPlaceholder ? <div className="play-placeholder">No Image Available</div> : <img className="play-image" src={src} alt="" onError={() => setFailedSrc(src)} style={{ filter: settings.blurImage ? `blur(${blurPx}px)` : "none", transition: "filter 0.4s" }}></img>}</div>}
        <p className="play-extract">{show(current.extract)}</p>
        {showHint && (
          <p className="play-hint">
            {" "}
            <strong>Hint: </strong> {current.hint === undefined ? "Loading hint..." : show(current.hint) || "No hint exists! :("}
          </p>
        )}
        <hr className="play-divider" />

        {wrongGuesses.length > 0 && <p className="play-wrong"> Wrong Guesses: {wrongGuesses.join(", ")}</p>}

        <div className="play-guesses">
          <span className="play-guesses-label">Guesses</span>
          <div className="play-guess-dots">
            {Array.from({ length: settings.guesses }, (_, i) => {
              let symbol = "";
              let cls = "";

              if (i < guessMarks.length) {
                if (guessMarks[i] === "partial") {
                  symbol = "≈";
                  cls = "guess-partial";
                } else {
                  symbol = "✕";
                  cls = "guess-used";
                }
              } else if (i === guessMarks.length && tierResult === "correct") {
                symbol = "✓";
                cls = "guess-correct";
              }

              return (
                <span key={i} className={`guess-dot ${cls}`}>
                  {symbol}
                </span>
              );
            })}
          </div>
        </div>

        {tierResult === null && (
          <form className="play-form" onSubmit={handleGuess}>
            <input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Type Guess Here..." maxLength={100} autoFocus={canAutoFocus} />
            <button type="submit">Guess</button>
            <div className="play-actions">
              {/* Skip Tier is just nextTier, since it already resets the tier */}
              {!streak && (
                <button type="button" onClick={nextTier} disabled={!hasNextTier}>
                  Skip Tier (-{skipCost(wrongGuesses.length, settings)} points)
                </button>
              )}
              <button type="button" onClick={finishRound} disabled={loadingChain}>
                {round >= settings.rounds ? "Give up and finish" : "Skip Round"}
              </button>
            </div>
          </form>
        )}
        {tierResult === "correct" && (
          <div className="play-result">
            <p>Correct! It was {current.title}.</p>
            {/* Streak: keep climbing until the last tier. Ladder: a correct answer ends the round. */}
            {streak && !lastTier ? (
              <button onClick={nextTier} disabled={!hasNextTier}>
                {hasNextTier ? "Next Tier" : "Loading next tier..."}
              </button>
            ) : (
              <button onClick={finishRound} disabled={loadingChain}>
                {loadingChain ? "Finishing loading..." : finishLabel}
              </button>
            )}
          </div>
        )}
        {tierResult === "failed" && streak && (
          <div className="play-result">
            <p>Out of guesses. Your streak ends here.</p>
            <button onClick={finishRound} disabled={loadingChain}>
              {loadingChain ? "Finishing loading..." : finishLabel}
            </button>
          </div>
        )}

        {tierResult === "failed" && noMoreTiers && !streak && (
          <div className="play-result">
            <p>Out of guesses, and that was the last tier.</p>
            <button onClick={finishRound}>{finishLabel}</button>
          </div>
        )}

        {tierResult === "failed" && !noMoreTiers && !streak && (
          <div className="play-result">
            <p>Out of guesses, moving up a tier.</p>
            <button onClick={nextTier} disabled={!hasNextTier}>
              Next Tier
            </button>
          </div>
        )}
        <button type="button" className="play-quit" onClick={quitToMenu}>
          Quit to Menu
        </button>
        <p className="play-credit">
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
    </div>
  );
}
