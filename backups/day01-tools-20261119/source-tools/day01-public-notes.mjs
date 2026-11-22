const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const flag = value => `<span class="flag">${esc(value)}</span>`;
const step = (number, title, body) => `<article class="etape"><div class="tt"><b>${String(number).padStart(2, '0')}.</b><span>${title}</span></div><div class="cp"><p>${body}</p></div></article>`;
const result = (title, body) => `<div class="boite"><span class="t">${title}</span><p>${body}</p></div>`;
const note = (intro, steps, close) => `<div class="personal-notes-sequence detailed-notes"><p class="personal-note-intro">${intro}</p>${steps.map(([title, body], index) => step(index + 1, title, body)).join('')}${result('À retenir', close)}</div>`;

export const day01NotesFr = {
  welcome_robots: note(
    'Le premier challenge sert surtout à comprendre le fonctionnement de la Homebase et du Game Master. Le token reste dans la session et ne doit pas apparaître dans une fiche publique.',
    [
      ['Ouvrir la session attribuée', 'La connexion SSH donne accès à la machine de travail. Je récupère ensuite la liste officielle des challenges au lieu de déduire un identifiant.'],
      ['Lire la réponse du START', 'Pour <code>welcome-robots</code>, le Game Master renvoie un <code>issued_flag</code> et indique le champ <code>flag</code> dans les <code>answer_ids</code>.'],
      ['Valider la valeur reçue', 'Je renvoie exactement la valeur attribuée sous le bon identifiant. Le verdict enregistré est <code>CORRECT</code>, avec le flag de cette tentative.'],
    ],
    'Ce défi ne demande pas de deviner. Il faut suivre l’état de la tentative, garder la provenance de la valeur et utiliser l’identifiant fourni par le serveur.',
  ),
  read_the_rules: note(
    'Ici, le rendu de la page ne contient pas la réponse. L’indice important est dans le document HTML livré au navigateur.',
    [
      ['Comparer le rendu et le document', 'Je récupère le DOM avec Chromium en mode headless. Je cherche dans le HTML reçu, pas dans les éléments visibles à l’écran.'],
      ['Repérer le commentaire', 'La valeur est conservée dans un commentaire HTML. Elle apparaît à la ligne 4 de la sortie utilisée pour la validation.'],
      ['Conserver la réponse exacte', `Le flag trouvé est ${flag('flag{bf61aced6e7f9335385a70f33b20d188}')}. Rien n’est calculé à partir du CSS ou d’une animation.`],
    ],
    'Une page web est aussi un fichier. Quand l’énoncé parle du DOM ou de la source, le rendu visuel ne suffit pas.',
  ),
  warmups_day_01: note(
    'A Little Based est le premier artefact local. Le fichier contient un texte Base64 avec des espaces qui ne font pas partie de la donnée utile.',
    [
      ['Vérifier le fichier reçu', 'Le fichier fait 148 octets et est identifié comme un texte ASCII sans fin de ligne. Je garde les octets avant de les décoder.'],
      ['Décoder sans choisir une ligne au hasard', 'Après retrait des espaces, le contenu Base64 se décode en UTF-8. Le message contient une instruction finale destinée au Game Master.'],
      ['Lire l’instruction finale', `La valeur demandée est ${flag('dashing-tent-mosaic-17')}. Pour Mastery, chaque livraison doit rester associée à son <code>answer_id</code>.`],
    ],
    'Le décodage n’est qu’une étape. La réponse vient de l’instruction complète et doit rester liée à l’artefact qui l’a produite.',
  ),
  metadata_forensics_day_01_hash_to_ride: note(
    'Le fichier ZIP ne contient pas directement une réponse : il faut construire l’identité de la note à partir de ses bytes.',
    [
      ['Extraire le membre attribué', 'Le ZIP livré par le Game Master contient <code>evidence-note.txt</code>. La note fait exactement 240 octets.'],
      ['Préserver les bytes', 'Le texte indique de conserver le nom, la longueur et les digests. Je mesure le membre extrait, pas une copie réécrite par un éditeur.'],
      ['Répondre aux cinq champs', 'Le contrat demande le filename, la taille, le MD5, le SHA-1 et le SHA-256. Chaque valeur est calculée sur le même fichier et envoyée sous son <code>answer_id</code>.'],
    ],
    'Le nom du fichier donne un indice, mais l’identité vérifiable vient de la combinaison nom, taille et empreintes cryptographiques.',
  ),
  script_analysis_day_01_native_signals: note(
    'Power Play contient trois scripts PowerShell dans une archive chiffrée. Je les traite comme des données et je ne lance aucun script.',
    [
      ['Ouvrir l’archive sans exécuter son contenu', 'Le mot de passe de distribution est <code>infected</code>. L’extraction sert uniquement à lire les fichiers et leurs métadonnées.'],
      ['Séparer les trois scénarios', 'Les fichiers couvrent les volets resource, collection et impact. Je relève pour chacun le scénario, la technique ATT&amp;CK et les indicateurs demandés par le Game Master.'],
      ['Conserver les preuves', 'Les URLs, wallets, mutex, fichiers, User-Agent, extensions et notes sont associés au bon script. Le POC déchiffre et décode en mémoire, sans PowerShell ni exécution de l’hôte.'],
    ],
    'Le mot de passe ouvre l’archive, mais ne justifie pas l’exécution. La preuve vient du contenu décodé et de son association avec les quinze champs demandés.',
  ),
  mobile_android_day_01_exported_trust: note(
    'Exported Trust se lit comme une petite enquête Android : manifest, smali et asset JSON donnent chacun une partie de la réponse.',
    [
      ['Commencer par le manifest', 'Je repère <code>ChallengeActivity</code>, marquée <code>exported=true</code>, avec une route <code>VIEW</code>/<code>BROWSABLE</code>.'],
      ['Suivre les paramètres', 'Le smali lit <code>answer</code> et <code>case_id</code>, puis construit une requête. Le secret interne reste volontairement hors de la fiche.'],
      ['Lire l’asset sans installer l’APK', `Le JSON du puzzle fournit la valeur ${flag('ANS-DACC86F43B0B1C1A')}. Le POC vérifie le format et la provenance sans démarrer l’application.`],
    ],
    'Une Activity exportée est une surface d’appel publique. Ici, l’analyse statique suffit : comprendre les entrées contrôlées et lire l’asset attribué.',
  ),
  binary_reverse_engineering_day_01_c_elf_orientation: note(
    'ELF Aware demande de lire un binaire avant de penser désassemblage. Les réponses viennent des headers, des sections et des symboles.',
    [
      ['Identifier le format', 'Le fichier est ELF64, little-endian, x86-64 et de type ET_EXEC. Le point d’entrée indiqué est <code>0x401030</code>.'],
      ['Lire la section utile', 'La section <code>.huntress</code> contient le marqueur <code>BR01-SYMBOL-ORIENTATION</code>.'],
      ['Vérifier le symbole', 'Le symbole <code>recover_code</code> est présent dans <code>.symtab</code>. Sa constante de retour est <code>0x539</code>, soit 1337.'],
      ['Garder les variantes séparées', 'Le Time Trial et le Mastery livrent plusieurs ELF. Les slots stripped peuvent ne pas avoir de symbole : la réponse devient alors <code>none</code>, sans extrapolation.'],
    ],
    'Le nom du fichier ne suffit pas. Chaque champ doit être lu dans l’ELF attribué, puis conservé avec le slot qui l’a produit.',
  ),
};

