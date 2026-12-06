import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const target = resolve(
  'D:/mika/BNIA/codex/website/huntress-2026/writeups/day_29/warmups_day_29/writeup/content.json',
);

const discovery = [
  '<article class="etape"><div class="tt"><b>02.3 · Je teste l’hypothèse brute</b><span>faux départ → observation → déclic</span></div><div class="cp">',
  '<p><b>Pourquoi je commence par là :</b> Le prompt me donne deux pistes : <i>sixty-four</i> et <i>thirteen</i>. Je teste d’abord la lecture Base64 directe, parce que la chaîne possède un alphabet et un padding qui ont l’air valides. Je ne change pas encore les lettres.</p>',
  '<pre class="cmd">base64 -d blob.txt | xxd -g 1 | head -n 2</pre><p class="writeup-command-output-label">SORTIE OBTENUE :</p>',
  '<pre class="out">00000000: 1b 3c b0 30 53 b7 a3 75 9e 55 31 32 2f 6f 71 9c  .&lt;.0S..u.U12/oq.\n00000010: 9e 5a 55 41 1b 9c a6 6d ab 64 a5 a0 a2 23 54 53  .ZUA...m.d...#TS</pre>',
  '<p>La commande accepte la chaîne, mais le résultat n’est pas un texte lisible. Ce test prouve seulement que le blob peut être consommé comme Base64 ; il ne prouve pas que j’ai trouvé la bonne couche. Je garde donc cette piste comme faux départ.</p>',
  '<pre class="cmd">tr \'A-Za-z\' \'N-ZA-Mn-za-m\' &lt; blob.txt</pre><p class="writeup-command-output-label">SORTIE OBTENUE :</p>',
  '<pre class="out">TmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXMgZXhhY3QgYW5zd2VyIHRvIHRoZSBHYW1lIE1hc3Rlcjogam92aWFsLWNvbWV0LW51Z2dldC0zMQ==</pre>',
  '<p>Là, la sortie ressemble à nouveau à du Base64 et elle se termine proprement par <code>==</code>. Le mot <i>thirteen</i> n’est donc pas le décodage final : c’est la première transformation qui révèle la seconde. Je passe au décodage manuel avec cette chaîne, puis je vérifie le message complet.</p>',
  '</div></article>',
].join('');

const doc = JSON.parse(await readFile(target, 'utf8'));
const slots = [
  ['entry.modes.notes', doc.entry.modes, 'notes'],
  ['entry.modes.expert', doc.entry.modes, 'expert'],
  ['entry.personalNotes', doc.entry, 'personalNotes'],
  ['entry.localized.fr.modes.notes', doc.entry.localized.fr.modes, 'notes'],
  ['entry.localized.fr.modes.expert', doc.entry.localized.fr.modes, 'expert'],
  ['entry.localized.fr.personalNotes', doc.entry.localized.fr, 'personalNotes'],
];

for (const [label, owner, key] of slots) {
  let html = owner[key];
  if (typeof html !== 'string') throw new Error(label + ': contenu absent');
  if (!html.includes('02.2 · Lecture brute')) throw new Error(label + ': étape 02.2 absente');
  html = html.replaceAll(
    'Je sépare le décodage Single, la répétition Time et le routage de chaque livraison Mastery.',
    'Je commence par le fichier Single, puis je vérifie le même raisonnement sur la livraison Time. Le Mastery, lui, m’oblige à garder chaque blob attaché à son set.',
  );
  html = html.replaceAll('02.2 · Lecture brute', '02.2 · Je regarde le blob sans le corriger');
  html = html.replaceAll(
    'Le codec doit venir de la forme des octets, pas du slug.',
    'Je ne choisis pas encore de codec : je veux d’abord voir si le fichier contient vraiment du texte ou seulement une représentation qui en a l’air.',
  );
  html = html.replaceAll('03.2 · Script déterministe', '03.2 · Je rejoue le chemin sur Time');
  html = html.replaceAll(
    'Une fois le geste compris en Single, le script ne fait que répéter la transformation sur les bytes Time.',
    'Le Single m’a donné la transformation. Sur Time, je la rejoue sur les octets livrés et je contrôle que le résultat reste rattaché à cette tentative, au lieu de reprendre le slug précédent.',
  );
  html = html.replaceAll(
    'La chaîne reste : octets attribués → représentation observée → transformation(s) démontrée(s) → message complet → dernière ligne non vide → answer_id. Single explique le mécanisme ; Time vérifie la répétition sur une attribution distincte ; Mastery répète la même discipline sans mélanger les livraisons.',
    'Pour Rotten Base, le point qui m’a débloqué est la sortie ROT13 qui révèle une nouvelle chaîne Base64. Je garde ensuite la même discipline dans les trois modes : partir du blob reçu, montrer la transformation, lire le message entier, puis envoyer le slug au bon answer_id.',
  );
  html = html.replaceAll(
    'import base64, html, json, gzip, zlib\n',
    'import base64, codecs, html, json, gzip, zlib\n',
  );
  html = html.replace('blob.txt: texte attribué', 'blob.txt: ASCII text, with no line terminators');
  html = html.replace('<b>02.3 · Décodage manuel</b>', '<b>02.4 · Décodage manuel</b>');
  if (!html.includes('Je teste l’hypothèse brute')) {
    html = html.replace(
      '<article class="etape"><div class="tt"><b>02.4 · Décodage manuel</b>',
      discovery + '<article class="etape"><div class="tt"><b>02.4 · Décodage manuel</b>',
    );
  }
  const contract = /(<h3>Mastery<\/h3>)(<p><b>Question\(s\) et answer_id :<\/b>[\s\S]*?<\/p><p><b>Answer_id attendus :<\/b>[\s\S]*?<\/p>)/;
  if (!html.includes('Contrat Mastery · afficher les 143 questions')) {
    html = html.replace(
      contract,
      '$1<p><b>Contrat :</b> 143 livraisons, une question par blob et un answer_id distinct par set.</p><details class="script"><summary>Contrat Mastery · afficher les 143 questions</summary>$2</details>',
    );
  }
  const transitions = [
    'Le résultat utile ici :',
    'Ce premier passage me montre :',
    'La conclusion de ce test :',
    'Ce que je ne mélange pas :',
    'Le résultat Time :',
    'La règle pour ce lot :',
    'Ce que le script confirme :',
  ];
  let transition = 0;
  html = html.replaceAll('<p><b>Ce que je retiens :</b>', () => (
    '<p><b>' + transitions[transition++ % transitions.length] + '</b>'
  ));
  owner[key] = html;
}

await writeFile(target, JSON.stringify(doc, null, 2) + '\n', 'utf8');
console.log('Fiche J29 révisée : ' + slots.length + ' variantes FR mises à jour.');
