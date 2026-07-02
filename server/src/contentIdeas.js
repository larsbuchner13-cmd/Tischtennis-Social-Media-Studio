"use strict";

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pick(array, count) {
  return shuffle(array).slice(0, Math.min(count, array.length));
}

function resultType(ownScore, oppScore) {
  if (ownScore > oppScore) return "win";
  if (ownScore < oppScore) return "loss";
  return "draw";
}

function isCloseMatch(ownScore, oppScore) {
  return Math.abs(ownScore - oppScore) <= 1;
}

const CAPTION_TEMPLATES = {
  win: [
    "🏓 SIEG! {ownTeam} schlägt {oppTeam} {ownScore}:{oppScore}{competitionSuffix}. {highlightSentence}Weiter geht's! 💪",
    "Klare Sache heute: {ownScore}:{oppScore} gegen {oppTeam}! 🎉 {highlightSentence}#Teamgeist pur.",
    "Was für ein Match! {ownTeam} gewinnt gegen {oppTeam} mit {ownScore}:{oppScore}.{competitionSuffix} {highlightSentence}",
    "Drei Punkte für uns! {ownScore}:{oppScore} gegen {oppTeam}. {highlightSentence}Auf geht's zum nächsten Spiel! 🏆",
  ],
  loss: [
    "Knapp verpasst: {ownScore}:{oppScore} gegen {oppTeam}.{competitionSuffix} {highlightSentence}Kopf hoch, nächstes Mal klappt's! 💪",
    "Heute hat's nicht gereicht – {ownScore}:{oppScore} gegen {oppTeam}. {highlightSentence}Wir kommen zurück, stärker als je zuvor. 🏓",
    "Hart erkämpft, am Ende {ownScore}:{oppScore} gegen {oppTeam} verloren.{competitionSuffix} {highlightSentence}Weiter geht der Kampf!",
    "Kein Tag für uns: {ownScore}:{oppScore} gegen {oppTeam}. {highlightSentence}Nächste Woche greifen wir wieder an! 💥",
  ],
  draw: [
    "Unentschieden! {ownScore}:{oppScore} gegen {oppTeam}.{competitionSuffix} {highlightSentence}Ein fairer Kampf auf Augenhöhe. 🤝",
    "{ownScore}:{oppScore} – Remis gegen {oppTeam}! {highlightSentence}Beide Teams haben alles gegeben. 🏓",
  ],
};

const CLOSE_MATCH_ADDITIONS = [
  "Bis zur letzten Minute spannend! 🔥",
  "Es war ein echter Krimi! 😅",
  "Enger geht's kaum! ⏱️",
];

const GENERIC_CONTENT_IDEAS = [
  "Poste ein Slow-Motion-Video vom entscheidenden Matchball.",
  "Story-Umfrage: 'Wer war für euch Spieler*in des Spiels?'",
  "Kurzes Interview mit dem/der Spieler*in des Spiels als Reel.",
  "Behind-the-Scenes: Aufwärmen vor dem Spiel zeigen.",
  "Vorstellung eines Vereinsmitglieds ('Spieler der Woche').",
  "Countdown-Story zum nächsten Heimspiel mit Datum/Uhrzeit.",
  "Karussell-Post mit den 3 besten Ballwechseln des Abends.",
  "Danke-Post an die Zuschauer:innen mit Stimmungsfoto von der Halle.",
  "Kurzes 'Trainingstipp der Woche'-Video von einem Trainer.",
  "Vergleich Tabellensituation vor/nach dem Spiel als Grafik.",
  "Frag-mich-alles-Story mit einem Spieler nach dem Spiel.",
  "Zeitraffer-Video vom Hallenaufbau vor dem Heimspiel.",
  "Geburtstags-Shoutout für ein Vereinsmitglied verbinden mit Spieltag.",
  "Kurzes Statement-Video des Mannschaftsführers zum Spielverlauf.",
  "Sponsoren-Dank-Post mit Teamfoto vor der Bande.",
];

function firstSentence(text) {
  if (!text) return "";
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed.endsWith(".") || trimmed.endsWith("!") ? `${trimmed} ` : `${trimmed}. `;
}

function generateContentIdeas({
  ownTeam = "TSV Schornbach",
  oppTeam,
  ownScore,
  oppScore,
  competition,
  highlight,
  captionCount = 4,
  ideaCount = 5,
} = {}) {
  if (oppTeam === undefined || ownScore === undefined || oppScore === undefined) {
    throw new Error("oppTeam, ownScore und oppScore sind erforderlich.");
  }
  const own = Number(ownScore);
  const opp = Number(oppScore);
  if (Number.isNaN(own) || Number.isNaN(opp)) {
    throw new Error("ownScore und oppScore müssen Zahlen sein.");
  }

  const type = resultType(own, opp);
  const competitionSuffix = competition ? ` (${competition})` : "";
  let highlightSentence = firstSentence(highlight);
  if (!highlightSentence && isCloseMatch(own, opp)) {
    highlightSentence = `${pick(CLOSE_MATCH_ADDITIONS, 1)[0]} `;
  }

  const templates = pick(CAPTION_TEMPLATES[type], captionCount);
  const captions = templates.map((tpl) =>
    tpl
      .replaceAll("{ownTeam}", ownTeam)
      .replaceAll("{oppTeam}", oppTeam)
      .replaceAll("{ownScore}", String(own))
      .replaceAll("{oppScore}", String(opp))
      .replaceAll("{competitionSuffix}", competitionSuffix)
      .replaceAll("{highlightSentence}", highlightSentence)
      .replace(/\s+/g, " ")
      .trim()
  );

  const ideas = pick(GENERIC_CONTENT_IDEAS, ideaCount);

  return { resultType: type, captions, ideas };
}

module.exports = { generateContentIdeas, resultType, isCloseMatch };