export const day01NotesEn = {
  welcome_robots: note('The first challenge mainly establishes the Homebase and Game Master workflow. The session token stays private.', [['Open the assigned session', 'SSH gives access to the work machine. I then read the official challenge list instead of guessing an identifier.'], ['Read START', 'For <code>welcome-robots</code>, the Game Master returns an <code>issued_flag</code> and lists <code>flag</code> in <code>answer_ids</code>.'], ['Validate the returned value', 'I submit the assigned value under the exact field. The recorded verdict is <code>CORRECT</code>.']], 'There is nothing to guess here: preserve the attempt state, the value provenance and the answer identifier.'),
  read_the_rules: note('The rendered page does not show the answer. The useful evidence is in the HTML document delivered to the browser.', [['Compare rendering and document', 'I collect the DOM with headless Chromium and search the delivered HTML, not only the visible elements.'], ['Find the comment', 'The value is stored in an HTML comment and appears on line 4 of the validation output.'], ['Keep the exact value', `The flag is ${flag('flag{bf61aced6e7f9335385a70f33b20d188}')}. Nothing is derived from CSS or animation.`]], 'A web page is also a file. When the challenge points to the DOM or source, the visual rendering is not enough.'),
  warmups_day_01: note('A Little Based is the first local artifact. It contains Base64 text with spaces that are not part of the useful data.', [['Verify the file', 'The file is 148 bytes and is identified as ASCII text without a line ending.'], ['Decode the complete message', 'After removing whitespace, the Base64 decodes to UTF-8 and ends with an instruction for the Game Master.'], ['Read the final instruction', `The value to submit is ${flag('dashing-tent-mosaic-17')}. In Mastery, keep each delivery tied to its <code>answer_id</code>.`]], 'Decoding is only one step. The answer comes from the complete instruction and its assigned artifact.'),
  metadata_forensics_day_01_hash_to_ride: note('The ZIP does not contain a ready-made answer. The note identity must be built from its bytes.', [['Extract the assigned member', 'The ZIP contains <code>evidence-note.txt</code>, exactly 240 bytes long.'], ['Preserve the bytes', 'The note asks for the filename, length and digests. I measure the extracted member, not an editor-rewritten copy.'], ['Answer the five fields', 'The contract asks for filename, size, MD5, SHA-1 and SHA-256. Each value is calculated from the same file and submitted under its <code>answer_id</code>.']], 'A filename is only a label. The verifiable identity is the combination of name, length and cryptographic digests.'),
  script_analysis_day_01_native_signals: note('Power Play contains three PowerShell scripts in an encrypted archive. I treat them as data and never execute a script.', [['Open the archive without running its content', 'The distribution password is <code>infected</code>. Extraction is only used to read the files and metadata.'], ['Separate the scenarios', 'The files cover resource, collection and impact. For each one I record the scenario, ATT&amp;CK technique and requested indicators.'], ['Keep the evidence linked', 'URLs, wallets, mutexes, files, User-Agent values, extensions and notes stay attached to the correct script. The POC decodes in memory only.']], 'The password opens the archive; it does not justify execution. The evidence is the decoded content and its mapping to the fifteen fields.'),
  mobile_android_day_01_exported_trust: note('Exported Trust is a small Android investigation: manifest, smali and the JSON asset each provide part of the answer.', [['Start with the manifest', 'I locate <code>ChallengeActivity</code>, marked <code>exported=true</code>, with a <code>VIEW</code>/<code>BROWSABLE</code> route.'], ['Follow the parameters', 'The smali reads <code>answer</code> and <code>case_id</code> and builds a request. The embedded secret stays out of the public page.'], ['Read the asset without installing the APK', `The puzzle JSON provides ${flag('ANS-DACC86F43B0B1C1A')}. The POC checks the format and provenance without starting the app.`]], 'An exported Activity is a public call surface. Static analysis is enough here: understand the caller-controlled inputs and read the assigned asset.'),
  binary_reverse_engineering_day_01_c_elf_orientation: note('ELF Aware starts with binary identification. The answers come from headers, sections and symbols before disassembly.', [['Identify the format', 'The file is ELF64, little-endian, x86-64 and ET_EXEC. Its entry point is <code>0x401030</code>.'], ['Read the useful section', 'The <code>.huntress</code> section contains <code>BR01-SYMBOL-ORIENTATION</code>.'], ['Verify the symbol', '<code>recover_code</code> is present in <code>.symtab</code>. Its return constant is <code>0x539</code>, or 1337.'], ['Keep variants separate', 'Time Trial and Mastery deliver several ELF files. Stripped slots may have no symbol; the exact answer is then <code>none</code>.']], 'The filename is not evidence by itself. Every field must come from the assigned ELF and remain attached to its slot.'),
};

