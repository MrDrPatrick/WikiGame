//Import React
import React, { useState, useEffect } from "react";
//Import constant global variables
import { categories, scoreFor, streakScore } from "../constants";
//Import text utilities
import { wordKey, titleWords, getNames, isCorrectGuess } from "../textUtils";
//Import Wiki API calls
import { getRootSummary, getSummaryFromTitle, getPageInfo } from "../WikiAPI";
//Import the main menu
import Menu from "./Menu";
//Import Top bar
import TopBar from "./TopBar";
//Import play screen
import PlayScreen from "./PlayScreen";
//Import end screen
import EndScreen from "./EndScreen";

//rendering -----------------------------------------------------------------------------------------------------------------------------
export default function Main() {
  //---------- THE STATES --------------------------------------------------------------
  //which screen do we have
  const [screen, setScreen] = useState("menu");
  const [guessedWords, setGuessedWords] = useState([]);
  //------------------------------------------------SETTINGS--------------------------------------------------------------------------
  const [settings, setSettings] = useState({
    mode: "random",
    category: categories[0].name,
    rounds: 5,
    tiers: 5,
    guesses: 4,
    roundStyle: "ladder",
    keepBlur: false,
    partialReveal: false,
    deepCategory: false,
    randomLink: false,
    showImage: true,
    blurImage: true,
  });
  //useStates -----------------------------------------------------------------------------------------------------------------------------
  const [guess, setGuess] = useState("");
  const [wrongGuesses, setWrongGuesses] = useState([]);
  const [tierResult, setTierResult] = useState(null);
  const [tierLog, setTierLog] = useState([]);
  const [round, setRound] = useState(1);
  const [chain, setChain] = useState([]);
  const [history, setHistory] = useState([]);
  const [shown, setShown] = useState(1);
  const [loadingChain, setLoadingChain] = useState(false);
  const [guessMarks, setGuessMarks] = useState([]);
  const [correctGuess, setCorrectGuess] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  //------------------------------------------------------------------------------------------------------------------------------------------
  const current = chain[shown - 1];

  function updateSetting(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function resetTier() {
    setGuess("");
    setCorrectGuess("");
    setWrongGuesses([]);
    setGuessedWords([]);
    setGuessMarks([]);
    setTierResult(null);
  }

  //------------ THE EFFECT------------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    if (screen !== "playing") return;
    async function load() {
      setLoadingChain(true);
      setShown(1);
      resetTier();
      const usedTitles = history.map((r) => r.chain[0].title);
      for (let attempt = 0; attempt < 5; attempt++) {
        let summary;
        try {
          for (let attempt = 0; attempt < 5; attempt++) {
            summary = await getRootSummary(settings);
            if (cancelled) return;
            if (!usedTitles.includes(summary.title)) break;
          }
        } catch (err) {
          if (!cancelled) {
            setErrorMsg(err.message);
            setScreen("over");
          }
          return;
        }

        if (cancelled) return;
        resetTier();
        setShown(1);
        setChain([summary]);

        const built = [summary];
        let failedEarly = false;
        try {
          for (let i = 0; i < settings.tiers; i++) {
            const info = await getPageInfo(built[i].title, settings.randomLink);
            if (cancelled) return;

            built[i] = { ...built[i], hint: info.hint };
            setChain([...built]);

            if (i === settings.tiers - 1) break;
            if (!info.link) throw new Error("No link found in " + built[i].title);

            const next = await getSummaryFromTitle(info.link);
            if (cancelled) return;
            built.push(next);
            setChain([...built]);
          }
        } catch (err) {
          console.error("Chain stopped early: ", err);
          failedEarly = built.length === 1 && settings.tiers > 1;
        }

        if (!failedEarly) {
          if (!cancelled) setLoadingChain(false);
          return;
        }

        usedTitles.push(summary.title);
      }

      if (!cancelled) {
        setErrorMsg("Couldn't build a chain after several tries. Wikipedia may be having problems... try again after a bit.");
        setScreen("over");
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [screen, round]);

  //------------- Functions ---------------------------------------------------------------------------------------
  function startGame() {
    setHistory([]);
    setRound(1);
    setChain([]);
    setShown(1);
    resetTier();
    setTierLog([]);
    setGuessMarks([]);
    setErrorMsg(null);
    setScreen("playing");
  }

  function handleGuess(e) {
    e.preventDefault();
    if (guess.trim() === "") return;
    if (isCorrectGuess(guess, getNames(current))) {
      setCorrectGuess(guess.trim());
      setTierResult("correct");
    } else {
      let mark = "wrong";
      if (settings.partialReveal) {
        const valid = titleWords(getNames(current));
        const hits = guess
          .split(/\s+/)
          .map(wordKey)
          .filter((k) => k && valid.has(k));
        if (hits.length > 0) {
          setGuessedWords([...new Set([...guessedWords, ...hits])]);
          mark = "partial";
        }
      }
      setGuessMarks([...guessMarks, mark]);
      const updated = [...wrongGuesses, guess.trim()];
      setWrongGuesses(updated);
      if (updated.length >= settings.guesses) setTierResult("failed");
    }
    setGuess("");
  }

  function nextTier() {
    if (settings.roundStyle === "streak") {
      setTierLog([...tierLog, { status: "correct", guesses: wrongGuesses, marks: guessMarks, correct: correctGuess, points: streakScore(wrongGuesses.length, settings) }]);
    } else {
      const status = tierResult === "failed" ? "failed" : "skipped";
      setTierLog([...tierLog, { status, guesses: wrongGuesses, marks: guessMarks }]);
    }

    setShown(shown + 1);
    resetTier();
  }

  function finishRound() {
    setLoadingChain(true);

    // solved must come first, because the points calculation below uses it
    const solved = tierResult === "correct";
    const streak = settings.roundStyle === "streak";

    // Streak: points banked on earlier tiers (each entry stores its own points)
    const banked = tierLog.reduce((sum, e) => sum + (e.points || 0), 0);

    // Streak: banked + this tier if solved. Ladder: the pool formula, only if solved.
    const points = streak ? banked + (solved ? streakScore(wrongGuesses.length, settings) : 0) : solved ? scoreFor(tierLog, wrongGuesses.length, settings) : 0;

    const finalTier = { guesses: wrongGuesses, marks: guessMarks, correct: solved ? correctGuess : null };

    setHistory([...history, { chain, reached: shown, solved, points, log: [...tierLog, finalTier] }]);

    setChain([]);
    setTierLog([]);
    setShown(1);
    resetTier();
    if (round >= settings.rounds) setScreen("over");
    else setRound(round + 1);
  }

  function quitToMenu() {
    // Asks first, since this throws away the game in progress.
    if (!window.confirm("Quit to the menu? Your progress will be lost.")) return;
    setHistory([]);
    setRound(1);
    setChain([]);
    setShown(1);
    setTierLog([]);
    setGuessMarks([]);
    resetTier();
    setErrorMsg(null);
    setScreen("menu");
  }

  const streak = settings.roundStyle === "streak";
  const banked = tierLog.reduce((sum, e) => sum + (e.points || 0), 0);
  const liveRound = streak ? banked + (tierResult === "correct" ? streakScore(wrongGuesses.length, settings) : 0) : tierResult === "correct" ? scoreFor(tierLog, wrongGuesses.length, settings) : 0;
  const score = history.reduce((sum, r) => sum + r.points, 0) + liveRound;
  const topBar = <TopBar screen={screen} settings={settings} round={round} tier={shown} score={score} />;

  //-------------------- Screen stuff ----------------------------------------------------------------------------
  //------------------------------------Main Menu----------------------------------------------------------------
  if (screen === "menu") {
    return (
      <>
        {topBar}
        <Menu settings={settings} updateSetting={updateSetting} startGame={startGame} />
        <p>©2026 Daniel Hanna</p>
      </>
    );
  }
  //-----------------------------------------Game Over Screen ----------------------------------------------------------------------------------
  if (screen === "over") {
    return (
      <>
        {topBar}
        <EndScreen
          history={history}
          settings={settings}
          error={errorMsg}
          startGame={startGame}
          goToMenu={() => {
            setErrorMsg(null);
            setScreen("menu");
          }}
        ></EndScreen>
        <p>©2026 Daniel Hanna</p>
      </>
    );
  }
  //---------------------------------------------------------------Playing Screen---------------------------------------------------------------
  if (!current)
    return (
      <>
        {topBar}
        <p>Loading Article...</p>
      </>
    );

  return (
    <>
      {topBar}
      <PlayScreen current={current} chain={chain} shown={shown} settings={settings} round={round} loadingChain={loadingChain} wrongGuesses={wrongGuesses} guessedWords={guessedWords} tierResult={tierResult} guess={guess} setGuess={setGuess} handleGuess={handleGuess} nextTier={nextTier} finishRound={finishRound} tierLog={tierLog} quitToMenu={quitToMenu} guessMarks={guessMarks} />
      <p>©2026 Daniel Hanna</p>
    </>
  );
}
