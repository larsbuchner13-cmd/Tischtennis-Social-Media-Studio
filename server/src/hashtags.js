"use strict";

const { resultType } = require("./contentIdeas");

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const BASE_TAGS = [
  "#TSVSchornbach",
  "#Tischtennis",
  "#TableTennis",
  "#Schornbach",
  "#Remshalden",
  "#Vereinssport",
  "#PingPong",
  "#TischtennisLiebe",
  "#TableTennisLife",
  "#SportVerein",
  "#TeamSpirit",
  "#Ehrenamt",
  "#VereinsLeben",
];

const REGION_TAGS = ["#TTBW", "#DTTB", "#BadenWürttemberg", "#RemsMurrKreis"];

const RESULT_TAGS = {
  win: ["#Sieg", "#Gewonnen", "#Matchball", "#TeamErfolg", "#Siegermentalität"],
  loss: ["#KnappVerloren", "#KampfGeist", "#GutGekämpft", "#NächstesMalWiederAngreifen"],
  draw: ["#Unentschieden", "#Remis", "#FairPlay"],
};

const COMPETITION_TAG_MAP = {
  bezirksliga: "#Bezirksliga",
  kreisliga: "#Kreisliga",
  verbandsliga: "#Verbandsliga",
  landesliga: "#Landesliga",
  oberliga: "#Oberliga",
  bundesliga: "#Bundesliga",
  pokal: "#Pokalspiel",
  freundschaftsspiel: "#Freundschaftsspiel",
};

function competitionTag(competition) {
  if (!competition) return null;
  const key = competition.trim().toLowerCase();
  for (const [needle, tag] of Object.entries(COMPETITION_TAG_MAP)) {
    if (key.includes(needle)) return tag;
  }
  return `#${competition.trim().replace(/\s+/g, "")}`;
}

function generateHashtags({ ownScore, oppScore, competition, extraKeywords = [], count = 20 } = {}) {
  const tags = new Set();

  if (ownScore !== undefined && oppScore !== undefined) {
    const type = resultType(Number(ownScore), Number(oppScore));
    for (const t of RESULT_TAGS[type]) tags.add(t);
  }

  const compTag = competitionTag(competition);
  if (compTag) tags.add(compTag);

  for (const kw of extraKeywords) {
    if (kw && kw.trim()) tags.add(`#${kw.trim().replace(/\s+/g, "")}`);
  }

  for (const t of REGION_TAGS) tags.add(t);

  const remainingSlots = Math.max(count - tags.size, 0);
  const shuffledBase = shuffle(BASE_TAGS);
  for (const t of shuffledBase) {
    if (tags.size >= count) break;
    tags.add(t);
  }

  return Array.from(tags).slice(0, count);
}

module.exports = { generateHashtags };