export const day01NotesPt = {
  welcome_robots: note('O primeiro desafio estabelece o fluxo da Homebase e do Game Master. O token da sessão fica privado.', [['Abrir a sessão atribuída', 'O SSH dá acesso à máquina de trabalho. Depois consulto a lista oficial de desafios, sem adivinhar o identificador.'], ['Ler o START', 'Para <code>welcome-robots</code>, o Game Master devolve um <code>issued_flag</code> e indica <code>flag</code> nos <code>answer_ids</code>.'], ['Validar o valor devolvido', 'Envio o valor atribuído no campo exato. O veredito registado é <code>CORRECT</code>.']], 'Aqui não há nada para adivinhar: conservar o estado da tentativa, a origem do valor e o identificador da resposta.'),
  read_the_rules: note('A página renderizada não mostra a resposta. A evidência útil está no documento HTML entregue ao navegador.', [['Comparar render e documento', 'Recolho o DOM com Chromium headless e procuro no HTML recebido, não apenas nos elementos visíveis.'], ['Encontrar o comentário', 'O valor está num comentário HTML e aparece na linha 4 da saída usada para validar.'], ['Guardar o valor exato', `O flag é ${flag('flag{bf61aced6e7f9335385a70f33b20d188}')}. Nada é calculado a partir de CSS ou animação.`]], 'Uma página web também é um ficheiro. Quando o desafio aponta para o DOM ou para a source, o render visual não chega.'),
  warmups_day_01: note('A Little Based é o primeiro artefacto local. Contém texto Base64 com espaços que não fazem parte dos dados úteis.', [['Verificar o ficheiro', 'O ficheiro tem 148 bytes e é identificado como texto ASCII sem fim de linha.'], ['Descodificar a mensagem completa', 'Depois de remover os espaços, o Base64 é convertido em UTF-8 e termina com uma instrução para o Game Master.'], ['Ler a instrução final', `O valor a enviar é ${flag('dashing-tent-mosaic-17')}. No Mastery, cada entrega fica ligada ao seu <code>answer_id</code>.`]], 'Descodificar é só uma etapa. A resposta vem da instrução completa e do artefacto atribuído.'),
  metadata_forensics_day_01_hash_to_ride: note('O ZIP não traz uma resposta pronta. A identidade da nota é construída a partir dos seus bytes.', [['Extrair o membro atribuído', 'O ZIP contém <code>evidence-note.txt</code>, com exatamente 240 bytes.'], ['Preservar os bytes', 'A nota pede o nome, o tamanho e os digests. Meço o membro extraído, não uma cópia reescrita.'], ['Responder aos cinco campos', 'O contrato pede filename, tamanho, MD5, SHA-1 e SHA-256. Cada valor é calculado no mesmo ficheiro e enviado com o seu <code>answer_id</code>.']], 'O nome é apenas uma etiqueta. A identidade verificável é a combinação de nome, tamanho e impressões criptográficas.'),
  script_analysis_day_01_native_signals: note('Power Play contém três scripts PowerShell numa archive cifrada. Trato-os como dados e não executo nenhum script.', [['Abrir a archive sem executar o conteúdo', 'A palavra-passe de distribuição é <code>infected</code>. A extração serve apenas para ler os ficheiros.'], ['Separar os cenários', 'Os ficheiros cobrem resource, collection e impact. Para cada um registo o cenário, a técnica ATT&amp;CK e os indicadores pedidos.'], ['Manter a prova associada', 'URLs, wallets, mutexes, ficheiros, User-Agent, extensões e notas ficam ligados ao script correto. O POC descodifica apenas em memória.']], 'A palavra-passe abre a archive, mas não justifica a execução. A prova é o conteúdo descodificado e a sua associação aos quinze campos.'),
  mobile_android_day_01_exported_trust: note('Exported Trust é uma pequena investigação Android: manifest, smali e asset JSON dão partes diferentes da resposta.', [['Começar pelo manifest', 'Localizo <code>ChallengeActivity</code>, marcada <code>exported=true</code>, com uma rota <code>VIEW</code>/<code>BROWSABLE</code>.'], ['Seguir os parâmetros', 'O smali lê <code>answer</code> e <code>case_id</code> e constrói um pedido. O secret interno fica fora da página pública.'], ['Ler o asset sem instalar o APK', `O JSON do puzzle fornece ${flag('ANS-DACC86F43B0B1C1A')}. O POC confirma o formato e a origem sem iniciar a aplicação.`]], 'Uma Activity exportada é uma superfície pública. A análise estática chega: entender as entradas controladas pelo chamador e ler o asset atribuído.'),
  binary_reverse_engineering_day_01_c_elf_orientation: note('ELF Aware começa pela identificação do binário. As respostas vêm dos headers, das secções e dos símbolos antes do disassembly.', [['Identificar o formato', 'O ficheiro é ELF64, little-endian, x86-64 e ET_EXEC. O entry point é <code>0x401030</code>.'], ['Ler a secção útil', 'A secção <code>.huntress</code> contém <code>BR01-SYMBOL-ORIENTATION</code>.'], ['Confirmar o símbolo', '<code>recover_code</code> existe em <code>.symtab</code>. A constante de retorno é <code>0x539</code>, ou 1337.'], ['Separar as variantes', 'Time Trial e Mastery entregam vários ELF. Um slot stripped pode não ter símbolo; nesse caso a resposta exata é <code>none</code>.']], 'O nome do ficheiro não é prova. Cada campo deve vir do ELF atribuído e ficar ligado ao seu slot.'),
};
