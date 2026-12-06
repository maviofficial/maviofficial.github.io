import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const writeups = path.join(root, "writeups");
const days = Array.from({ length: 13 }, (_, index) => index + 19);

const stripHtml = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/\s+/g, " ")
  .trim();

const normalize = (sentence) => sentence
  .toLocaleLowerCase("fr-FR")
  .replace(/[“”«»]/g, '"')
  .replace(/\s+/g, " ")
  .trim();

const sentences = (html) => stripHtml(html)
  .split(/(?<=[.!?])\s+/)
  .map((sentence) => sentence.trim())
  .filter((sentence) => sentence.length >= 90)
  // The same API contract is intentionally repeated in every warmup. It is
  // evidence, but it is not the author's prose and must not trigger the voice
  // check.
  .filter((sentence) => !/decode the assigned blob|answer_id|set\d+\.message|three lowercase words separated/i.test(sentence));

const rows = [];
const phraseDays = new Map();

for (const day of days) {
  const dir = path.join(writeups, `day_${String(day).padStart(2, "0")}`, `warmups_day_${String(day).padStart(2, "0")}`, "writeup");
  const file = path.join(dir, "content.json");
  if (!fs.existsSync(file)) continue;

  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const modes = data.entry?.modes ?? {};
  const expert = modes.expert ?? "";
  const notes = modes.notes ?? "";
  const all = `${expert}\n${notes}`;
  const text = stripHtml(all);
  const commandCount = (all.match(/<pre[^>]*class="[^"]*language-(?:bash|shell|sh)[^"]*"/gi) ?? []).length
    + (all.match(/<pre[^>]*class="[^"]*cmd[^"]*"/gi) ?? []).length;
  const outputCount = (all.match(/SORTIE OBTENUE|OUTPUT OBTAINED/gi) ?? []).length;
  const etapCount = (all.match(/class="[^"]*etape[^"]*"/gi) ?? []).length;
  const falseLeadCount = (text.match(/fausse piste|faux départ|ça ne donne rien|ne donne rien d'exploitable/gi) ?? []).length;

  for (const sentence of sentences(expert)) {
    const key = normalize(sentence);
    if (!phraseDays.has(key)) phraseDays.set(key, []);
    phraseDays.get(key).push(day);
  }

  rows.push({
    day,
    status: data.status,
    chars: all.length,
    etapes: etapCount,
    commands: commandCount,
    outputs: outputCount,
    falseLeads: falseLeadCount,
    missingOutput: Math.max(0, commandCount - outputCount),
    missingCommand: Math.max(0, outputCount - commandCount),
  });
}

const repeated = [...phraseDays.entries()]
  .filter(([, dayList]) => new Set(dayList).size >= 2)
  .sort((a, b) => b[1].length - a[1].length || b[0].length - a[0].length);

console.log("day status chars etapes cmds outs false-pistes sans-sortie");
for (const row of rows) {
  console.log(`${String(row.day).padStart(2, "0")} ${row.status.padEnd(9)} ${String(row.chars).padStart(6)} ${String(row.etapes).padStart(6)} ${String(row.commands).padStart(4)} ${String(row.outputs).padStart(4)} ${String(row.falseLeads).padStart(12)} ${String(row.missingOutput).padStart(11)}`);
}

console.log("\nPhrases longues identiques entre jours");
if (repeated.length === 0) {
  console.log("aucune");
} else {
  for (const [sentence, dayList] of repeated.slice(0, 20)) {
    console.log(`J${dayList.join(", J")} · ${sentence}`);
  }
}

const problems = rows.filter((row) => row.missingOutput > 0 || row.missingCommand > 0 || row.falseLeads === 0);
console.log(`\nContrôle terminé : ${rows.length} warmups analysés, ${repeated.length} répétitions longues, ${problems.length} fiches à reprendre.`);
