import React from "react";
import { categories, categoryGroups } from "../constants";
import "./Menu.css";

export default function Menu({ settings, updateSetting, startGame }) {
  return (
    <div className="menu">
      <h1>Wiki Article Guessing Game</h1>
      <p className="menu-subtext">This game is about figuring out what a Wikipedia article's title is. The title and spoilers to the title will be censored. It is up to you to use the remaining parts of the article to guess the title!</p>
      <hr className="menu-divider" />
      <h2 className="menu-title">Setup</h2>

      {/*Columns */}
      <div className="menu-grid">
        {/*LEFT */}
        <div className="menu-col">
          <section className="menu-section">
            <h3>Game Length</h3>
            <hr className="menu-divider" />
            {/*----------------------------------------- ROUNDS --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                Rounds: <input type="number" min="1" max="10" value={settings.rounds} onChange={(e) => updateSetting("rounds", Number(e.target.value))} />
              </label>
              <p className="menu-hint"> How many rounds you want to play. Each round starts a new root article.</p>
            </div>
            {/*----------------------------------------- TIERS --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                Tiers: <input type="number" min="1" max="8" value={settings.tiers} onChange={(e) => updateSetting("tiers", Number(e.target.value))} />
              </label>
              <p className="menu-hint"> How many articles in each round. Failed articles move into the next tier. Each tier is worth fewer points than the previous tier.</p>
            </div>
            {/*----------------------------------------- GUESSESS --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                Guesses: <input type="number" min="1" max="5" value={settings.guesses} onChange={(e) => updateSetting("guesses", Number(e.target.value))} />
              </label>
              <p className="menu-hint"> How many guesses you get on each tier. Each wrong guess costs 5 points.</p>
            </div>
          </section>
          {/*----------------------------------------- SOURCE SECTION --------------------------------------------------------------------------------------------------------*/}
          <section className="menu-section">
            <h3>Source</h3>
            <label className="menu-row">
              Source:{" "}
              <select value={settings.mode} onChange={(e) => updateSetting("mode", e.target.value)}>
                <option value="random">Random</option>
                <option value="trending">Trending</option>
                <option value="category">Category</option>
              </select>
            </label>

            <p className={`menu-hint ${settings.mode === "random" ? "menu-active" : ""}`}>
              <strong>Random: </strong>Any article on Wikipedia, completely at random. Incredibly hard.
            </p>
            <p className={`menu-hint ${settings.mode === "trending" ? "menu-active" : ""}`}>
              <strong>Trending: </strong>A random article from the most read articles in the last few days. Topical, could be difficult.
            </p>
            <p className={`menu-hint ${settings.mode === "category" ? "menu-active" : ""}`}>
              <strong>Category: </strong>An article from a category of your choice, such as "Film Supervillains".
            </p>

            {/*----------------------------------------- CATEGORIES --------------------------------------------------------------------------------------------------------*/}
            {settings.mode === "category" && (
              <>
                <hr className="menu-divider" />
                <div className="menu-option">
                  <label className="menu-row">
                    Category:{" "}
                    <select value={settings.category} onChange={(e) => updateSetting("category", e.target.value)}>
                      {categoryGroups.map((g) => (
                        // One heading per group, with that group's options inside it
                        <optgroup key={g.group} label={g.group}>
                          {g.items.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="menu-option">
                  {settings.mode === "category" && categories.find((c) => c.name === settings.category)?.sub && <p className="menu-sub-hint">Subcategory mode suggested for this category: most of its articles live in its subcategories.</p>}
                  <label className="menu-row">
                    <input type="checkbox" checked={settings.deepCategory} onChange={(e) => updateSetting("deepCategory", e.target.checked)} /> Include Subcategories
                  </label>
                  <p className="menu-hint"> Also pull from a category's subcategories. This can make the root articles go to some wild places.</p>
                </div>
              </>
            )}
          </section>
        </div>
        {/*----------------------------------------- RIGHT SIDE --------------------------------------------------------------------------------------------------------*/}
        <div className="menu-col">
          <section className="menu-section">
            <h3>Other Options</h3>
            <div className="menu-option">
              <label className="menu-row">
                Round Style:{" "}
                <select value={settings.roundStyle} onChange={(e) => updateSetting("roundStyle", e.target.value)}>
                  <option value="ladder">Ladder</option>
                  <option value="streak">Streak</option>
                </select>
              </label>
              <p className="menu-hint">
                <strong>Ladder:</strong> Guess the starting article; if you can't, move up a tier to the first link.
              </p>
              <p className="menu-hint">
                <strong>Streak:</strong> Every tier is a question. Keep answering to bank points, and a miss ends the round.
              </p>
            </div>
            {/*----------------------------------------- Almost Mode --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                <input type="checkbox" checked={settings.partialReveal} onChange={(e) => updateSetting("partialReveal", e.target.checked)} />
                Almost Mode
              </label>
              <p className="menu-hint">If your guess is wrong, but contains part of the title, this mode will reveal the correct part of your guess.</p>
            </div>
            {/*----------------------------------------- Random Link --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                <input type="checkbox" checked={settings.randomLink} onChange={(e) => updateSetting("randomLink", e.target.checked)} /> Random Link Tiers
              </label>
              <p className="menu-hint">Instead of picking the FIRST link for the article used in the next tier, pick a RANDOM link from the first paragraph.</p>
            </div>
          </section>
          <section className="menu-section">
            <h3>Image Options</h3>
            {/*----------------------------------------- SHOW IMAGE --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                <input type="checkbox" checked={settings.showImage} onChange={(e) => updateSetting("showImage", e.target.checked)} /> Show Image
              </label>
              <p className="menu-hint">Show the article's picture, if one exists.</p>
            </div>
            {/*----------------------------------------- BLUR IMAGE --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                <input type="checkbox" checked={settings.blurImage} disabled={!settings.showImage} onChange={(e) => updateSetting("blurImage", e.target.checked)} /> Blur Image
              </label>
              <p className="menu-hint">Blur the image. This keeps the image from spoiling the article. Each wrong guess will reduce the blur.</p>
            </div>
            {/*----------------------------------------- Never Unblur --------------------------------------------------------------------------------------------------------*/}
            <div className="menu-option">
              <label className="menu-row">
                <input type="checkbox" checked={settings.keepBlur} disabled={!settings.showImage || !settings.blurImage} onChange={(e) => updateSetting("keepBlur", e.target.checked)} /> Never Unblur
              </label>
              <p className="menu-hint">Never fully remove the blur from an image. This is especially helpful for video game box art.</p>
            </div>
          </section>
        </div>
      </div>
      <button className="menu-start" onClick={startGame}>
        Start
      </button>
    </div>
  );
}
