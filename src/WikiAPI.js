async function fetchJson(url, tries = 3) {
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      // Not ok (503, 429...): fall through to wait and retry.
    } catch (err) {
      // A blocked response (like your 503 without CORS headers) throws here.
      // Same handling: wait and retry.
    }
    await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
  }
  throw new Error("Wikipedia is limiting requests or down. Wait a moment and then try again.");
}

async function getRandomArticle() {
  return fetchJson("https://en.wikipedia.org/api/rest_v1/page/random/summary");
}

async function getTrandingArticle() {
  for (let daysBack = 1; daysBack <= 3; daysBack++) {
    //set up the trending to use yesterday's article as today's stats arent in yet
    const d = new Date();
    d.setDate(d.getDate() - daysBack);

    //set up quick access since the API asks for YYYY/MM/DD
    const yyyy = d.getFullYear();
    //set the month to make it '05' instead of '5'
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");

    //call for the trending
    const url = `https://en.wikipedia.org/api/rest_v1/feed/featured/${yyyy}/${mm}/${dd}`;
    const result = await fetch(url);

    if (!result.ok) continue;
    const data = await result.json();
    if (!data.mostread || !data.mostread.articles) continue;

    //Now filter out stuff like the main page and Special:Search
    const realArticles = data.mostread.articles.filter((a) => a.title !== "Main_Page" && !a.title.includes(":"));

    //Now grab a random article from that list
    const chosenArticle = realArticles[Math.floor(Math.random() * Math.min(25, realArticles.length))];
    return chosenArticle.title;
  }

  throw new Error("Couldn't load trending articles");
}

export async function getSummaryFromTitle(title) {
  //fetch the article by the title and the encodeURIComponenet makes titles with stuff like &, ?, / safe
  return fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
}

function collectLinks(paragraphs) {
  const good = [];
  const parenthetical = [];

  for (const p of paragraphs) {
    const links = p.querySelectorAll('a[rel~="mw:WikiLink"]');
    for (const a of links) {
      if (a.closest("sup")) continue;
      const target = a.getAttribute("href").replace("./", "");
      if (target.includes(":") || target.startsWith("#")) continue;
      const title = decodeURIComponent(target);

      const range = p.ownerDocument.createRange();
      range.setStart(p, 0);
      range.setEndBefore(a);
      const before = range.toString();
      const opens = (before.match(/\(/g) || []).length;
      const closes = (before.match(/\)/g) || []).length;

      if (opens > closes) parenthetical.push(title);
      else good.push(title);
    }
  }

  return [...new Set(good.length > 0 ? good : parenthetical)];
}

function pickLink(paragraphs, random) {
  const links = collectLinks(paragraphs);
  if (links.length === 0) return null;
  return random ? links[Math.floor(Math.random() * links.length)] : links[0];
}

export async function getPageInfo(title, randomLink) {
  const result = await fetch(`https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title)}`);
  if (!result.ok) throw new Error("Wikipedia refused the page request (" + result.status + ")");
  const html = await result.text();
  const doc = new DOMParser().parseFromString(html, "text/html");

  const paragraphs = Array.from(doc.querySelectorAll('section[data-mw-section-id="0"] > p'));

  const realParagraphs = paragraphs.filter((p) => p.textContent.trim() !== "");

  const hint = realParagraphs.length > 1 ? realParagraphs[1].textContent.replace(/\[\d+\]/g, "").trim() : "";

  let link = pickLink(paragraphs, randomLink);

  if (!link) {
    const allParagraphs = Array.from(doc.querySelectorAll("section p")).filter((p) => !p.closest("table"));
    link = pickLink(allParagraphs, randomLink);
  }

  return { link, hint };
}

const totalCache = {};

async function searchCategoryArticle(category, keyword) {
  const name = category.replaceAll("_", " ");
  const base = `https://en.wikipedia.org/w/api.php?action=query&list=search&srnamespace=0&format=json&origin=*&srsearch=${encodeURIComponent(`${keyword}:"${name}"`)}`;

  const key = keyword + ":" + name;
  if (!totalCache[key]) {
    const first = await fetchJson(base + "&srlimit=1&srinfo=totalhits");
    totalCache[key] = first.query.searchinfo.totalhits;
  }
  const total = totalCache[key];
  if (!total) throw new Error("Empty Category: " + category);

  for (let attempt = 0; attempt < 3; attempt++) {
    const offset = Math.floor(Math.random() * Math.min(total, 10000));
    const second = await fetchJson(base + `&srlimit=1&sroffset=${offset}`);

    const title = second.query.search[0]?.title;
    if (title && !title.startsWith("List of")) return title;
  }

  throw new Error("Couldn't find a good article in " + category);
}

async function getDirectCategoryArticle(category) {
  return searchCategoryArticle(category, "incategory");
}

async function getDeepCategoryArticle(category) {
  return searchCategoryArticle(category, "deepcategory");
}

async function getCategoryArticle(category, deep) {
  return deep ? getDeepCategoryArticle(category) : getDirectCategoryArticle(category);
}

export async function getRootSummary(settings) {
  if (settings.mode === "random") return getRandomArticle();
  let title;
  if (settings.mode === "trending") {
    title = await getTrandingArticle();
  } else {
    title = await getCategoryArticle(settings.category, settings.deepCategory);
  }

  return getSummaryFromTitle(title);
}
