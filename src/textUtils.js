const block = "█████";
const stopWords = new Set(["the", "and", "for", "with", "from", "into", "new", "how", "are", "was", "you"]);

function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/^(the|a|an)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordKey(w) {
  return normalize(w.replace(/['’]s$/i, ""));
}

export function titleWords(names) {
  const keys = new Set();
  for (const name of names) {
    for (const w of name.split(/\s+/)) {
      const k = wordKey(w);
      if (k) keys.add(k);
    }
  }
  return keys;
}

export function getNames(article) {
  const names = new Set([article.title]);

  if (article.extract_html) {
    const doc = new DOMParser().parseFromString(article.extract_html, "text/html");
    doc.querySelectorAll("b").forEach((b) => names.add(b.textContent));
  }

  return [...names].map((n) => n.replace(/\(.*?\)/g, "").trim()).filter((n) => n.length > 1);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceTerm(text, term, guessedWords = []) {
  let stem;
  let endings;

  if (/[^aeiou]y$/i.test(term)) {
    stem = term.slice(0, -1);
    endings = "y|ies|ied|ier|iers|ily";
  } else if (/e$/i.test(term)) {
    stem = term.slice(0, -1);
    endings = "e|es|ed|er|ers|ing";
  } else {
    stem = term;
    endings = "|s|es|ed|er|ers|ing|ly";
  }

  const pattern = escapeRegExp(stem).replace(/\s+/g, "\\s+");

  const re = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?:${endings})(?:['’]s)?(?![\\p{L}\\p{N}])`, "giu");

  return text.replace(re, (match) =>
    match
      .split(/\s+/)
      .map((w) => (guessedWords.includes(wordKey(w)) ? w : block))
      .join(" "),
  );
}

export function blockTitle(title, guessedWords = []) {
  return title
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .map((w) => (guessedWords.includes(wordKey(w)) ? w : block))
    .join(" ");
}

export function censor(text, names, guessedWords = []) {
  if (!text) return text;

  const phrases = [...names].sort((a, b) => b.length - a.length);

  const words = new Set();
  for (const name of names) {
    for (const w of name.split(/\s+/)) {
      const clean = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
      if (clean.length < 3) continue;
      if (stopWords.has(clean.toLowerCase())) continue;
      if (/^\d+$/.test(clean)) continue;
      words.add(clean);
    }
  }

  let out = text;
  for (const p of phrases) out = replaceTerm(out, p, guessedWords);
  for (const w of words) out = replaceTerm(out, w, guessedWords);
  return out;
}

function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[b.length];
}

export function isCorrectGuess(guess, names) {
  const g = normalize(guess).replace(/\s/g, "");

  if (!g) return false;

  return names.some((name) => {
    const n = normalize(name).replace(/\s/g, "");
    if (!n) return false;

    const gDigits = (g.match(/\d+/g) || []).join(",");
    const nDigits = (n.match(/\d+/g) || []).join(",");

    if (gDigits !== nDigits) return false;

    const allowed = n.length <= 4 ? 0 : n.length <= 8 ? 1 : 2;
    return editDistance(g, n) <= allowed;
  });
}
