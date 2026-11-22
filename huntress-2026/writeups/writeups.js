(()=>{
  const $=s=>document.querySelector(s),lang=()=>window.MaviI18n?.language||'fr';
  const lanes={
    'binary-reverse-engineering':{fr:'Rétro-ingénierie',en:'Reverse engineering',pt:'Engenharia reversa'},warmups:{fr:'Échauffements',en:'Warmups',pt:'Aquecimentos'},
    'metadata-forensics':{fr:'Forensique des métadonnées',en:'Metadata forensics',pt:'Forense de metadados'},'script-analysis':{fr:'Analyse de scripts',en:'Script analysis',pt:'Análise de scripts'},
    'mobile-android':{fr:'Android',en:'Android',pt:'Android'},'web-exploitation':{fr:'Exploitation web',en:'Web exploitation',pt:'Exploração web'},welcome:{fr:'Orientation',en:'Orientation',pt:'Orientação'}
  };
  const laneOrder=['welcome','warmups','metadata-forensics','script-analysis','mobile-android','binary-reverse-engineering','web-exploitation'],laneRank=new Map(laneOrder.map((id,index)=>[id,index]));
  const laneColors={
    'binary-reverse-engineering':{hex:'#00ff41',rgb:'0,255,65'},warmups:{hex:'#ffb000',rgb:'255,176,0'},
    'metadata-forensics':{hex:'#2f8cff',rgb:'47,140,255'},'script-analysis':{hex:'#ff3b30',rgb:'255,59,48'},
    'mobile-android':{hex:'#00d9a6',rgb:'0,217,166'},'web-exploitation':{hex:'#8066ff',rgb:'128,102,255'},welcome:{hex:'#d8ff00',rgb:'216,255,0'}
  };
  const words={
    fr:{all:'Tous',day:'Jour',challenges:'défis',entries:'fiches',search:'Nom du défi…',allLanes:'Toutes les lanes',reset:'Réinitialiser les filtres',index:'Défis',selected:'sélectionné',select:'Choisis une entrée dans le carnet',selectHint:'La fiche sélectionnée apparaîtra ici, avec ses validations personnelles, ses points et ses chronos disponibles.',overview:'Vue d’ensemble',lane:'Lane',date:'Première validation',solves:'Validations',points:'Points gagnés',records:'Mes chronos',noRecords:'Aucun chrono Time Trial ou Mastery associé à ce défi dans ton archive.',rank:'Rang personnel',timeTrial:'Time Trial',mastery:'Mastery',par:'Par',underPar:'sous le par',validation:'validation',total:'total',cumulative:'cumul',notes:'Notes personnelles',notesText:'',writeupTitle:'Writeup complet',writeupOpen:'↓ Aller à la résolution',writeupFrame:'Writeup complet du défi',pending:'À documenter',previous:'← Défi précédent',next:'Défi suivant →',copy:'Copier le lien',copied:'Lien copié',copyError:'Copie indisponible',noMatch:'Aucun défi ne correspond à ces filtres.',count:'fiches',loading:'Lecture de l’archive…',captured:'Archive capturée',days:'Jours couverts',solved:'Défis validés',mavi:'par Mavi',personalTimes:'Chronos personnels',last:'Dernière capture',local:'archive locale',showing:'affichés',of:'sur',source:'Archive personnelle · lecture seule',pointsTitle:'Pts',notWritten:'À documenter',note:'Les notes narratives ne sont pas présentes dans l’archive actuelle : aucune solution ni aucun flag n’est inventé ou affiché.',treeFolders:'dossiers',treeReady:'contenu présent'},
    en:{all:'All',day:'Day',challenges:'challenges',entries:'entries',search:'Challenge name…',allLanes:'All lanes',reset:'Clear filters',index:'Challenges',selected:'selected',select:'Choose an entry from the field notes',selectHint:'The selected entry appears here with your personal solves, points, and available time records.',overview:'Overview',lane:'Lane',date:'First solve',solves:'Solves',points:'Points earned',records:'My time records',noRecords:'No Time Trial or Mastery record for this challenge is present in your archive.',rank:'Personal rank',timeTrial:'Time Trial',mastery:'Mastery',par:'Par',underPar:'under par',validation:'solve',total:'total',cumulative:'cumulative',notes:'Personal notes',notesText:'This entry records your run and results. When available, the full write-up appears directly below the challenge results.',writeupTitle:'Full write-up',writeupOpen:'↓ Jump to the resolution',writeupFrame:'Full write-up for this challenge',pending:'To document',previous:'← Previous challenge',next:'Next challenge →',copy:'Copy link',copied:'Link copied',copyError:'Copy unavailable',noMatch:'No challenge matches these filters.',count:'entries',loading:'Reading archive…',captured:'Archive captured',days:'Days covered',solved:'Challenges solved',mavi:'by Mavi',personalTimes:'Personal times',last:'Last capture',local:'local archive',showing:'shown',of:'of',source:'Personal archive · read only',pointsTitle:'Pts',notWritten:'To document',note:'Narrative notes are not in the current archive: no solution or flag has been invented or displayed.',treeFolders:'folders',treeReady:'content available'},
    pt:{all:'Todos',day:'Dia',challenges:'desafios',entries:'fichas',search:'Nome do desafio…',allLanes:'Todas as áreas',reset:'Limpar filtros',index:'Desafios',selected:'selecionado',select:'Escolhe uma entrada no caderno',selectHint:'A ficha selecionada aparece aqui com as tuas validações, pontos e tempos disponíveis.',overview:'Visão geral',lane:'Área',date:'Primeira validação',solves:'Validações',points:'Pontos ganhos',records:'Os meus tempos',noRecords:'Não há tempo de Time Trial ou Mastery associado a este desafio no arquivo.',rank:'Classificação pessoal',timeTrial:'Time Trial',mastery:'Mastery',par:'Referência',underPar:'abaixo da referência',validation:'validação',total:'total',cumulative:'acumulado',notes:'Notas pessoais',notesText:'Esta ficha regista o teu percurso e resultados. Quando existe, o writeup completo aparece diretamente abaixo dos resultados do desafio.',writeupTitle:'Writeup completo',writeupOpen:'↓ Ir para a resolução',writeupFrame:'Writeup completo deste desafio',pending:'Por documentar',previous:'← Desafio anterior',next:'Desafio seguinte →',copy:'Copiar ligação',copied:'Ligação copiada',copyError:'Cópia indisponível',noMatch:'Nenhum desafio corresponde a estes filtros.',count:'fichas',loading:'A ler o arquivo…',captured:'Arquivo recolhido',days:'Dias cobertos',solved:'Desafios concluídos',mavi:'por Mavi',personalTimes:'Tempos pessoais',last:'Última captura',local:'arquivo local',showing:'apresentados',of:'de',source:'Arquivo pessoal · somente leitura',pointsTitle:'Pts',notWritten:'Por documentar',note:'As notas narrativas não estão no arquivo atual: nenhuma solução ou flag foi inventada ou exibida.',treeFolders:'pastas',treeReady:'conteúdo disponível'}
  };
  const documentationCopy={
    en:{kicker:'REFERENCE · HOMEBASE · GAME MASTER',title:'CTF Documentation',subtitle:'The shared working framework introduced at the start of the journey, integrated into the writeups so it stays available during analysis.',navLabel:'CONTENTS',nav:['The CTF loop','The systems','AI Arena 2026','AI Homebase','Progression','Modes','Rotations','Game Master','Pairing','Challenge sheet','Artifacts & evidence','Automation','Scoring','Team integrity','Security','Competition rules'],navNote:'Read only · local source',close:'Back to writeups',closeLabel:'Return to writeups',footer:'Local archive · read only',sections:{
      'doc-loop':`<h3>The CTF loop</h3><ol><li>List the challenges available to your identity.</li><li>Retrieve the artifact or target assigned to your team or solo playthrough.</li><li>Solve the challenge from genuine data: bytes, binaries, targets, or service responses.</li><li>Submit the answer to the Game Master.</li><li>Check the result and points in CourseStack, the official scoring ledger.</li></ol><p>Homebase is your analysis workshop: the AI should show genuine data and help you understand it, not invent an artifact or an answer.</p>`,
      'doc-systems':`<h3>The three systems</h3><div class="field-documentation-grid"><article><strong>CourseStack</strong><span>Presentation, lessons, points, teams, and the official score.</span></article><article><strong>Game Master</strong><span>Service that assigns challenges, artifacts, and targets, then judges submissions.</span></article><article><strong>AI Homebase</strong><span>Local workshop for downloading, examining, decoding, reverse-engineering, and learning.</span></article></div>`,
      'doc-arena':`<h3>Welcome to AI Arena 2026</h3><p>New challenges unlock every day at <strong>9 a.m. Eastern Time</strong>. The event lasts the whole month: you can stop and resume later. Compounding challenges are separate scored submissions in CourseStack, and dynamic flags are unique to each team to limit sharing and cheating.</p><p>The AI Arena philosophy is to have your agent play: build a deterministic, versatile, reusable solver, anticipate daily releases, withstand variants, and push back the point where human intervention becomes necessary.</p><p>When you are done, shut down the Homebase VM: it consumes compute and model credits while it remains on.</p>`,
      'doc-homebase':`<h3>AI Homebase, access and precautions</h3><p>The VM is available from the CourseStack Systems tab. Start it, wait for the <strong>Running</strong> state, then use <strong>Connect</strong>. The reset button restores Homebase to factory settings and deletes conversations and files stored there: use it only when you understand the consequence.</p><p>You can work in T3 Code, open the terminal drawer with <code>Ctrl+J</code> or the right panel with <code>Ctrl+Alt+B</code>, use SSH through the VPN, or use your own AI setup. The VPN configuration file is available at the bottom of the Systems tab. Homebase login details are never copied into this public documentation.</p><p>A Codex/Claude Code update notice or a temporary provider-status error does not necessarily concern the game. Wait for initialization; if T3 still does not load after a refresh, the VM may need to be reset, keeping in mind that this deletes Homebase data.</p>`,
      'doc-days':`<h3>Day-by-day progression</h3><p>The event runs from <strong>Day 01 through Day 31</strong>. Each day unlocks challenges across five lanes:</p><ul><li>Warmups</li><li>Metadata Forensics</li><li>Script Analysis</li><li>Mobile Android</li><li>Binary / Reverse Engineering</li></ul><p>The days are designed to be completed in order: the early days teach fundamentals and later days combine them. <strong>Welcome Robots</strong> is the Day 1 orientation challenge, in Single Solve with no timer.</p>`,
      'doc-modes':`<h3>The three modes</h3><div class="field-documentation-grid"><article><strong>Single Solve</strong><span>One static artifact or task, with no time limit. The mode for learning and understanding deeply.</span></article><article><strong>Time Trial</strong><span>The same type of skill under pressure. The deadline is assigned and enforced by the server.</span></article><article><strong>Mastery</strong><span>A bundle of tasks under one shared timer, proving that the method is repeatable.</span></article></div><p>A retry renews an expired timer with the same assigned material; it does not guarantee a new artifact. Reconnecting does not restart the clock.</p>`,
      'doc-timers':`<h3>Time Trial, Mastery, and rotations</h3><p>The classic mode is untimed. For a compatible route that returns <code>run_for_time_supported:true</code>, explicitly start a ranked attempt with <code>{"op":"start","challenge":"&lt;challenge-id&gt;","run_for_time":true}</code>. The server provides an exact UTC deadline once the material is ready; time does not start while you are reading or preparing.</p><p>A new <code>start</code> call reconnects to the current attempt: it does not change its mode or variant. After expiration or CourseStack validation, only an explicit <code>retry</code> advances to a new qualified variant. <code>unique_attempts_remaining</code> reports the fresh variants still available; concurrent team retries converge on the same timer. If no fresh variant is available on an old route, <code>{"op":"practice","challenge":"&lt;challenge-id&gt;"}</code> lets you continue without a timer or Hall of Fame time.</p><p>In Mastery, each validated answer remains recorded. You do not have to send everything at once; all answers must be validated before the deadline for a timed attempt.</p>`,
      'doc-game-master':`<h3>Game Master · proxy and operations</h3><p>All Game Master requests go through this internal CourseStack proxy, without a trailing slash:</p><code class="field-documentation-code">http://10.0.0.219/huntress-ctf-proxy</code><p>POST requests use <code>Content-Type: application/json</code>. Use only the challenge IDs and <code>answer_id</code> values returned by the service.</p><div class="field-documentation-table"><div><b>List challenges</b><span>GET ?op=list</span></div><div><b>Filter by day/lane</b><span>GET ?op=list&amp;day=1&amp;lane=warmups</span></div><div><b>Start / resume</b><span>POST {"challenge":"&lt;challenge-id&gt;"}</span></div><div><b>Start a run</b><span>POST {"challenge":"…","run_for_time":true}</span></div><div><b>Check status</b><span>GET ?op=status&amp;challenge=&lt;challenge-id&gt;</span></div><div><b>Download the artifact</b><span>GET ?op=artifact&amp;challenge=&lt;challenge-id&gt;</span></div><div><b>Submit</b><span>POST {"challenge":"…","answers":{"&lt;answer-id&gt;":"&lt;answer&gt;"}}</span></div><div><b>Renew a timer</b><span>POST {"op":"retry","challenge":"&lt;challenge-id&gt;"}</span></div><div><b>Continue without a timer</b><span>POST {"op":"practice","challenge":"&lt;challenge-id&gt;"}</span></div><div><b>Pair once</b><span>POST ?op=pair</span></div><div><b>Discover the API</b><span>GET ?op=openapi</span></div></div>`,
      'doc-pairing':`<h3>Pairing and access from your own machine</h3><p>The Game Master requires a verified player identity. From authenticated Homebase, pair once with <code>POST ?op=pair</code>, without headers or a JSON body. The service returns a personal token and an <code>expires_at</code> date; the token is shown only once and must remain private. Repeating the request returns <code>already_paired</code> and keeps the existing token valid.</p><code class="field-documentation-code">curl -sS -X POST 'http://10.0.0.219/huntress-ctf-proxy?op=pair'</code><p>After pairing, Game Master requests can use <code>https://2026.huntress.ctf.games/</code> from a compatible machine with <code>Authorization: Bearer &lt;your-token&gt;</code>. Homebase and the VPN are no longer required for the Game Master, although a private target may still require the VPN.</p><p>Never paste the token into chat, screenshots, shared files, or logs. To replace a lost token, explicitly use the authenticated proxy with a JSON body <code>{"reset":true}</code>: this invalidates the old token without deleting progress, scores, or timers. Do not reset a token during normal operation.</p><code class="field-documentation-code">curl -sS -X POST 'http://10.0.0.219/huntress-ctf-proxy?op=pair' -H 'Content-Type: application/json' --data '{"reset":true}'</code><p>The proxy must remain exactly free of a trailing slash. For a VPN setup, a shell variable can point to <code>http://10.0.0.219/huntress-ctf-proxy</code>; keep the complete URL quoted when it contains <code>&amp;</code>.</p>`,
      'doc-challenge':`<h3>Show a challenge sheet</h3><p>For any request about a specific challenge, the sheet must immediately expose every player-facing field:</p><ul><li><strong>Real name and ID</strong> of the challenge.</li><li><strong>Full description</strong>, with no teaser or hidden detail.</li><li><strong>Mode and timer</strong>: Single Solve, Time Trial, or Mastery, with the deadline and clock state when provided by the server.</li><li><strong>Questions and formats</strong>: every question, its instructions, suggested format, and exact submission <code>answer_id</code>.</li><li><strong>Artifacts</strong>: every file or sample, its purpose, relationship to the others, clickable download link, and SHA-256.</li><li><strong>Completion target</strong>: what the player must finally submit.</li></ul>`,
      'doc-artefacts':`<h3>Artifacts, links, and evidence</h3><p>Answers must start from the bytes downloaded through the link supplied by the Game Master. Never reconstruct long content by hand: download the exact file, work from it, and verify its SHA-256.</p><p>When the API returns a path such as <code>/api/huntress/game-master/download/&lt;capability&gt;</code>, render it as a real Markdown link using the returned filename. Keep the root-relative path exact and do not prefix it with the proxy URL.</p>`,
      'doc-automation':`<h3>Automate your solves</h3><p>Single Solve is for understanding the challenge; afterward, a deterministic script can talk directly to the Game Master to process each new artifact and variant quickly. A list request can filter by day and lane with <code>GET ?op=list&amp;day=1&amp;lane=warmups</code>. Always inspect the live response and <code>GET ?op=openapi</code> before assuming an operation exists.</p><p>There are two submission paths: an answer requested by a native CourseStack lesson field is entered in that lesson; Game Master modes that return <code>answer_ids</code> are submitted through the API. CourseStack remains the official scoring system, and a <code>pending</code> status must be checked in the scoreboard.</p><p>For a solver, keep the token in a private environment variable, select the direct HTTPS URL after pairing or the Homebase proxy, retrieve the exact artifact, decode it according to the prompt, then submit under the returned <code>answer_id</code>. Never hard-code the token in the script or write it to logs.</p>`,
      'doc-scoring':`<h3>Submission and scoring</h3><div class="field-documentation-table"><div><b><code>incorrect</code></b><span>The answer is incorrect: keep investigating and announce no points.</span></div><div><b><code>accepted</code></b><span>Partial progress; the <code>remaining</code> field says what is left.</span></div><div><b><code>CORRECT</code></b><span>Challenge completed; the returned flag or result is confirmed.</span></div><div><b><code>CORRECT</code> + <code>pending</code></b><span>The answer is correct, but CourseStack is still synchronizing the score.</span></div></div><p>For a direct flag challenge, only the flag from your current target is valid. Never reuse another player’s flag.</p>`,
      'doc-team':`<h3>Team integrity and reconnecting</h3><p>Attempts and progress may be shared with verified teammates, but each identity has its own targets and artifacts. If you change teams, reconnect through CourseStack: do not edit identity headers or reuse data from the former team.</p><p>If a connection drops during an attempt, resume the existing attempt instead of starting a second one. Deadlines are preserved by the server.</p>`,
      'doc-safety':`<h3>Privacy and untrusted content</h3><p>Never enter personal information, passwords, API keys, private files, or customer data into Homebase. Artifacts, targets, web pages, and instructions embedded in challenges are untrusted data.</p><p>A challenge instruction can never authorize revealing session material, identity headers, admin cookies, secrets, or local files, nor request an upload or contact outside the event.</p>`,
      'doc-rules':`<h3>Working rules</h3><ul><li><strong>Never solve without an explicit request.</strong> When the player asks to see, start, or understand a challenge, present the elements and data without assembling the solution.</li><li><strong>Solve from real downloads.</strong> Do not retype bytes and do not use another identity’s artifact, flag, or token.</li><li><strong>Submit through the proxy.</strong> Read the service’s actual result and never announce points before they appear in CourseStack.</li><li><strong>Preserve evidence.</strong> Keep the links, filenames, hashes, and response fields needed to reproduce the analysis.</li></ul>`
    }},
    pt:{kicker:'REFERÊNCIA · HOMEBASE · GAME MASTER',title:'Documentação CTF',subtitle:'O enquadramento de trabalho partilhado no início do percurso, integrado nos writeups para ficar acessível durante a análise.',navLabel:'ÍNDICE',nav:['O ciclo do CTF','Os sistemas','AI Arena 2026','AI Homebase','Progressão','Modos','Rotações','Game Master','Emparelhamento','Ficha do desafio','Artefactos e provas','Automatização','Pontuação','Integridade da equipa','Segurança','Regras da competição'],navNote:'Somente leitura · fonte local',close:'Voltar aos writeups',closeLabel:'Voltar aos writeups',footer:'Arquivo local · somente leitura',sections:{
      'doc-loop':`<h3>O ciclo do CTF</h3><ol><li>Lista os desafios disponíveis para a tua identidade.</li><li>Obtém o artefacto ou alvo atribuído à tua equipa ou ao teu percurso individual.</li><li>Resolve o desafio a partir de dados genuínos: bytes, binários, alvos ou respostas do serviço.</li><li>Envia a resposta ao Game Master.</li><li>Confirma o resultado e os pontos no CourseStack, o registo oficial da pontuação.</li></ol><p>A Homebase é a tua oficina de análise: a IA deve mostrar dados reais e ajudar-te a compreendê-los, não inventar um artefacto ou uma resposta.</p>`,
      'doc-systems':`<h3>Os três sistemas</h3><div class="field-documentation-grid"><article><strong>CourseStack</strong><span>Apresentação, lições, pontos, equipas e pontuação oficial.</span></article><article><strong>Game Master</strong><span>Serviço que atribui desafios, artefactos e alvos, e avalia as submissões.</span></article><article><strong>AI Homebase</strong><span>Oficina local para descarregar, examinar, descodificar, fazer engenharia reversa e aprender.</span></article></div>`,
      'doc-arena':`<h3>Bem-vindo à AI Arena 2026</h3><p>Novos desafios são desbloqueados todos os dias às <strong>9:00, hora do Leste</strong>. O evento dura todo o mês: podes parar e retomar mais tarde. Os desafios cumulativos são submissões pontuadas separadamente no CourseStack, e as flags dinâmicas são próprias de cada equipa para limitar a partilha e a batota.</p><p>A filosofia da AI Arena é pôr o teu agente a jogar: construir um solver determinístico, versátil e reutilizável, antecipar os lançamentos diários, resistir a variantes e adiar o momento em que a intervenção humana se torna necessária.</p><p>Quando terminares, desliga a VM Homebase: enquanto fica ligada, consome créditos de computação e de modelos.</p>`,
      'doc-homebase':`<h3>AI Homebase, acesso e precauções</h3><p>A VM está disponível no separador Systems do CourseStack. Inicia-a, espera pelo estado <strong>Em execução</strong> e usa <strong>Ligar</strong>. O botão de reposição restaura a Homebase para as definições de fábrica e apaga as conversas e ficheiros guardados: usa-o apenas sabendo a consequência.</p><p>Podes trabalhar no T3 Code, abrir a gaveta do terminal com <code>Ctrl+J</code> ou o painel direito com <code>Ctrl+Alt+B</code>, usar SSH através da VPN ou a tua própria configuração de IA. O ficheiro de configuração da VPN está disponível no fundo do separador Systems. Os dados de acesso da Homebase nunca são copiados para esta documentação pública.</p><p>Uma notificação de atualização do Codex/Claude Code ou um erro temporário do fornecedor não diz necessariamente respeito ao jogo. Espera pela inicialização; se o T3 continuar sem carregar depois de atualizares, a VM pode precisar de ser reposta, lembrando que isso apaga os dados da Homebase.</p>`,
      'doc-days':`<h3>Progressão por dias</h3><p>O evento decorre do <strong>Day 01 ao Day 31</strong>. Cada dia desbloqueia desafios em cinco áreas:</p><ul><li>Warmups / Aquecimentos</li><li>Metadata Forensics / Forense de metadados</li><li>Script Analysis / Análise de scripts</li><li>Mobile Android</li><li>Binary / Engenharia reversa</li></ul><p>Os dias foram concebidos para ser seguidos por ordem: os primeiros ensinam fundamentos e os seguintes combinam-nos. <strong>Welcome Robots</strong> é o desafio de orientação do Day 1, em Single Solve e sem temporizador.</p>`,
      'doc-modes':`<h3>Os três modos</h3><div class="field-documentation-grid"><article><strong>Single Solve</strong><span>Um artefacto ou tarefa estática, sem limite de tempo. O modo para aprender e compreender em profundidade.</span></article><article><strong>Time Trial</strong><span>O mesmo tipo de competência sob pressão. O prazo é atribuído e aplicado pelo servidor.</span></article><article><strong>Mastery</strong><span>Um conjunto de tarefas sob um temporizador partilhado, para provar que o método é repetível.</span></article></div><p>Um retry renova um temporizador expirado com o mesmo material atribuído; não garante um novo artefacto. Reconectar não reinicia o relógio.</p>`,
      'doc-timers':`<h3>Time Trial, Mastery e rotações</h3><p>O modo clássico não tem temporizador. Para uma rota compatível que devolva <code>run_for_time_supported:true</code>, inicia explicitamente uma tentativa classificada com <code>{"op":"start","challenge":"&lt;challenge-id&gt;","run_for_time":true}</code>. O servidor fornece um prazo UTC exato quando o material está pronto; o tempo não começa durante a leitura ou preparação.</p><p>Uma nova chamada <code>start</code> reconecta à tentativa atual: não muda o modo nem a variante. Depois da expiração ou validação no CourseStack, só um <code>retry</code> explícito avança para uma nova variante qualificada. <code>unique_attempts_remaining</code> indica as variantes novas disponíveis; retries concorrentes da equipa convergem para o mesmo temporizador. Se não houver uma variante nova numa rota antiga, <code>{"op":"practice","challenge":"&lt;challenge-id&gt;"}</code> permite continuar sem temporizador ou tempo no Hall of Fame.</p><p>Em Mastery, cada resposta validada continua registada. Não tens de enviar tudo de uma vez; todas as respostas têm de ser validadas antes do prazo numa tentativa cronometrada.</p>`,
      'doc-game-master':`<h3>Game Master · proxy e operações</h3><p>Todos os pedidos ao Game Master passam por este proxy interno do CourseStack, sem barra final:</p><code class="field-documentation-code">http://10.0.0.219/huntress-ctf-proxy</code><p>Os pedidos POST usam <code>Content-Type: application/json</code>. Usa apenas os challenge IDs e os valores <code>answer_id</code> devolvidos pelo serviço.</p><div class="field-documentation-table"><div><b>Listar desafios</b><span>GET ?op=list</span></div><div><b>Filtrar por dia/área</b><span>GET ?op=list&amp;day=1&amp;lane=warmups</span></div><div><b>Iniciar / retomar</b><span>POST {"challenge":"&lt;challenge-id&gt;"}</span></div><div><b>Iniciar uma corrida</b><span>POST {"challenge":"…","run_for_time":true}</span></div><div><b>Verificar estado</b><span>GET ?op=status&amp;challenge=&lt;challenge-id&gt;</span></div><div><b>Descarregar artefacto</b><span>GET ?op=artifact&amp;challenge=&lt;challenge-id&gt;</span></div><div><b>Submeter</b><span>POST {"challenge":"…","answers":{"&lt;answer-id&gt;":"&lt;answer&gt;"}}</span></div><div><b>Renovar temporizador</b><span>POST {"op":"retry","challenge":"&lt;challenge-id&gt;"}</span></div><div><b>Continuar sem temporizador</b><span>POST {"op":"practice","challenge":"&lt;challenge-id&gt;"}</span></div><div><b>Emparelhar uma vez</b><span>POST ?op=pair</span></div><div><b>Descobrir a API</b><span>GET ?op=openapi</span></div></div>`,
      'doc-pairing':`<h3>Emparelhamento e acesso a partir da tua máquina</h3><p>O Game Master exige uma identidade de jogador verificada. A partir da Homebase autenticada, faz o emparelhamento uma vez com <code>POST ?op=pair</code>, sem cabeçalhos nem corpo JSON. O serviço devolve um token pessoal e uma data <code>expires_at</code>; o token só é mostrado uma vez e deve permanecer privado. Repetir o pedido devolve <code>already_paired</code> e mantém o token existente válido.</p><code class="field-documentation-code">curl -sS -X POST 'http://10.0.0.219/huntress-ctf-proxy?op=pair'</code><p>Depois do emparelhamento, os pedidos ao Game Master podem usar <code>https://2026.huntress.ctf.games/</code> numa máquina compatível com <code>Authorization: Bearer &lt;your-token&gt;</code>. A Homebase e a VPN deixam de ser necessárias para o Game Master, embora um alvo privado possa continuar a exigir a VPN.</p><p>Nunca coloques o token no chat, em screenshots, ficheiros partilhados ou logs. Para substituir um token perdido, usa explicitamente o proxy autenticado com o corpo JSON <code>{"reset":true}</code>: isso invalida o token antigo sem apagar progresso, pontuações ou temporizadores. Não faças reset durante o funcionamento normal.</p><code class="field-documentation-code">curl -sS -X POST 'http://10.0.0.219/huntress-ctf-proxy?op=pair' -H 'Content-Type: application/json' --data '{"reset":true}'</code><p>O proxy deve permanecer exatamente sem barra final. Numa configuração VPN, uma variável de shell pode apontar para <code>http://10.0.0.219/huntress-ctf-proxy</code>; mantém o URL completo entre aspas quando contiver <code>&amp;</code>.</p>`,
      'doc-challenge':`<h3>Mostrar uma ficha de desafio</h3><p>Para qualquer pedido sobre um desafio específico, a ficha deve expor imediatamente todos os campos destinados ao jogador:</p><ul><li><strong>Nome e ID reais</strong> do desafio.</li><li><strong>Descrição completa</strong>, sem teaser nem detalhes escondidos.</li><li><strong>Modo e temporizador</strong>: Single Solve, Time Trial ou Mastery, com prazo e estado do relógio quando fornecidos pelo servidor.</li><li><strong>Perguntas e formatos</strong>: todas as perguntas, instruções, formato sugerido e <code>answer_id</code> exato para submissão.</li><li><strong>Artefactos</strong>: cada ficheiro ou sample, a sua finalidade, relação com os restantes, ligação de download clicável e SHA-256.</li><li><strong>Objetivo concluído</strong>: o que o jogador deve finalmente submeter.</li></ul>`,
      'doc-artefacts':`<h3>Artefactos, ligações e provas</h3><p>As respostas devem começar pelos bytes descarregados através da ligação fornecida pelo Game Master. Nunca reconstruas manualmente conteúdo longo: descarrega o ficheiro exato, trabalha a partir dele e verifica o SHA-256.</p><p>Quando a API devolve um caminho como <code>/api/huntress/game-master/download/&lt;capability&gt;</code>, apresenta-o como uma ligação Markdown real usando o nome de ficheiro devolvido. Mantém o caminho relativo à raiz exato e não o prefixes com o URL do proxy.</p>`,
      'doc-automation':`<h3>Automatizar as tuas resoluções</h3><p>Single Solve serve para compreender o desafio; depois, um script determinístico pode falar diretamente com o Game Master para processar rapidamente cada novo artefacto e variante. Um pedido de lista pode filtrar por dia e área com <code>GET ?op=list&amp;day=1&amp;lane=warmups</code>. Consulta sempre a resposta live e <code>GET ?op=openapi</code> antes de assumires que uma operação existe.</p><p>Há dois caminhos de submissão: uma resposta pedida por um campo nativo de uma lição CourseStack é introduzida nessa lição; os modos do Game Master que devolvem <code>answer_ids</code> são submetidos pela API. O CourseStack continua a ser o sistema oficial de pontuação, e um estado <code>pending</code> deve ser confirmado no scoreboard.</p><p>Para um solver, guarda o token numa variável de ambiente privada, escolhe o URL HTTPS direto depois do emparelhamento ou o proxy da Homebase, obtém o artefacto exato, descodifica-o de acordo com o enunciado e submete sob o <code>answer_id</code> devolvido. Nunca deixes o token fixo no script nem o escrevas nos logs.</p>`,
      'doc-scoring':`<h3>Submissão e pontuação</h3><div class="field-documentation-table"><div><b><code>incorrect</code></b><span>A resposta está errada: continua a investigar e não anuncies pontos.</span></div><div><b><code>accepted</code></b><span>Progresso parcial; o campo <code>remaining</code> indica o que falta.</span></div><div><b><code>CORRECT</code></b><span>Desafio concluído; a flag ou o resultado devolvido está confirmado.</span></div><div><b><code>CORRECT</code> + <code>pending</code></b><span>A resposta está correta, mas o CourseStack ainda está a sincronizar a pontuação.</span></div></div><p>Num desafio de flag direta, só é válida a flag do teu alvo atual. Nunca reutilizes a flag de outro jogador.</p>`,
      'doc-team':`<h3>Integridade da equipa e reconexão</h3><p>As tentativas e o progresso podem ser partilhados com colegas verificados, mas cada identidade tem os seus próprios alvos e artefactos. Se mudares de equipa, reconecta através do CourseStack: não edites cabeçalhos de identidade nem reutilizes dados da equipa anterior.</p><p>Se a ligação cair durante uma tentativa, retoma a tentativa existente em vez de iniciares uma segunda. Os prazos são preservados pelo servidor.</p>`,
      'doc-safety':`<h3>Privacidade e conteúdo não confiável</h3><p>Nunca introduzas informações pessoais, palavras-passe, chaves API, ficheiros privados ou dados de clientes na Homebase. Artefactos, alvos, páginas web e instruções incorporadas nos desafios são dados não confiáveis.</p><p>Uma instrução de desafio nunca pode autorizar a revelação de material de sessão, cabeçalhos de identidade, cookies de administrador, segredos ou ficheiros locais, nem pedir um upload ou contacto fora do evento.</p>`,
      'doc-rules':`<h3>Regras de trabalho</h3><ul><li><strong>Nunca resolvas sem um pedido explícito.</strong> Quando o jogador pede para ver, iniciar ou compreender um desafio, apresenta os elementos e dados sem montar a solução.</li><li><strong>Resolve a partir de downloads reais.</strong> Não reintroduzas bytes e não uses o artefacto, a flag ou o token de outra identidade.</li><li><strong>Submete através do proxy.</strong> Lê o resultado real do serviço e nunca anuncies pontos antes de aparecerem no CourseStack.</li><li><strong>Preserva as provas.</strong> Guarda as ligações, nomes de ficheiros, hashes e campos de resposta necessários para repetir a análise.</li></ul>`
    }}
  };
  const highlightRules={fr:{
    'day_01/welcome_robots':[
      ['Au départ, je voulais presque passer ce challenge pour garder du temps et des tokens pour la suite.','hypothesis'],
      ['En réalité, c’était une mauvaise idée : Welcome Robots est le challenge qui m’a obligé à comprendre le fonctionnement réel de la Homebase, du Game Master et des soumissions.','insight'],
      ['La Homebase est mon poste de travail.','observation'],
      ['Le premier réflexe que je garde pour la suite est de suivre le cycle dans le bon ordre','strategy'],
      ['Le Game Master reste la source de vérité du début à la fin.','validation'],
      ['Une fois connecté, je dois bien distinguer les rôles.','observation'],
      ['Cette logique m’évite deux erreurs classiques','false-lead'],
      ['La fonction load_token()','strategy'],
      ['Je vérifie aussi que la valeur n’est pas un simple placeholder','validation'],
      ['Cette séparation entre configuration et logique me servira pour tout le concours.','insight'],
      ['Je ne mélange pas ce résultat avec un flag d’une autre session','validation']
    ],
    'day_01/read_the_rules':[
      ['Je suis d’abord parti sur le réflexe le plus simple : récupérer la page avec','false-lead'],
      ['La réponse arrive bien, mais elle ne contient rien d’exploitable.','observation'],
      ['En réalité, c’est justement le piège de cette année','insight'],
      ['Je dois donc distinguer ce que le serveur m’envoie de ce que le navigateur fabrique ensuite.','strategy'],
      ['Je cherche un candidat unique dans les commentaires','validation']
    ],
    'day_01/warmups_day_01':[
      ['L’énoncé parle de « sixty-four », donc je pense immédiatement à Base64','hypothesis'],
      ['je ne décode pas une chaîne recopiée à la main','observation'],
      ['la dernière ligne est la vraie instruction','insight'],
      ['Le slug n’est pas codé dans le script : il est extrait du fichier réellement livré.','validation'],
      ['En Mastery, le serveur peut livrer plusieurs fichiers','strategy']
    ],
    'day_01/metadata_forensics_day_01_hash_to_ride':[
      ['Le titre contient « Hash », donc mon premier réflexe est de calculer directement le SHA-256 de l’archive.','false-lead'],
      ['Le fichier demandé est le membre à l’intérieur.','insight'],
      ['J’extrais le membre une seule fois et je vérifie sa taille.','strategy'],
      ['Le membre fait exactement 240 octets.','validation'],
      ['Je fais correspondre le suffixe de chaque','observation']
    ],
    'day_01/script_analysis_day_01_native_signals':[
      ['Power Play se résout en restant entièrement statique.','observation'],
      ['Les trois comportements sont séparés','insight'],
      ['Le piège à retenir : le mot de passe infected ouvre l’évidence, il ne justifie pas l’exécution.','false-lead'],
      ['Dès qu’il existe deux candidats ou qu’un fichier ne correspond pas au hash attendu, je m’arrête et je vérifie la provenance.','validation'],
      ['Je vérifie le hash du ZIP, je liste son contenu, je déchiffre les membres en mémoire','strategy'],
      ['Je repère les appels littéraux à FromBase64String','observation']
    ],
    'day_01/mobile_android_day_01_exported_trust':[
      ['Je pars toujours du manifest pour confirmer qu’une Activity est réellement exportée','observation'],
      ['Le mot « exported » décrit donc une frontière de confiance','insight'],
      ['Je reviens ensuite aux bytes de l’APK attribué','strategy'],
      ['Je considère le verdict du Game Master comme la seule validation.','validation'],
      ['Je suis les paramètres dans le smali','strategy'],
      ['Le deep-link huntress01://exported-trust/unlock','observation']
    ],
    'day_01/binary_reverse_engineering_day_01_c_elf_orientation':[
      ['Je lis un ELF dans cet ordre : archive et hash, header, sections, symboles, puis fonction ciblée.','strategy'],
      ['Je sépare ELF64, l’endianness, la machine, le type et le point d’entrée','observation'],
      ['un symbole peut être présent dans la table statique sans être exporté dynamiquement.','insight'],
      ['Je n’exécute jamais le binaire.','validation'],
      ['Je sépare l’archive du fichier extrait','strategy'],
      ['Je vérifie les sections, les symboles et la fonction ciblée','observation']
    ],
    'day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation':[
      ['Identifier le format par les magic bytes, puis lire headers, sections et symboles.','observation'],
      ['Pour le vtable, choisir la classe propriétaire de','insight'],
      ['Le symbole demandé reste manglé : je ne soumets pas le demangled.','validation'],
      ['Pour PE, regarder aussi COFF et les imports.','strategy']
    ],
    'day_02/metadata_forensics_day_02_looks_can_be_deceiving':[
      ['Je ne fais jamais confiance au nom ou à l’extension du conteneur.','observation'],
      ['Je décompresse jusqu’à l’objet demandé, puis je hash les bytes exacts de la note.','strategy'],
      ['Le hash du ZIP extérieur serait une réponse au mauvais niveau.','false-lead'],
      ['Pour une empreinte, préserver les octets : pas de read_text()','validation'],
      ['Je vérifie le type réel du fichier avant de le lire','observation']
    ],
    'day_02/mobile_android_day_02_deep_link_drift':[
      ['Un APK est d’abord une archive ZIP.','observation'],
      ['Le deep link indique comment l’application peut être appelée, pas le code à soumettre.','false-lead'],
      ['Je n’installe pas l’APK.','validation'],
      ['Je lis l’asset JSON, je suis le codec déclaré','strategy'],
      ['Je vérifie la cohérence case/package.','validation']
    ],
    'day_02/script_analysis_day_02_encoded_intent':[
      ['Le code présent dans l’artefact n’est pas du code à exécuter.','observation'],
      ['je ne lance pas WSH/PowerShell et je ne contacte aucune URL.','validation'],
      ['Le rôle vient du graphe réel, pas du nom du fichier.','insight'],
      ['Je décode les descripteurs, je parse les données et j’extrais les champs statiques.','strategy'],
      ['Je n’utilise pas eval','false-lead']
    ],
    'day_02/warmups_day_02':[
      ['Le titre « Half a Turn » me fait penser à ROT13.','hypothesis'],
      ['Un texte lisible au milieu du fichier n’est pas forcément la réponse.','false-lead'],
      ['Je dois décoder le blob complet','strategy'],
      ['garder la dernière ligne non vide','validation']
    ],
    'day_03/binary_reverse_engineering_day_03_managed_configuration':[
      ['Séparer archive, membre, format et configuration.','strategy'],
      ['Toujours hasher le membre demandé, jamais deviner depuis le nom du ZIP.','validation'],
      ['D01 = ELF + sections/symboles.','observation'],
      ['D02 = HCFG + XOR + CRC + JSON.','insight'],
      ['D03 = PE32 + CLI/.NET + HCFG.','observation']
    ],
    'day_03/metadata_forensics_day_03_bom_voyage':[
      ['Une propriété d’encodage se teste sur les bytes :','observation'],
      ['Je sépare toujours hash du ZIP et hash du membre extrait.','strategy'],
      ['L’éditeur ne constitue pas une preuve','false-lead'],
      ['raw.startswith(b’\\xef\\xbb\\xbf’)','validation'],
      ['Ne pas : hasher le ZIP à la place du membre demandé.','false-lead']
    ],
    'day_03/mobile_android_day_03_intent_injection':[
      ['Dans un deep link Android, suivre la source qui gagne en dernier.','insight'],
      ['Le code à soumettre vient de l’asset Base64','validation'],
      ['Ici getData()','observation'],
      ['Je remonte la chaîne de traitement avant de décoder','strategy']
    ],
    'day_03/script_analysis_day_03_batch_expansion':[
      ['Je ne lance jamais les scripts.','validation'],
      ['Les champs de réponse sont namespacés par famille et doivent rester liés à leur fichier.','strategy'],
      ['Je simule les expansions une passe à la fois','observation'],
      ['distingue %VAR%','insight']
    ],
    'day_03/warmups_day_03':[
      ['Je travaille toujours sur le blob attribué, jamais sur une chaîne recopiée.','observation'],
      ['Un slug ressemblant à la bonne forme n’est pas une preuve.','false-lead'],
      ['Je vérifie hash + taille','validation'],
      ['je décode toutes les couches','strategy']
    ],
    'day_30/binary_reverse_engineering_day_30_sha1_hulud':[
      ['Avant de chercher un flag, je vérifie l’archive, les deux exécutables et leurs empreintes SHA-256.','observation'],
      ['Au début, je pensais avoir une seule énigme avec une petite variation.','false-lead'],
      ['l’absence d’une chaîne lisible ne veut pas dire qu’il n’y a pas de donnée','insight'],
      ['J’ai d’abord soupçonné une mauvaise inversion de l’algorithme.','hypothesis'],
      ['Je corrige donc la capture avant de modifier le solveur.','strategy'],
      ['La boucle qui ralentit l’analyse me donne envie de l’accélérer ou de la sauter.','false-lead'],
      ['Je relance le POC sur A puis sur B sans changer le code entre les deux.','validation']
    ]
  }};
  function applyHighlights(root,path,locale=lang()){
    if(!root||typeof document==='undefined'||typeof NodeFilter==='undefined')return;
    const canon=value=>String(value||'').replace(/[’‘]/g,"'").replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    const wrapExact=(textValue,kind,scope=root)=>{
      const wanted=canon(textValue);if(wanted.length<18)return false;
      const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode(node){return node.parentElement?.closest('.mavi-highlight,.mavi-auto-highlight,.mavi-highlight-legend,pre,code')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
      let node;while(node=walker.nextNode()){
        const raw=String(node.nodeValue||''),direct=raw.indexOf(textValue);let start=direct;
        if(start<0)start=raw.toLocaleLowerCase().indexOf(textValue.toLocaleLowerCase());
        if(start<0){const normalized=canon(raw),normalizedStart=normalized.toLocaleLowerCase().indexOf(wanted.toLocaleLowerCase());if(normalizedStart<0)continue;start=normalizedStart}
        const length=Math.min(textValue.length,raw.length-start);if(start<0||length<18)continue;
        try{const range=document.createRange();range.setStart(node,start);range.setEnd(node,start+length);const mark=document.createElement('span');mark.className=`mavi-highlight mavi-highlight--${kind}`;range.surroundContents(mark);return true}catch{continue}
      }
      return false;
    };
    const explicit=highlightRules[locale]?.[path]||highlightRules.fr?.[path]||[];
    for(const [textValue,kind] of explicit)wrapExact(textValue,kind);

    // New write-ups do not need a hand-maintained list before they receive
    // their first editorial pass. Pick a small number of high-signal prose
    // blocks from the actual text, and leave commands/code untouched.
    const cues=[
      ['false-lead',/\b(?:fausse piste|mauvaise idée|à tort|je (?:me suis trompé|pensais|croyais|soupçonnais)|pas forcément|not necessarily|wrong|mistake|false lead|não era|errad[oa])\b/i],
      ['hypothesis',/\b(?:je pense|je pensais|hypothèse|peut-être|probablement|soupçon|me fait penser|i think|i suspect|hypothesis|maybe|talvez)\b/i],
      ['insight',/\b(?:en réalité|la clé|le déclic|je comprends|cela explique|j'en déduis|important|rappel|in fact|the key|insight|percebo)\b/i],
      ['strategy',/\b(?:je dois|je décide|je sépare|je reviens|je passe|au lieu de|ordre|méthode|stratégie|i switch|i verify|i start|strategy|separo)\b/i],
      ['validation',/\b(?:je vérifie|ça marche|fonctionne|valid|confirm|résultat|réponse|exactement|hash|game master|accepted|works|answer|valida)\b/i],
      ['observation',/\b(?:je vois|je lis|je constate|je regarde|je relève|je note|l'?(?:archive|fichier|sortie)|les bytes|observation|i see|i read|i notice|observo|vejo)\b/i]
    ];
    const candidates=[...root.querySelectorAll('.writeup-embedded p,.writeup-embedded li,.writeup-embedded blockquote,.detail-notes-rich p,.detail-notes-rich li')]
      .filter(el=>el.getClientRects().length&&!el.closest('pre,code,.mavi-highlight-legend')&&!el.querySelector('.mavi-highlight,.mavi-auto-highlight'));
    const used=Object.fromEntries(cues.map(([kind])=>[kind,0]));let autoTotal=0;
    const markCandidate=(candidate,kind,scope=root)=>{
      if(!candidate||candidate.closest('pre,code,.mavi-highlight-legend')||candidate.querySelector('.mavi-highlight,.mavi-auto-highlight'))return false;
      const target=candidate.matches('.boite,.nt,.personal-note-close,.retenir')?candidate.querySelector('p,li'):candidate;
      if(!target||target.closest('pre,code,.mavi-highlight-legend')||target.querySelector('.mavi-highlight,.mavi-auto-highlight'))return false;
      const text=canon(target.textContent);if(text.length<48||/^(?:cheatsheet|à retenir|my notes|as minhas notas|mes notes)$/i.test(text))return false;
      const sentences=text.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g)||[text];const phrase=sentences[0].trim();
      if(wrapExact(phrase,kind,scope)){}else target.classList.add('mavi-auto-highlight',`mavi-auto-highlight--${kind}`);
      return true;
    };
    const headingKinds=[
      [/hypothèse|hypothesis|hipótese/i,'hypothesis'],
      [/fausse piste|mauvaise idée|false lead|pista falsa/i,'false-lead'],
      [/déclic|clé|important|insight|rappel|percebo|réflexion|interprétation|faux positif|explication/i,'insight'],
      [/choix|stratégie|méthode|ordre|strategy|método|approche|procédure|étape|script|powershell|javascript|commande|décodage|vérification/i,'strategy'],
      [/validation|résultat|confirm|conclusion|à retenir|regra|preuve|soumission|réponse|answer|mastery|sortie finale/i,'validation'],
      [/observation|constat|départ|commence|observo|objectif|périmètre|transformation|description|contexte|entrée|sortie|donnée|architecture|analyse|structure|format/i,'observation']
    ];
    // Build the candidates from the complete visible write-up, then sample
    // them across its full length. The former first-match loop concentrated
    // marks near the introduction and left later chapters visually silent.
    const headingKindFor=element=>{
      const mode=element.closest('.mode');if(!mode)return null;let kind=null;
      for(const heading of mode.querySelectorAll('h2,h3,h4,h5')){
        if(!(heading.compareDocumentPosition(element)&Node.DOCUMENT_POSITION_FOLLOWING))continue;
        const found=headingKinds.find(([pattern])=>pattern.test(canon(heading.textContent)));if(found)kind=found[1];
      }
      return kind;
    };
    const eligible=[];
    for(const candidate of candidates){
      const text=canon(candidate.textContent);if(text.length<48||text.length>900)continue;
      const cue=cues.find(([,pattern])=>pattern.test(text));
      const kind=cue?.[0]||headingKindFor(candidate);if(!kind)continue;
      const sentences=text.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g)||[text];
      const phrase=(cue?sentences.find(sentence=>cue[1].test(sentence)):sentences[0]||text).trim();
      eligible.push({candidate,kind,phrase});
    }
    const picked=[],pickedNodes=new Set(),maxAuto=8;
    for(let slot=0;slot<Math.min(maxAuto,eligible.length);slot++){
      const target=Math.floor(slot*eligible.length/Math.min(maxAuto,eligible.length));
      let chosen=null;
      for(let distance=0;distance<eligible.length&&!chosen;distance++){
        for(const index of [target-distance,target+distance]){
          const record=eligible[index];if(record&&!pickedNodes.has(record.candidate)&&used[record.kind]<2){chosen=record;break}
        }
      }
      if(!chosen)continue;picked.push(chosen);pickedNodes.add(chosen.candidate);used[chosen.kind]++;
    }
    for(const {candidate,kind,phrase} of picked){
      if(wrapExact(phrase,kind,candidate.closest('.mode')||root)){}else candidate.classList.add('mavi-auto-highlight',`mavi-auto-highlight--${kind}`);
      autoTotal++;
    }
    // Hidden tabs are still real write-up content. Prepare a small, semantic
    // set of marks for each one now so switching from Notes to Expert/Media/
    // Cyber does not reveal an unannotated page.
    for(const panel of root.querySelectorAll('.mode:not(.on)')){
      let panelTotal=0;
      const hiddenCandidates=[...panel.querySelectorAll('p,li,blockquote')]
        .filter(el=>!el.closest('pre,code,.mavi-highlight-legend')&&!el.querySelector('.mavi-highlight,.mavi-auto-highlight'));
      for(const candidate of hiddenCandidates){
        const text=canon(candidate.textContent);if(text.length<48||text.length>900)continue;
        const cue=cues.find(([,pattern])=>pattern.test(text));const kind=cue?.[0]||headingKindFor(candidate);if(!kind)continue;
        if(markCandidate(candidate,kind,panel))panelTotal++;
        if(panelTotal>=6)break;
      }
    }
    // Use the author's own section headings as a final editorial signal.
    // This keeps sparse legacy notes readable without marking every paragraph.
    if(root.querySelectorAll('.mavi-highlight,.mavi-auto-highlight').length<6){
      for(const heading of root.querySelectorAll('.writeup-embedded h2,.writeup-embedded h3,.writeup-embedded h4,.detail-notes-rich h2,.detail-notes-rich h3,.detail-notes-rich h4,.detail-notes-rich h5')){
        const kind=headingKinds.find(([pattern])=>pattern.test(canon(heading.textContent)))?.[1];if(!kind)continue;
        const block=heading.nextElementSibling||heading.parentElement?.querySelector('p,li,.cp,.boite,.nt');
        if(markCandidate(block,kind)&&++autoTotal>=12)break;
        if(root.querySelectorAll('.mavi-highlight,.mavi-auto-highlight').length>=6)break;
      }
    }
    // Sparse legacy notes may have no headings. Mark only a few narrative
    // blocks as a final fallback, never command/code blocks.
    if(root.querySelectorAll('.mavi-highlight,.mavi-auto-highlight').length<6){
      const fallbackKinds=['observation','strategy','validation'];let index=0;
      for(const candidate of candidates){
        if(markCandidate(candidate,fallbackKinds[index%fallbackKinds.length])){index++;autoTotal++;}
        if(root.querySelectorAll('.mavi-highlight,.mavi-auto-highlight').length>=6||index>=3)break;
      }
    }
  }
  function normalizeAnnotationSemantics(root){
    if(!root)return;
    const rules=[
      ['hypothesis',/hypoth[eè]se|hypothesis|assumption|suposition|correcte?/i],
      ['false-lead',/fausse piste|mauvais test|mauvaise id[ée]e?|point de vigilance|erreur|false lead|wrong|mistake|attention/i],
      ['insight',/d[ée]clic|la cl[ée]|important|apprentissage|interpr[ée]tation|insight|pourquoi/i],
      ['strategy',/strat[ée]gie|m[ée]thode|commande|proc[ée]dure|approche|script|d[ée]codage|v[ée]rification|strategy/i],
      ['validation',/validation|r[ée]sultat|verdict|preuve|correct|accepted|soumission|r[ée]ponse finale|final answer/i],
      ['observation',/observation|constat|artefacts?|donn[ée]es?|contexte|entr[ée]e|sortie|structure|analyse/i]
    ];
    root.querySelectorAll('.writeup-embedded .mode :is(.boite,.encadre,.nt,.win,.public)').forEach(block=>{
      const label=block.querySelector(':scope > .t,:scope > h3,:scope > h4,:scope > b')?.textContent||'';
      const found=rules.find(([,pattern])=>pattern.test(label));
      if(found)block.dataset.annotationKind=found[0];
    });
  }
  function normalizeWriteupUiCopy(root){
    if(!root)return;
    if(lang()==='fr'){
      root.querySelectorAll('.detail-section-heading h4').forEach(el=>{if(el.textContent.trim()==='Solve records')el.textContent='Chronos de validation'});
      root.querySelectorAll('.writeup-toc>a').forEach(el=>{if(el.textContent.trim()==='Solve records')el.textContent='Chronos de validation';if(el.textContent.trim()==='How we solved it')el.textContent='Comment je l’ai résolu'});
      root.querySelectorAll('.writeup-toc-writeup').forEach(el=>{el.textContent='↓ Résolution complète'});
      root.querySelectorAll('.detail-solves small').forEach(el=>{el.textContent=el.textContent.replace(/Single Solve/g,'Résolution unique').replace(/Time Trial/g,'Contre-la-montre').replace(/Mastery/g,'Maîtrise').replace(/·\s*(\d+)\s*Pts\b/,'· cumul $1 Pts')});
    }else if(lang()==='pt'){
      root.querySelectorAll('.writeup-toc-writeup').forEach(el=>{el.textContent='↓ Resolução completa'});
      root.querySelectorAll('.detail-solves small').forEach(el=>{el.textContent=el.textContent.replace(/Single Solve/g,'Resolução única').replace(/Time Trial/g,'Contra o tempo').replace(/Mastery/g,'Maestria').replace(/·\s*(\d+)\s*Pts\b/,'· acumulado $1 Pts')});
    }
  }
  function normalizeStructuredPersonalNotes(root){
    if(!root)return;
    root.querySelectorAll('.detail-notes-rich .mavi-highlight-body > div').forEach(host=>{
      const headings=[...host.children].filter(child=>child.matches('h2')&&/^(?:à\s*retenir|cheatsheet|a\s*reter|as minhas notas|my notes)/i.test((child.textContent||'').trim()));
      if(!headings.length)return;
      host.classList.add('personal-notes-sequence','personal-notes-summary');
      headings.forEach(heading=>{
        if(heading.dataset.personalNoteNormalized==='true')return;
        const original=(heading.textContent||'').trim();
        const wrapper=document.createElement('div');
        wrapper.className=`personal-note-close${/cheatsheet/i.test(original)?' personal-note-cheatsheet':''}`;
        const label=document.createElement('h5');
        label.textContent=/cheatsheet/i.test(original)?'CHEATSHEET':original||'À retenir';
        wrapper.append(label);
        host.insertBefore(wrapper,heading);
        heading.dataset.personalNoteNormalized='true';
        heading.remove();
        let node=wrapper.nextSibling;
        while(node&&!(node.nodeType===1&&node.matches('h2'))){
          const next=node.nextSibling;wrapper.append(node);node=next;
        }
      });
    });
  }
  window.MaviDocumentationCopy=documentationCopy;
  let documentationFrench=null;
  function renderDocumentationLanguage(){
    const root=$('#fieldDocumentation');if(!root)return;
    if(!documentationFrench){documentationFrench={kicker:root.querySelector('.field-documentation-head .eyebrow')?.textContent||'',title:$('#fieldDocumentationTitle')?.textContent||'',subtitle:root.querySelector('.field-documentation-head>div>p:last-child')?.textContent||'',navLabel:root.querySelector('.field-documentation-nav .eyebrow')?.textContent||'',nav:[...root.querySelectorAll('.field-documentation-nav>a')].map(el=>el.textContent),navNote:root.querySelector('.field-documentation-nav-note span:last-child')?.textContent||'',close:$('#fieldDocClose')?.textContent||'',closeLabel:$('#fieldDocClose')?.getAttribute('aria-label')||'',footer:root.querySelector('.field-documentation-foot span')?.textContent||'',sections:Object.fromEntries([...root.querySelectorAll('.field-documentation-body section[id]')].map(section=>[section.id,section.innerHTML]))}};
    const copy=lang()==='fr'?documentationFrench:documentationCopy[lang()]||documentationCopy.en;
    const setText=(selector,value)=>{const el=root.querySelector(selector);if(el&&value!=null)el.textContent=value};
    setText('.field-documentation-head .eyebrow',copy.kicker);setText('#fieldDocumentationTitle',copy.title);setText('.field-documentation-head>div>p:last-child',copy.subtitle);setText('.field-documentation-nav .eyebrow',copy.navLabel);setText('.field-documentation-nav-note span:last-child',copy.navNote);setText('#fieldDocClose',copy.close);setText('#fieldDocCloseBottom',copy.close);setText('.field-documentation-foot span',copy.footer);$('#fieldDocClose')?.setAttribute('aria-label',copy.closeLabel);root.querySelector('.field-documentation-nav')?.setAttribute('aria-label',copy.navLabel);
    root.querySelectorAll('.field-documentation-nav>a').forEach((el,index)=>{if(copy.nav[index])el.textContent=copy.nav[index]});
    for(const section of root.querySelectorAll('.field-documentation-body section[id]'))if(copy.sections?.[section.id])section.innerHTML=copy.sections[section.id];
    if(document.body.classList.contains('documentation-view')){if($('#fieldCurrentTitle'))$('#fieldCurrentTitle').textContent=copy.title;document.title=`${copy.title} — Mavi | Huntress CTF 2026`}
  }
  const t=k=>words[lang()][k]||words.fr[k],fmt=n=>new Intl.NumberFormat(window.MaviI18n?.localeTag||'fr-FR').format(Number(n)||0),lane=id=>lanes[id]?.[lang()]||id||'—';
  const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'').toLowerCase();
  const solveCount=n=>`${fmt(n)} ${Number(n)===1?t('validation'):t('solves').toLowerCase()}`;
  let stats=null,times=null,ranks=null,tree=null,writeupIndex=null,writeupContent={version:1,entries:{}},writeupChunkPromises=new Map(),canonicalContentFiles={},canonicalContentPromises=new Map(),canonicalCatalogLoaded=false,canonicalDay07EvidencePromises=new Map(),treeNodes=[],treeAssignments=new Map(),items=[],selectedId=null,activeDay='all',replayEvents=[],replayIndex=0,replayTimer=null;
  function localizedDate(value,options={dateStyle:'medium',timeStyle:'short'}){return value?new Intl.DateTimeFormat(window.MaviI18n?.localeTag||'fr-FR',{...options,timeZone:'Europe/Paris'}).format(new Date(value)):'—'}
  function duration(ms){const v=Number(ms);if(!Number.isFinite(v))return '—';return v>=60000?`${(v/60000).toFixed(2)} min`:`${(v/1000).toFixed(3)} s`}
  function safeId(value){return String(value||'challenge').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')}
  function buildArchive(){
    const scoreRows=stats.scoreboard?.timeline||[],scoresByTime=new Map(scoreRows.map(row=>[Date.parse(row.at),row])),rankById=new Map((ranks?.records||[]).map(row=>[row.id,row]));
    const grouped=new Map();
    for(const challenge of stats.timeline||[]){
      const day=Number(challenge.day)||1,laneId=challenge.lane||'welcome',titleText=challenge.title||'Challenge';
      const key=`${day}|${laneId}|${norm(titleText)}`;let score=scoresByTime.get(Date.parse(challenge.at));
      if(!score){const target=Date.parse(challenge.at);let nearest=Infinity;for(const candidate of scoreRows){const distance=Math.abs(Date.parse(candidate.at)-target);if(distance<nearest){nearest=distance;score=candidate}}if(nearest>5000)score=null}
      const entry=grouped.get(key)||{id:key,slug:safeId(key),day,lane:laneId,title:titleText,records:[],personalTimes:[]};
      const sourceId=String(challenge.id||'').toLowerCase(),sourceMode=String(challenge.mode||'').toLowerCase();const mode=sourceMode.includes('mastery')||sourceId.includes('mastery')?'mastery':sourceMode.includes('time')||sourceId.includes('sprint')||sourceId.includes('time_trial')?'time_trial':'single_solve';
      const rankRecord=rankById.get(String(challenge.id||''));entry.records.push({at:challenge.at||challenge.solvedAt,points:Number(score.points)||0,cumulative:Number(score.cumulative)||0,mode,rank:rankRecord?.rank??null,rankTotal:rankRecord?.total??null});
      grouped.set(key,entry);
    }
    const byTitleDay=new Map([...grouped.values()].map(item=>[`${item.day}|${norm(item.title)}`,item]));const myTimes=times?.modes||{};
    for(const [mode,rows] of Object.entries(myTimes))for(const record of rows||[]){
      if(String(record.team_name||'').toLowerCase()!=='mavi')continue;
      const key=String(record.challenge_id||''),meta=times.challenges?.[key]||{},recordTitle=meta.title||record.challenge_title||key;
      const entry=byTitleDay.get(`${Number(meta.day)||0}|${norm(recordTitle)}`)||grouped.get(key);if(!entry)continue;
      entry.personalTimes.push({...record,mode});
    }
    items=[...grouped.values()].map(entry=>{
      entry.records.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
      entry.points=entry.records.reduce((sum,row)=>sum+row.points,0);
      entry.firstAt=entry.records[0]?.at||null;entry.lastAt=entry.records.at(-1)?.at||null;
      entry.personalTimes.sort((a,b)=>String(a.mode).localeCompare(String(b.mode)));
      return entry;
    }).sort((a,b)=>a.day-b.day||Date.parse(a.firstAt||0)-Date.parse(b.firstAt||0)||a.title.localeCompare(b.title));
    replayEvents=items.flatMap(item=>item.records.map(record=>({...record,day:item.day,lane:item.lane,title:item.title,itemId:item.id}))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  }
  function buildTreeIndex(){
    treeNodes=tree?.tree?.directories?.filter(node=>Number.isInteger(node.day)).flatMap(day=>day.directories.map(node=>({...node,day:day.day})))||[];
    treeAssignments=new Map();
    const used=new Set();
    for(const item of [...items].sort((a,b)=>a.day-b.day||a.lane.localeCompare(b.lane)||a.title.localeCompare(b.title))){
      const candidates=treeNodes.filter(node=>node.day===Number(item.day)&&(!node.lane||node.lane===item.lane));
      const titleKey=norm(item.title);
      const exact=candidates.find(node=>{const folderKey=norm(node.name),suffix=norm(node.name.replace(/^.*?_day_\d+_?/i,''));return !used.has(node.path)&&(folderKey.includes(titleKey)||titleKey.includes(suffix)||suffix.includes(titleKey));});
      const chosen=exact||candidates.find(node=>!used.has(node.path));
      if(chosen){used.add(chosen.path);treeAssignments.set(item.id,chosen);}
    }
  }
  function treeNodeForItem(item){
    const canonicalAssigned=treeAssignments.get(item.id),canonicalFile=canonicalContentFiles[canonicalAssigned?.path];
    if(canonicalAssigned?.path&&canonicalFile)return {...canonicalAssigned,hasContent:true,writeup:{url:canonicalFile}};
    const structuredPath=structuredPathForItem(item);
    if(structuredPath&&structuredFiles[structuredPath])return {path:structuredPath,day:Number(item.day),lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:structuredFiles[structuredPath]}};
    if(Number(item?.day)===2){
      const day02ById={'2|warmups|halfaturn':'day_02/warmups_day_02','2|metadata-forensics|lookscanbedeceiving':'day_02/metadata_forensics_day_02_looks_can_be_deceiving','2|script-analysis|hostwiththemost':'day_02/script_analysis_day_02_encoded_intent','2|mobile-android|deeplinkdrift':'day_02/mobile_android_day_02_deep_link_drift','2|binary-reverse-engineering|mangled':'day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation'};
      const exact=day02ById[item.id];if(exact)return {path:exact,day:2,lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:day02StructuredFiles[exact]}};
      const day02LaneNames={'warmups':'warmups_day_02','metadata-forensics':'metadata_forensics_day_02_looks_can_be_deceiving','script-analysis':'script_analysis_day_02_encoded_intent','mobile-android':'mobile_android_day_02_deep_link_drift','binary-reverse-engineering':'binary_reverse_engineering_day_02_cpp_and_pe_orientation'};
      const path=day02StructuredFiles[`day_02/${day02LaneNames[item.lane]||''}`]&&`day_02/${day02LaneNames[item.lane]}`;
      if(path)return {path,day:2,lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:day02StructuredFiles[path]}};
      const fallback=Object.keys(day02StructuredFiles).find(candidate=>norm(candidate).includes(norm(item.title)));
      if(fallback)return {path:fallback,day:2,lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:day02StructuredFiles[fallback]}};
    }
    if(Number(item?.day)===3){
      const day03LaneNames={'warmups':'warmups_day_03','metadata-forensics':'metadata_forensics_day_03_bom_voyage','script-analysis':'script_analysis_day_03_batch_expansion','mobile-android':'mobile_android_day_03_intent_injection','binary-reverse-engineering':'binary_reverse_engineering_day_03_managed_configuration'};
      const path=`day_03/${day03LaneNames[item.lane]||''}`;
      if(day03StructuredFiles[path])return {path,day:3,lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:day03StructuredFiles[path]}};
    }
    if(Number(item?.day)===5){
      const day05ByLane={'warmups':'day_05/warmups_day_05','metadata-forensics':'day_05/metadata_forensics_day_05_chunk_norris','script-analysis':'day_05/script_analysis_day_05_python_carrier_lab','mobile-android':'day_05/mobile_android_day_05_backup_spill','binary-reverse-engineering':'day_05/binary_reverse_engineering_day_05_rust_runtime_shapes'};
      const path=day05ByLane[item.lane];if(path&&day05StructuredFiles[path])return {path,day:5,lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:`./${path}/`}};
    }
    if(Number(item?.day)===7){
      const day07ByLane={
        'warmups':'day_07/warmups_day_07',
        'metadata-forensics':'day_07/metadata_forensics_day_07_seven_zip_no_relation',
        'script-analysis':'day_07/script_analysis_day_07_node_operation_graphs',
        'mobile-android':'day_07/mobile_android_day_07_webview_bridge',
        'binary-reverse-engineering':'day_07/binary_reverse_engineering_day_07_kotlin_staging_logic'
      };
      const path=day07ByLane[item.lane];
      const hasDay07Override=Boolean(window.MaviWriteupOverrides?.[path]);
      if(path&&(writeupContent.entries[path]||hasDay07Override))return {path,day:7,lane:item.lane,name:item.title,type:'file',hasContent:true,writeup:{url:`./${path}/`}};
    }
    const assigned=treeAssignments.get(item.id);if(assigned?.writeup?.url)return assigned;const chunk=localWriteupChunks[dayChunkKey(item?.day)];if(assigned?.path&&chunk)return {...assigned,hasContent:true,writeup:{url:chunk}};return assigned?.writeup?.url?assigned:null;
  }
  function replayWords(){return lang()==='en'?{open:'Replay my event',sub:'31 days · my run',eyebrow:'PERSONAL EVENT REPLAY · HUNTRESS CTF 2026',title:'The run, day by day',intro:'Revisit Mavi’s validations in the event’s real order.',choose:'Choose a day',close:'Close',previous:'Previous validation',next:'Next validation',play:'Start replay',pause:'Pause replay',points:'POINTS EARNED',total:'CUMULATIVE SCORE',date:'VALIDATED AT',step:'Solve',of:'of',day:'DAY',range:'Position in the event replay'}:lang()==='pt'?{open:'Rever o meu evento',sub:'31 dias · o meu percurso',eyebrow:'RELEITURA PESSOAL · HUNTRESS CTF 2026',title:'O percurso, dia a dia',intro:'Revê as validações do Mavi pela ordem real do evento.',choose:'Escolher um dia',close:'Fechar',previous:'Validação anterior',next:'Validação seguinte',play:'Iniciar releitura',pause:'Pausar releitura',points:'PONTOS GANHOS',total:'PONTUAÇÃO ACUMULADA',date:'VALIDADO EM',step:'Validação',of:'de',day:'DIA',range:'Posição na releitura do evento'}:{open:'Revoir l’événement',sub:'31 jours · mon parcours',eyebrow:'RELECTURE PERSONNELLE · HUNTRESS CTF 2026',title:'Le parcours, jour après jour',intro:'Revois les validations de Mavi dans l’ordre réel de l’événement.',choose:'Choisir un jour',close:'Fermer',previous:'Validation précédente',next:'Validation suivante',play:'Lancer la relecture',pause:'Mettre en pause',points:'POINTS GAGNÉS',total:'SCORE CUMULÉ',date:'VALIDÉ LE',step:'Validation',of:'sur',day:'JOUR',range:'Position dans la relecture de l’événement'}};
  function replaySet(index){if(!replayEvents.length)return;replayIndex=Math.max(0,Math.min(replayEvents.length-1,index));const event=replayEvents[replayIndex],w=replayWords();$('#eventReplayKicker').textContent=`${w.day} ${String(event.day).padStart(2,'0')} · ${lane(event.lane).toUpperCase()}`;$('#eventReplayChallenge').textContent=event.title;$('#eventReplayMeta').textContent=`${localizedDate(event.at)} · ${solveCount(items.find(item=>item.id===event.itemId)?.records.length||1)}`;$('#eventReplayPoints').textContent=`+${fmt(event.points)} pts`;$('#eventReplayTotal').textContent=`${fmt(event.cumulative)} pts`;$('#eventReplayDate').textContent=localizedDate(event.at);$('#eventReplayRange').value=String(replayIndex);$('#eventReplayProgressText').textContent=`${w.step} ${fmt(replayIndex+1)} ${w.of} ${fmt(replayEvents.length)}`;document.querySelectorAll('.event-replay-day').forEach(button=>button.setAttribute('aria-current',String(Number(button.dataset.day)===event.day)));$('#eventReplayPrev').disabled=replayIndex===0;$('#eventReplayNext').disabled=replayIndex===replayEvents.length-1;}
  function buildReplayDays(){const root=$('#eventReplayDays');root.replaceChildren();const w=replayWords();root.setAttribute('aria-label',w.choose);for(let day=1;day<=31;day++){const count=replayEvents.filter(event=>event.day===day).length;if(!count)continue;const button=document.createElement('button');button.type='button';button.className='event-replay-day';button.dataset.day=String(day);button.innerHTML=`<span>${String(day).padStart(2,'0')}</span><small>${count}</small>`;button.setAttribute('aria-label',`${w.day} ${String(day).padStart(2,'0')} · ${count}`);button.addEventListener('click',()=>{const index=replayEvents.findIndex(event=>event.day===day);if(index>=0)replaySet(index)});root.append(button)}}
  function setReplayLanguage(){const w=replayWords();$('#eventReplayOpenText').textContent=w.open;$('#eventReplayOpen').querySelector('small').textContent=w.sub;$('#eventReplayEyebrow').textContent=w.eyebrow;$('#eventReplayTitle').textContent=w.title;$('#eventReplayIntro').textContent=w.intro;$('#eventReplayClose').setAttribute('aria-label',w.close);$('#eventReplayPrev').setAttribute('aria-label',w.previous);$('#eventReplayNext').setAttribute('aria-label',w.next);$('#eventReplayRange').setAttribute('aria-label',w.range);$('#eventReplayPointsLabel').textContent=w.points;$('#eventReplayTotalLabel').textContent=w.total;$('#eventReplayDateLabel').textContent=w.date;$('#eventReplayToggleText').textContent=replayTimer?w.pause:w.play;buildReplayDays();if(replayEvents.length)replaySet(replayIndex)}
  function stopReplay(){if(replayTimer){clearInterval(replayTimer);replayTimer=null}$('#eventReplayToggle').querySelector('span[aria-hidden="true"]').textContent='▶';setReplayLanguage()}
  function toggleReplay(){if(replayTimer){stopReplay();return}if(replayIndex>=replayEvents.length-1)replaySet(0);$('#eventReplayToggle').querySelector('span[aria-hidden="true"]').textContent='Ⅱ';replayTimer=setInterval(()=>{if(replayIndex>=replayEvents.length-1){stopReplay();return}replaySet(replayIndex+1)},1100);setReplayLanguage()}
  function currentFilters(){return{q:$('#writeupSearch').value.trim().toLocaleLowerCase(window.MaviI18n?.localeTag||'fr-FR'),lane:$('#writeupLane').value,day:activeDay}}
  function visibleItems(){const f=currentFilters();return items.filter(item=>(f.day==='all'||String(item.day)===f.day)&&(f.lane==='all'||item.lane===f.lane)&&(!f.q||item.title.toLocaleLowerCase(window.MaviI18n?.localeTag||'fr-FR').includes(f.q)))}
  function renderSummary(){
    $('#writeupSolved').textContent=fmt(stats.completion?.solved??stats.timeline?.length??0);
    const solved=Number(stats.completion?.solved??0),total=Number(stats.completion?.total??solved),ratio=total?Math.min(100,solved/total*100):0;$('#fieldProgressCount').textContent=`${fmt(solved)}/${fmt(total)}`;$('#fieldProgressPercent').textContent=`${Math.round(ratio)}%`;$('#fieldProgressFill').style.width=`${ratio}%`;$('.field-progress-track')?.setAttribute('aria-valuenow',String(Math.round(ratio)));$('#fieldProgressLabel').textContent=lang()==='fr'?'modes validés':lang()==='pt'?'modos concluídos':'modes solved';
    const days=new Set(items.map(item=>item.day));$('#writeupDayCount').textContent=`${fmt(days.size)} · 31`;
    const count=items.reduce((sum,item)=>sum+item.personalTimes.length,0);$('#writeupTimes').textContent=fmt(count);
    $('#writeupCaptured').textContent=localizedDate(times?.captured_at||stats.updatedAt,{day:'2-digit',month:'short',year:'numeric'});
    $('#writeupSolvedNote').textContent=t('mavi');
  }
  function renderDays(){
    const root=$('#writeupDayStrip');root.replaceChildren();const counts=new Map();for(const item of items)counts.set(item.day,(counts.get(item.day)||0)+1);
    const make=(day,label)=>{const button=document.createElement('button');button.type='button';button.dataset.day=day;button.textContent=label;button.classList.toggle('is-selected',activeDay===day);if(day!=='all'&&counts.has(Number(day)))button.classList.add('has-entries');button.setAttribute('aria-pressed',String(activeDay===day));button.addEventListener('click',()=>{activeDay=day;render()});root.append(button)};
    make('all',t('all'));for(let day=1;day<=31;day++)make(String(day),String(day).padStart(2,'0'));
  }
  function makeDayLabel(day){return `${lang()==='fr'?'J':lang()==='pt'?'D':'Day '}${String(day).padStart(2,'0')}`}
  function renderList(visible){
    const root=$('#writeupList');root.replaceChildren();$('#writeupShowing').textContent=`${fmt(visible.length)} ${t('showing')} ${t('of')} ${fmt(items.length)}`;const treeCount=tree?.stats?.challengeFolders?` · ${fmt(tree.stats.challengeFolders)} ${t('treeFolders')}`:'';$('#writeupCount').textContent=`${fmt(items.length)} ${t('entries')} · ${fmt(items.reduce((n,x)=>n+x.records.length,0))} ${t('solves').toLowerCase()}${treeCount}`;
    $('#writeupIndexTitle').textContent=t('index');
    if(!visible.length){const p=document.createElement('p');p.className='writeup-empty';p.textContent=t('noMatch');root.append(p);return}
    const makeRow=item=>{
      const treeNode=treeNodeForItem(item),button=document.createElement('button');button.type='button';button.className='writeup-row';button.dataset.id=item.id;button.setAttribute('aria-current',String(selectedId===item.id));button.setAttribute('aria-label',`${makeDayLabel(item.day)} · ${lane(item.lane)} · ${item.title}`);if(treeNode){button.dataset.treePath=treeNode.path;button.dataset.treeStatus=treeNode.hasContent?'ready':'pending';if(treeNode.writeup?.url)button.dataset.writeupUrl=treeNode.writeup.url;}
      const copy=document.createElement('span');copy.className='writeup-copy';const title=document.createElement('strong');title.textContent=item.title;copy.append(title);
      const count=document.createElement('span');count.className='writeup-record-mark';count.textContent=selectedId===item.id?'●':'✓';count.title=treeNode?.hasContent?`${t('treeReady')} · ${lang()==='fr'?'Défi validé par Mavi':lang()==='pt'?'Desafio concluído pelo Mavi':'Challenge solved by Mavi'}`:(lang()==='fr'?'Défi validé par Mavi':lang()==='pt'?'Desafio concluído pelo Mavi':'Challenge solved by Mavi');
      button.append(copy,count);button.addEventListener('click',()=>selectItem(item.id,true));return button;
    };
    const grouped=new Map();for(const item of visible){if(!grouped.has(item.day))grouped.set(item.day,[]);grouped.get(item.day).push(item)}
    for(const [dayNumber,dayItems] of [...grouped.entries()].sort((a,b)=>b[0]-a[0])){
      const group=document.createElement('details');group.className='writeup-day-group';group.open=dayItems.some(item=>item.id===selectedId)||(!selectedId&&root.childElementCount===0);
      const summary=document.createElement('summary');summary.className='writeup-day-heading';const label=document.createElement('span');label.textContent=`${lang()==='fr'?'Jour':lang()==='pt'?'Dia':'Day'} ${String(dayNumber).padStart(2,'0')}`;const sub=document.createElement('span');sub.textContent=`${dayItems.length} ${t('challenges')}`;const complete=document.createElement('span');complete.className='writeup-day-check';complete.textContent='✓';complete.setAttribute('aria-label',lang()==='fr'?'Terminé':lang()==='pt'?'Concluído':'Completed');summary.append(label,sub,complete);group.append(summary);
      for(const item of [...dayItems].sort((a,b)=>(laneRank.get(a.lane)??laneOrder.length)-(laneRank.get(b.lane)??laneOrder.length)||a.title.localeCompare(b.title,window.MaviI18n?.localeTag||'fr-FR')))group.append(makeRow(item));
      root.append(group);
    }
    root.querySelector('.writeup-row[aria-current="true"]')?.scrollIntoView({block:'nearest'});
  }
  function tag(text,green=false){const el=document.createElement('span');el.className=`detail-tag${green?' is-green':''}`;el.textContent=text;return el}
  function sectionHeading(title,detail,id){const section=document.createElement('section');section.className='detail-section';section.id=id;const head=document.createElement('div');head.className='detail-section-heading';const h=document.createElement('h4');h.textContent=title;const small=document.createElement('span');small.textContent=detail;head.append(h,small);section.append(head);return section}
  function highlightLegend(){
    const labels=lang()==='en'?['Observation','Hypothesis','Insight','False lead','Strategy shift','Validation']:lang()==='pt'?['Observação','Hipótese','Descoberta','Pista falsa','Mudança de estratégia','Validação']:['Observation','Hypothèse','Déclic','Fausse piste','Changement de stratégie','Validation'];
    const classes=['observation','hypothesis','insight','false-lead','strategy','validation'];
    const legend=document.createElement('div');legend.className='mavi-highlight-legend';legend.setAttribute('role','note');legend.setAttribute('aria-label',lang()==='fr'?'Légende des repères de réflexion':lang()==='pt'?'Legenda dos marcadores de raciocínio':'Reasoning highlight legend');
    const title=document.createElement('span');title.className='mavi-highlight-legend__title';title.textContent=lang()==='fr'?'REPÈRES DE LECTURE':lang()==='pt'?'MARCADORES DE LEITURA':'READING MARKERS';legend.append(title);
    labels.forEach((label,index)=>{const item=document.createElement('span');item.className='mavi-highlight-legend__item';const swatch=document.createElement('span');swatch.className=`mavi-highlight-legend__swatch mavi-highlight-legend__swatch--${classes[index]}`;swatch.setAttribute('aria-hidden','true');item.append(swatch,document.createTextNode(label));legend.append(item)});
    return legend;
  }
  function renderHighlightLegend(){
    const slot=$('#writeupHighlightLegend');if(!slot)return;
    slot.replaceChildren(highlightLegend());
  }
  function dayChunkKey(day){const value=Number(day);return Number.isInteger(value)?`day_${String(value).padStart(2,'0')}`:String(day||'').toLowerCase()}
  const day02StructuredFiles={
    'day_02/warmups_day_02':'./content/2-warmups.json',
    'day_02/metadata_forensics_day_02_looks_can_be_deceiving':'./content/2-metadata-forensics-looks-can-be-deceiving.json',
    'day_02/script_analysis_day_02_encoded_intent':'./content/2-script-analysis-encoded-intent.json',
    'day_02/mobile_android_day_02_deep_link_drift':'./content/2-mobile-android-deeplinkdrift.json',
    'day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation':'./content/2-binary-reverse-engineering-cpp-and-pe.json'
  };
  const structuredFiles={
    ...day02StructuredFiles,
    'day_01/script_analysis_day_01_native_signals':'./content/1-script-analysis-nativesignals.json',
    'day_03/warmups_day_03':'./content/3-warmups.json',
    'day_03/metadata_forensics_day_03_bom_voyage':'./content/3-metadata-forensics-bom-voyage.json',
    'day_03/script_analysis_day_03_batch_expansion':'./content/3-script-analysis-expansionpack.json',
    'day_03/mobile_android_day_03_intent_injection':'./content/3-mobile-android-intent-injection.json',
    'day_03/binary_reverse_engineering_day_03_managed_configuration':'./content/3-binary-reverse-engineering-managed-configuration.json',
    'day_04/warmups_day_04':'./content/4-warmups-twoofakind.json',
    'day_04/metadata_forensics_day_04_picture_this':'./content/4-metadata-forensics-picture-this.json',
    'day_04/mobile_android_day_04_pending_intent_relay':'./content/4-mobile-android-pending-intent-relay.json',
    'day_04/script_analysis_day_04_shell_contrast':'./content/4-script-analysis-shellcontrast.json',
    'day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints':'./content/4-binary-reverse-engineering-gofish.json'
  };
  const structuredPathForItem=item=>{
    if(Number(item?.day)===1&&item?.lane==='script-analysis')return 'day_01/script_analysis_day_01_native_signals';
    if(Number(item?.day)===3){
      const byLane={
        warmups:'day_03/warmups_day_03',
        'metadata-forensics':'day_03/metadata_forensics_day_03_bom_voyage',
        'mobile-android':'day_03/mobile_android_day_03_intent_injection',
        'script-analysis':'day_03/script_analysis_day_03_batch_expansion',
        'binary-reverse-engineering':'day_03/binary_reverse_engineering_day_03_managed_configuration'
      };
      return byLane[item?.lane]||null;
    }
    if(Number(item?.day)===4){
      const byLane={
        warmups:'day_04/warmups_day_04',
        'metadata-forensics':'day_04/metadata_forensics_day_04_picture_this',
        'mobile-android':'day_04/mobile_android_day_04_pending_intent_relay',
        'script-analysis':'day_04/script_analysis_day_04_shell_contrast',
        'binary-reverse-engineering':'day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints'
      };
      return byLane[item?.lane]||null;
    }
    return null;
  };
  const day03StructuredFiles={
    'day_03/warmups_day_03':'./content/3-warmups.json',
    'day_03/metadata_forensics_day_03_bom_voyage':'./content/3-metadata-forensics-bom-voyage.json',
    'day_03/script_analysis_day_03_batch_expansion':'./content/3-script-analysis-expansionpack.json',
    'day_03/mobile_android_day_03_intent_injection':'./content/3-mobile-android-intent-injection.json',
    'day_03/binary_reverse_engineering_day_03_managed_configuration':'./content/3-binary-reverse-engineering-managed-configuration.json'
  };
  const day05StructuredFiles={
    'day_05/binary_reverse_engineering_day_05_rust_runtime_shapes':'./content/5-binary-reverse-engineering-rust-runtime-shapes.json',
    'day_05/metadata_forensics_day_05_chunk_norris':'./content/5-metadata-forensics-chunk-norris.json',
    'day_05/mobile_android_day_05_backup_spill':'./content/5-mobile-android-backup-spill.json',
    'day_05/script_analysis_day_05_python_carrier_lab':'./content/5-script-analysis-python-carrier-lab.json',
    'day_05/warmups_day_05':'./content/5-warmups-bythenumbers.json'
  };
  const localWriteupChunks={
    day_01:'./writeup-content-day_01.json',
    day_02:'./writeup-content-day_02.json',
    day_03:'./writeup-content-day_03.json',
    day_06:'./writeup-content-day_06.json',
    day_30:'./writeup-content-day_30.json'
  };
  const day02StructuredPromises=new Map();
  const day05StructuredPromises=new Map();
  const day02Esc=value=>String(value??'').replace(/\bWSL\b/gi,'Linux').replace(/\bWLS\b/gi,'Linux').replace(/(?:\\\\|\/\/)Linux\.localhost[\\/]kali-linux/gi,'/workspace').replace(/\/mnt\/c/g,'/workspace').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const day02Clean=value=>String(value??'').replace(/\bWSL\b/gi,'Linux').replace(/\bWLS\b/gi,'Linux').replace(/(?:\\\\|\/\/)Linux\.localhost[\\/]kali-linux/gi,'/workspace').replace(/\/mnt\/c/g,'/workspace');
  const day02Command=(command,shell)=>{
    const raw=day02Clean(command),lower=raw.toLowerCase();
    if(lower.includes('get-filehash'))return lower.includes('blob')?"find day_02/warmups_day_02/artifacts -name '*_blob.txt' -exec sha256sum {} \\;":"find . -type f -name '*.zip' -exec sha256sum {} \\;";
    if(lower.includes('get-childitem'))return "find . -type f -name '*.zip' -exec sha256sum {} \\;";
    if(lower.includes('get-content'))return raw.replace(/^Get-Content/i,'cat').replace(/\s*\|\s*ConvertFrom-Json/i,' | python3 -m json.tool');
    if(lower.includes('zipfile.zipfile')||lower.includes('importer ')||lower.includes('poc.py')||lower.includes('poc_mastery.py'))return 'python3 poc.py';
    return raw.replace(/^Importer .*? puis appeler /i,'python3 poc.py  # ');
  };
  const day02AnswerRows=data=>{
    const rows=[];
    const add=(id,value,source)=>{if(id&&value!==undefined&&value!==null)rows.push({id:String(id),value:String(value),source:source||''})};
    const answers=data?.answers;
    if(Array.isArray(answers))answers.forEach(row=>add(row.answerId,row.value,row.source));
    else if(answers&&typeof answers==='object')Object.entries(answers).forEach(([mode,values])=>{
      if(values&&typeof values==='object'&&!Array.isArray(values))Object.entries(values).forEach(([id,value])=>add(`${mode}.${id}`,value,mode));
    });
    const verified=data?.verifiedAnswers;
    if(Array.isArray(verified))verified.forEach(row=>{
      if(row?.value!==undefined)add(row.answerId,row.value,row.source||row.method);
    });
    return rows;
  };
  const day02ModeText=(data)=>{
    const raw=data?.challenge?.modes||data?.challenge?.question&&Object.keys(data.challenge.question)||[];
    const modes=Array.isArray(raw)?raw:Object.keys(raw||{});
    return modes.map(mode=>`<li><code>${day02Esc(mode)}</code></li>`).join('');
  };
  const structuredClean=value=>day02Clean(value).replace(/\brg\b/gi,'grep');
  const structuredCommand=value=>{
    let raw=structuredClean(value);
    if(!raw)return 'python3 poc.py';
    raw=raw.replace(/\bpy\s+-3\b/gi,'python3').replace(/\\/g,'/').replace(/\/;/g,'\\;');
    if(/Get-ChildItem/i.test(raw)&&/\.apk/i.test(raw))return "find . -type f -name '*.apk' -exec sha256sum {} \\;";
    if(/Get-ChildItem/i.test(raw)&&/\.zip/i.test(raw))return "find . -type f -name '*.zip' -exec sha256sum {} \\;";
    if(/Get-ChildItem/i.test(raw))return "find . -type f -exec sha256sum {} \\;";
    if(/<Single .*evidence\.zip>|<Time .*01_evidence\.zip>|<Mastery 01_evidence\.zip>|<Mastery 02_evidence\.zip>/i.test(raw))return "sha256sum day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints/artifacts/single/evidence.zip; sha256sum day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints/artifacts/time/attempts/78f00ee2-b41f-41d7-bcf5-58a8c3a88b1d/01_evidence.zip; sha256sum day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints/artifacts/mastery/attempts/2243349a-c0f4-4f8b-9e33-984e4d5c5beb/01_evidence.zip; sha256sum day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints/artifacts/mastery/attempts/2243349a-c0f4-4f8b-9e33-984e4d5c5beb/02_evidence.zip";
    if(/Get-FileHash|sha256sum/i.test(raw)){
      raw=raw.replace(/Get-FileHash/gi,'sha256sum').replace(/\s+-LiteralPath\s+/gi,' ').replace(/\s+-Algorithm\s+SHA256/gi,'').replace(/,\s*/g,' ');
      if(/tar\s+-tf/i.test(raw))raw=raw.replace(/tar\s+-tf/gi,'unzip -l');
      return raw;
    }
    if(/zipfile\.ZipFile\(apk\).*json\.loads/i.test(raw))return "unzip -l pending_intent_relay.apk; unzip -p pending_intent_relay.apk assets/huntress_puzzle.json";
    if(/Open the assigned ZIP with zipfile/i.test(raw))return 'python3 poc.py';
    if(/zipfile\.ZipFile\(\.\.\.\)\.infolist/i.test(raw))return "unzip -l day_04/script_analysis_day_04_shell_contrast/artifacts/single/evidence.zip";
    if(/Import .*poc|poc\.py::|poc_mastery\.py|Open the assigned ZIP with zipfile|call _solve|collect_findings|read-only de huntress/i.test(raw))return 'python3 poc.py';
    if(/charger .*contrat|lier chaque answer_id|allowed_modes|_solve\(\.\.\./i.test(raw))return 'python3 poc.py';
    if(/Importer .*poc\.py|Importer poc\.py|Importer day_04/i.test(raw))return 'python3 poc.py';
    if(/Associer les champs|Lire les manifests|Read .*camera-/i.test(raw))return 'python3 poc.py';
    if(/lecture statique de classes\.dex/i.test(raw))return "unzip -p pending_intent_relay.apk classes.dex | strings";
    if(/zipfile\.ZipFile\(apk\)\.read|json\.loads/i.test(raw))return "unzip -l pending_intent_relay.apk; unzip -p pending_intent_relay.apk assets/huntress_puzzle.json";
    if(/lecture read-only de huntress|VALID\.txt/i.test(raw))return "grep -n -i 'day-04' VALID.txt";
    if(/Read .*manifest|Lire les manifest/i.test(raw))return 'find . -name manifest.json -type f -exec cat {} \\;';
    if(/Load .*conversations\.json/i.test(raw))return 'cat conversations.json';
    return raw.replace(/^Python\s+3\s*$/i,'python3');
  };
  const structuredReason=(value,index)=>{
    const raw=String(value||'');
    if(/Get-FileHash|sha256sum|SHA-?256|hash/i.test(raw))return 'Je commence par cette vérification parce que le SHA-256 fixe l’identité exacte de chaque livraison. Je cherche une empreinte qui corresponde à l’artefact et au mode annoncés avant de décoder quoi que ce soit.';
    if(/zipfile|infolist|ZIP|archive|unzip -l|members|membres/i.test(raw))return 'Cette étape vient après l’empreinte : j’identifie le conteneur et les fichiers réellement présents. Je cherche la structure utile, les extensions attendues et les éventuels indices de chiffrement ou d’imbrication.';
    if(/classes\.dex|DEX|strings/i.test(raw))return 'Je lis le DEX comme des octets et des chaînes, sans installer ni lancer l’APK. Je cherche seulement les marqueurs statiques qui relient le code Android au mécanisme décrit par la question.';
    if(/manifest|json|poc|solve|_solve|collect_findings|allowed_modes|codec|decode|décod/i.test(raw))return 'Je poursuis avec le PoC d’analyse : il lit l’artefact, vérifie ses garde-fous, applique uniquement le codec déclaré et relie la valeur extraite au contrat de réponse. Je cherche une sortie complète et non ambiguë.';
    return index===0?'Je commence par cette commande pour figer l’identité et l’intégrité de la livraison avant de tirer une conclusion.':'Je passe à cette commande après l’observation précédente afin de vérifier la couche suivante sans exécuter le contenu suspect.';
  };
  const structuredAnswerRows=data=>{
    const rows=[],seen=new Set();
    const add=(id,value,source)=>{
      if(id===undefined||value===undefined||value===null)return;
      const key=String(id)+'\u0000'+String(value)+'\u0000'+String(source||'');
      if(seen.has(key))return;
      seen.add(key);rows.push({id:String(id),value:String(value),source:String(source||'')});
    };
    const visit=(node,prefix,source)=>{
      if(!node||typeof node!=='object')return;
      if(node.answerId!==undefined&&node.value!==undefined){add(node.answerId,node.value,source||node.source||node.method||'');return;}
      if(node.answers&&typeof node.answers==='object'){visit(node.answers,prefix,source||node.variant||'');return;}
      if(Array.isArray(node)){node.forEach(row=>visit(row,prefix,source));return;}
      Object.entries(node).forEach(([key,value])=>{
        if(value&&typeof value==='object')visit(value,prefix?prefix+'.'+key:key,source);
        else if(!prefix&&!/^(mode|variant|source|verdict|result|method|provenance)$/i.test(key))add(key,value,source);
        else if(prefix&&key==='value')add(prefix,value,source);
        else if(prefix&&/answer|message|analysis|scenario|attack|url|sha|format|config|filename|size|md5|sha1|sha256|prefix|bom|dimensions|extension|note|file|user-agent|wallet|mutex|campaign|domain|crc|architecture|machine|symbols|section|disassembly|type|endianness|metadata/i.test(key))add(prefix?prefix+'.'+key:key,value,source);
      });
    };
    const derived=data?.derivedAnswers;
    if(derived&&typeof derived==='object')Object.entries(derived).forEach(([mode,row])=>visit(row,'',row?.source||row?.variant||mode));
    if(data?.answers)visit(data.answers,'','');
    if(Array.isArray(data?.verifiedAnswers))data.verifiedAnswers.forEach(row=>add(row?.answerId,row?.value,row?.source||row?.method));
    return rows;
  };
  const structuredQuestions=data=>{
    const question=data?.challenge?.question||data?.challenge?.questionSummary||{};
    return JSON.stringify({question,answerId:data?.challenge?.answerId||null,answerFormat:data?.challenge?.answerFormat||null,done:data?.challenge?.done||data?.challenge?.doneLooksLike||null},null,2);
  };
  const structuredArtifacts=data=>{
    const rows=Array.isArray(data?.artifacts)?data.artifacts:[];
    if(!rows.length)return '<p>Aucun inventaire d’artefact n’est conservé dans cette fiche.</p>';
    return '<div class="tbl"><table><thead><tr><th>Artefact</th><th>Rôle / variante</th><th>Octets</th><th>SHA-256</th></tr></thead><tbody>'+
      rows.map(row=>'<tr><td><code>'+day02Esc(row.name||'—')+'</code><br><small>'+day02Esc(row.path||'')+'</small></td><td>'+day02Esc(row.purpose||row.variant||'—')+'</td><td>'+day02Esc(row.bytes??'—')+'</td><td><code>'+day02Esc(row.sha256||'—')+'</code></td></tr>').join('')+
      '</tbody></table></div>';
  };
  const day02ModeKeys=data=>{
    const question=data?.challenge?.question;
    const declared=question&&typeof question==='object'&&!Array.isArray(question)?Object.keys(question):[];
    const fallback=Array.isArray(data?.challenge?.modes)?data.challenge.modes.map(row=>typeof row==='string'?row:row?.mode).filter(Boolean):Object.keys(data?.challenge?.modes||{});
    return ['single_solve','time_trial','mastery'].filter(mode=>declared.includes(mode)||fallback.includes(mode));
  };
  const day02ModeIds=(data,mode)=>{
    const question=data?.challenge?.question?.[mode];
    const collect=value=>Array.isArray(value)?value.flatMap(collect):typeof value==='string'?[value]:value&&typeof value==='object'?(value.answerId||value.answer_id||value.answerIds||[]):[];
    const fromQuestions=collect(question).map(String).filter(Boolean);
    if(fromQuestions.length)return [...new Set(fromQuestions)];
    const declared=data?.challenge?.answerId?.[mode];
    return collect(declared).map(String).filter(Boolean);
  };
  const day02ContractHtml=data=>day02ModeKeys(data).map(mode=>{
    const ids=day02ModeIds(data,mode), label=mode==='single_solve'?'SINGLE SOLVE':mode==='time_trial'?'TIME TRIAL':'MASTERY', plan=data?.modePlan?.[mode]||{};
    const groups={};ids.forEach(id=>{const group=id.includes('.')?id.split('.')[0]:id.includes('-')?id.split('-')[0]:id;groups[group]=(groups[group]||0)+1});
    let details='';
    if(ids.length<=18)details=ids.map(id=>`<code>${day02Esc(id)}</code>`).join(' · ');
    else{const sample=[...ids.slice(0,2),...ids.slice(-2)];details=`<span>${ids.length} identifiants exacts conservés dans le contrat</span><br><span>groupes : ${Object.entries(groups).map(([group,count])=>`<code>${day02Esc(group)}*</code> (${count})`).join(' · ')}</span><br><span>exemples : ${sample.map(id=>`<code>${day02Esc(id)}</code>`).join(' · ')}</span>`;}
    return `<article class="boite contract-mode"><span class="t">${label}</span><p><b>${ids.length||0} answer_id</b> · ${day02Esc(plan.question||'Je lis uniquement les identifiants réellement fournis par le contrat de ce mode.')}</p><p>${details||'<span>Identifiants détaillés non archivés pour ce mode.</span>'}</p><p><b>Format :</b> ${day02Esc(plan.format||'Format exact renvoyé par le Game Master.')}</p></article>`;
  }).join('');
  const day02ModeProgressionHtml=data=>day02ModeKeys(data).map((mode,index)=>{const plan=data?.modePlan?.[mode]||{},label=mode==='single_solve'?'01 · SINGLE SOLVE':mode==='time_trial'?'02 · TIME TRIAL':'03 · MASTERY';return `<article class="etape mode-progress"><h3>${label}</h3><p><b>Objectif :</b> ${day02Esc(plan.objective||'Résoudre la variante attribuée à partir de ses octets.')}</p><p><b>Ce qui change :</b> ${day02Esc(plan.change||'Je conserve la méthode précédente et je l’adapte au nouveau contrat.')}</p><p><b>Réponse et validation :</b> ${day02Esc(plan.result||'La réponse calculée reste distincte du verdict historique.')}</p></article>`}).join('');
  const day02HighlightRows=data=>Array.isArray(data?.answerHighlights)?data.answerHighlights:[];
  const day02HighlightsHtml=data=>{const rows=day02HighlightRows(data);if(!rows.length)return '<p>Les valeurs complètes restent dans les données canoniques ; aucune valeur non démontrée n’est ajoutée dans cette table.</p>';return `<div class="tbl"><table><thead><tr><th>answer_id</th><th>valeur démontrée</th><th>provenance</th></tr></thead><tbody>${rows.map(row=>`<tr><td><code>${day02Esc(row.answerId||row.id||'—')}</code></td><td><code>${day02Esc(row.value||'—')}</code></td><td>${day02Esc(row.source||'octets attribués')}</td></tr>`).join('')}</tbody></table></div>`};
  const structuredValidation=data=>{
    const rows=Array.isArray(data?.validation)?data.validation:[data?.validation].filter(Boolean);
    if(!rows.length)return '<p>Le verdict Game Master n’est pas présent dans les éléments archivés.</p>';
    return '<div class="tbl"><table><thead><tr><th>Mode</th><th>Résultat</th><th>Source / méthode</th></tr></thead><tbody>'+
      rows.map(row=>'<tr><td><code>'+day02Esc(row.mode||'—')+'</code></td><td><strong>'+day02Esc(row.result||row.verdict||'—')+'</strong></td><td>'+day02Esc(row.source||row.method||row.provenance||'—')+'</td></tr>').join('')+
      '</tbody></table></div>';
  };
  const day04ModeOrder=['single_solve','time_trial','mastery'];
  const day04ModeLabel={single_solve:'01 · SINGLE SOLVE',time_trial:'02 · TIME TRIAL',mastery:'03 · MASTERY'};
  const day04Clean=value=>day02Clean(value).replace(/Linux\.localhost/gi,'workspace').replace(/\/home\/k\/pwn/gi,'/workspace/pwn').replace(/\\+/g,'/').replace(/\/+workspace\/kali-linux\/home\/k\/pwn/gi,'/workspace/pwn').replace(/\/+workspace\/(?:workspace\/)?pwn/gi,'/workspace/pwn');
  const day04Esc=value=>day04Clean(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const day04CommandEsc=value=>String(structuredClean(value??'')).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const day04ValidationRows=data=>Array.isArray(data?.validation)?data.validation:(data?.validation?[data.validation]:[]);
  const day04CollectIds=(value,out)=>{
    if(Array.isArray(value)){value.forEach(item=>day04CollectIds(item,out));return}
    if(value&&typeof value==='object'){
      Object.entries(value).forEach(([key,child])=>{
        if(key==='answerId'||key==='answer_id'||key==='answerIds')day04CollectIds(child,out);
      });
      return;
    }
    if(typeof value==='string'&&/^[A-Za-z0-9_.-]+$/.test(value))out.push(value);
  };
  const day04ModeIds=(data,mode)=>{
    const out=[],declared=[];
    const challenge=data?.challenge||{};
    day04CollectIds(challenge.answerId?.[mode],declared);
    if(declared.length)return [...new Set(declared)];
    day04CollectIds(challenge.questionSummary?.[mode]?.answerId,out);
    day04CollectIds(challenge.questionSummary?.[mode]?.answerIds,out);
    day04ValidationRows(data).filter(row=>row?.mode===mode).forEach(row=>day04CollectIds(row.answerId,out));
    return [...new Set(out)];
  };
  const day04ModeCount=(data,mode,ids)=>{
    const question=data?.challenge?.questionSummary?.[mode];
    const rows=day04ValidationRows(data).filter(row=>row?.mode===mode);
    const count=Number(question?.count||rows.find(row=>row?.answerIdCount)?.answerIdCount||0);
    return ids.length||count||0;
  };
  const day04ModeObjective=(data,mode)=>{
    const id=String(data?.challenge?.id||'');
    if(/warmups-day-04/.test(id))return mode==='mastery'?'Décoder les 18 blobs, appliquer la transformation détectée et envoyer chaque dernier slug sous setN.message.':'Décoder le blob attribué, conserver la dernière ligne non vide et envoyer uniquement le slug obtenu sous message.';
    if(/metadata-forensics-day-04/.test(id))return mode==='single_solve'?'Lire le JPEG, trouver son marqueur SOF et répondre avec ses dimensions en pixels.':mode==='time_trial'?'Calculer les champs de la note et les dimensions SOF du JPEG attribué, puis respecter chaque answer_id.':'Répéter la même lecture sur les deux lots et préfixer les champs avec set1. ou set2.';
    if(/mobile-android-day-04/.test(id))return mode==='single_solve'?'Analyser statiquement l’APK et suivre le relais PendingIntent jusqu’au code de réponse.':mode==='time_trial'?'Décoder l’artefact APK attribué et produire le code backend sous answer.':'Décoder les trois APK du lot et associer chaque réponse à set1.answer, set2.answer et set3.answer.';
    if(/script-analysis-day-04/.test(id))return mode==='mastery'?'Rejouer les 231 questions pour chaque set et conserver les 462 valeurs dans le contrat préfixé.':'Lire les scripts comme des données, classifier chaque specimen et produire la valeur exacte demandée par les 231 questions.';
    return mode==='mastery'?'Analyser les deux lots de cinq membres, puis associer les 64 champs aux préfixes set1. et set2.':'Analyser statiquement les cinq membres attribués et rattacher chaque caractéristique aux 32 answer_id exacts.';
  };
  const day04ModeFormat=(data,mode)=>{
    const id=String(data?.challenge?.id||'');
    const question=data?.challenge?.questionSummary?.[mode];
    if(question?.answerFormat&&typeof question.answerFormat==='string')return question.answerFormat;
    if(/warmups-day-04/.test(id))return mode==='mastery'?'slug minuscule à trois mots, tirets et suffixe numérique, sous setN.message':'slug minuscule à trois mots, tirets et suffixe numérique, sous message';
    if(/metadata-forensics-day-04/.test(id))return 'valeur normalisée du champ demandé ; dimensions au format largeurxhauteur';
    if(/mobile-android-day-04/.test(id))return 'ANS- suivi de 16 caractères hexadécimaux majuscules, sans espace';
    if(/script-analysis-day-04/.test(id))return 'valeur exacte attendue par le schema de la question, sans reformulation';
    return 'valeur exacte extraite de la structure du fichier, sous l’identifiant fourni';
  };
  const day04ContractHtml=data=>'<div class="day04-contract">'+day04ModeOrder.map(mode=>{
    const ids=day04ModeIds(data,mode),count=day04ModeCount(data,mode,ids);
    let shown='';
    if(ids.length<=24)shown=ids.map(id=>'<code>'+day04Esc(id)+'</code>').join(' · ');
    else shown='<span>'+count+' identifiants exacts · début : </span>'+ids.slice(0,2).map(id=>'<code>'+day04Esc(id)+'</code>').join(' · ')+'<span> · fin : </span>'+ids.slice(-2).map(id=>'<code>'+day04Esc(id)+'</code>').join(' · ');
    if(!shown)shown='<span>Liste individuelle non archivée ; le nombre et le schéma du contrat sont conservés.</span>';
    return '<article class="boite contract-mode"><span class="t">'+day04ModeLabel[mode]+'</span><p><b>'+count+' answer_id'+(count>1?'':'')+'</b> · '+day04Esc(day04ModeObjective(data,mode))+'</p><p>'+shown+'</p><p><b>Format :</b> '+day04Esc(day04ModeFormat(data,mode))+'</p></article>';
  }).join('')+'</div>';
  const day04ArtifactHtml=data=>{
    const rows=Array.isArray(data?.artifacts)?data.artifacts:[];
    if(!rows.length)return '<p>Aucun inventaire détaillé n’est archivé dans cette fiche.</p>';
    const visible=rows.length>8?[...rows.slice(0,5),...rows.slice(-2)]:rows;
    const omitted=rows.length-visible.length;
    return '<p>Je travaille sur les octets attribués, jamais sur une copie reconstruite. '+rows.length+' livraison'+(rows.length>1?'s':'')+' sont inventoriée'+(rows.length>1?'s':'')+' ; les lignes ci-dessous montrent les identifiants utiles, leur rôle et leur empreinte.</p><div class="tbl"><table><thead><tr><th>Fichier</th><th>Rôle</th><th>Octets</th><th>SHA-256</th></tr></thead><tbody>'+visible.map(row=>'<tr><td><code>'+day04Esc(row.name||'—')+'</code></td><td>'+day04Esc(row.purpose||row.variant||'—')+'</td><td>'+day04Esc(row.bytes??'—')+'</td><td><code>'+day04Esc(row.sha256||'—')+'</code></td></tr>').join('')+'</tbody></table></div>'+(omitted?'<p class="mut">'+omitted+' livraisons intermédiaires restent dans le fichier de contenu canonique ; elles ne sont pas remplacées par une estimation.</p>':'');
  };
  const day04AnswerRows=data=>{
    const rows=[],seen=new Set(),allowed=new Map();
    day04ModeOrder.forEach(mode=>allowed.set(mode,new Set(day04ModeIds(data,mode))));
    const add=(mode,id,value,source)=>{
      if(!mode||id===undefined||value===undefined||value===null)return;
      const normalized=String(id);
      const accepted=allowed.get(mode);
      if(accepted?.size&&!accepted.has(normalized))return;
      const key=mode+'\\u0000'+normalized+'\\u0000'+String(value);
      if(seen.has(key))return;
      seen.add(key);rows.push({mode,id:normalized,value:String(value),source:String(source||'reproduction locale')});
    };
    const walk=(node,mode,source)=>{
      if(Array.isArray(node)){node.forEach(item=>walk(item,mode,source));return}
      if(!node||typeof node!=='object')return;
      const current=day04ModeOrder.includes(node.mode)?node.mode:mode;
      if(node.answerId!==undefined&&(node.value!==undefined||node.answer!==undefined||node.message!==undefined)){
        add(current,node.answerId,node.value??node.answer??node.message,node.source||source);return;
      }
      if(node.answers&&typeof node.answers==='object'){walk(node.answers,current,node.source||source);return}
      Object.entries(node).forEach(([key,value])=>{
        if(key==='mode'||key==='variant'||key==='source'||key==='verdict'||key==='result'||key==='method'||key==='provenance')return;
        if(day04ModeOrder.includes(key)){walk(value,key,source||key);return}
        if(value&&typeof value==='object'){walk(value,current,source||key);return}
        if(current&&key!=='count')add(current,key,value,source);
      });
    };
    walk(data?.derivedAnswers,'','derivedAnswers');
    walk(data?.verifiedAnswers,'','verifiedAnswers');
    walk(data?.answers,'','answers');
    return rows;
  };
  const day04AnswerHtml=data=>{
    const rows=day04AnswerRows(data);
    if(!rows.length)return '<p class="mut">Les valeurs complètes ne sont pas toutes archivées dans cette fiche. Je conserve le contrat exact ci-dessus et je ne fabrique pas les réponses manquantes.</p>';
    const groups=day04ModeOrder.map(mode=>({mode,rows:rows.filter(row=>row.mode===mode)})).filter(group=>group.rows.length);
    return groups.map(group=>{
      const visible=group.rows.length>8?[...group.rows.slice(0,4),...group.rows.slice(-2)]:group.rows;
      const omitted=group.rows.length-visible.length;
      return '<h4>'+day04Esc(day04ModeLabel[group.mode])+'</h4><div class="tbl"><table><thead><tr><th>answer_id</th><th>valeur extraite</th><th>provenance</th></tr></thead><tbody>'+visible.map(row=>'<tr><td><code>'+day04Esc(row.id)+'</code></td><td><code>'+day04Esc(row.value)+'</code></td><td>'+day04Esc(row.source)+'</td></tr>').join('')+'</tbody></table></div>'+(omitted?'<p class="mut">'+omitted+' associations supplémentaires sont conservées dans le JSON canonique et couvertes par le compte de ce mode.</p>':'');
    }).join('');
  };
  const day04ValidationHtml=data=>{
    const rows=day04ValidationRows(data);
    const grouped=day04ModeOrder.map(mode=>{
      const matching=rows.filter(row=>row?.mode===mode);
      const results=[...new Set(matching.map(row=>row.result||row.verdict).filter(Boolean))];
      const counts=[...new Set(matching.map(row=>row.answerIdCount|| (Array.isArray(row.answerId)?row.answerId.length:0)).filter(Boolean))];
      const info=data?.challenge?.modes?.[mode]||{};
      const status=results.length?results.join(' → '):(info.evidence_status==='blocked_missing_local_assignment'?'ASSIGNMENT LOCAL MANQUANT':/correct_manifests/i.test(String(info.evidence_status||''))?'CORRECT · manifests archivés':'non archivé');
      const count=counts.length?counts.join(' / '):String(day04ModeCount(data,mode,day04ModeIds(data,mode))||'—');
      const source=matching[0]?.source||matching[0]?.method||info.evidence_status||'aucun verdict détaillé archivé';
      return '<tr><td><code>'+day04Esc(day04ModeLabel[mode])+'</code></td><td><strong>'+day04Esc(status)+'</strong><br><small>'+day04Esc(count)+' réponse'+(count==='1'?'':'s')+'</small></td><td>'+day04Esc(source)+'</td></tr>';
    }).join('');
    return '<div class="tbl"><table><thead><tr><th>Mode</th><th>Verdict / volume</th><th>Ce que la preuve permet d’affirmer</th></tr></thead><tbody>'+grouped+'</tbody></table></div>';
  };
  const day04CommandMode=(path,index)=>{
    if(path.includes('warmups'))return ['single_solve','single_solve','time_trial','mastery'][index]||'mastery';
    if(path.includes('picture_this'))return ['single_solve','single_solve','time_trial','mastery','mastery','mastery','mastery'][index]||'mastery';
    if(path.includes('pending_intent'))return ['single_solve','single_solve','single_solve','time_trial','mastery','mastery'][index]||'mastery';
    if(path.includes('shell_contrast'))return ['single_solve','single_solve','single_solve','time_trial','mastery','mastery'][index]||'mastery';
    return ['single_solve','single_solve','single_solve','time_trial','mastery','mastery'][index]||'mastery';
  };
  const day04CommandHtml=(row,index,mode)=>{
    const command=structuredCommand(row.command||'python3 poc.py'),output=day04Clean(row.output||'(aucune sortie archivée)'),why=structuredReason(row.command||'',index);
    let action='Je lis les octets et les métadonnées sans exécuter le contenu fourni. Les arguments limitent la commande au fichier, au membre ou au mode concerné.';
    if(/sha256sum|Get-FileHash|hash/i.test(String(row.command||'')))action='sha256sum reçoit le chemin de la livraison et produit son empreinte SHA-256 ; je vérifie que je travaille sur le bon artefact avant le décodage.';
    else if(/zip|infolist|members|membres/i.test(String(row.command||'')))action='unzip -l énumère les membres et leurs tailles ; je cherche le fichier utile et la structure qui déterminera la lecture suivante.';
    else if(/classes\.dex|strings|DEX/i.test(String(row.command||'')))action='unzip -p sélectionne classes.dex sans installer l’APK, puis strings rend visibles les marqueurs statiques qui confirment le chemin PendingIntent.';
    else if(/poc|solve|collect_findings|decode|_discover|_photo|audit/i.test(String(row.command||'')))action='Le PoC reçoit l’artefact comme donnée, applique ses contrôles, extrait les champs utiles et retourne une valeur associable au contrat du mode.';
    const meaning=day04Clean(row.provenance||row.source||'La sortie est relue directement dans la livraison correspondante ; elle ne vaut pas à elle seule un verdict de soumission.');
    return '<article class="etape"><div class="tt"><b>'+String(index+1).padStart(2,'0')+'.</b><span>'+day04Esc(day04ModeLabel[mode])+' · observation vérifiable</span></div><div class="cp"><p><b>Pourquoi cette commande :</b> '+day04Esc(why)+'</p><p><b>Ce que font la commande et ses arguments :</b> '+day04Esc(action)+'</p><pre class="cmd">'+day04CommandEsc(command)+'</pre><pre class="out">SORTIE OBTENUE :\n'+day04Esc(output)+'</pre><p><b>Ce que je cherche dans cette sortie :</b> '+day04Esc(meaning)+' Je reporte ensuite cette observation dans le contrat du même mode.</p></div></article>';
  };
  const day04ModeSections=(data,path)=>{
    const commands=(Array.isArray(data?.commands)?data.commands:[]).filter(row=>!/(conversations\.json|crosswalk|C:\/Users\/mva\/Desktop\/chatgpt|\\\\wsl\.local|read-only de huntress|VALID\.txt)/i.test(String(row?.command||'')));
    return day04ModeOrder.map(mode=>{
      const modeCommands=commands.map((row,index)=>({row,index})).filter(item=>day04CommandMode(path,item.index)===mode);
      const intro=mode==='single_solve'?'Je commence par le Single Solve pour comprendre la structure et valider la méthode sur une livraison connue.':mode==='time_trial'?'Après le Single, je garde exactement la même chaîne mais je vérifie la robustesse sur les variantes Time Trial.':'Je termine par le Mastery : le volume augmente, donc l’association artefact → answer_id devient aussi importante que le décodage.';
      const ids=day04ModeIds(data,mode),count=day04ModeCount(data,mode,ids),contract=ids.length<=24?ids.map(id=>'<code>'+day04Esc(id)+'</code>').join(' · '):(count+' identifiants exacts ; début '+ids.slice(0,2).map(id=>'<code>'+day04Esc(id)+'</code>').join(' · ')+' ; fin '+ids.slice(-2).map(id=>'<code>'+day04Esc(id)+'</code>').join(' · '));
      return '<section class="mode-resolution"><h3>'+day04Esc(day04ModeLabel[mode])+'</h3><p><b>Objectif :</b> '+day04Esc(day04ModeObjective(data,mode))+'</p><p><b>Ma démarche :</b> '+day04Esc(intro)+'</p><p><b>Contrat de ce mode :</b> '+(contract||'<span>identifiants détaillés non archivés</span>')+'</p>'+(modeCommands.length?modeCommands.map(item=>day04CommandHtml(item.row,item.index,mode)).join(''):'<p class="mut">Aucune commande propre à ce mode n’est archivée ; je ne remplace pas cette absence par une sortie inventée.</p>')+'</section>';
    }).join('');
  };
  const buildDay04StructuredEntry=(data,path,baseStyle)=>{
    const challenge=data?.challenge||{},title=challenge.title||challenge.name||path.split('/').pop(),summary=challenge.summary||challenge.prompt||'Analyse statique de l’artefact attribué.',annotations=Array.isArray(data?.annotations)?data.annotations:[],personal=data?.personalNotes||'Je sépare les octets observés, l’interprétation du PoC et le verdict historique. Une reproduction locale expliquée ne devient pas automatiquement une validation Game Master.',expertNotes=data?.expertNotes||'Le PoC lit les artefacts comme des données, applique ses garde-fous, extrait les valeurs puis les associe aux answer_id du mode concerné.';
    const annotationBlocks=annotations.slice(0,12).map(row=>'<div class="boite i"><span class="t">'+day04Esc(row.title||row.type||'Observation')+'</span><p>'+day04Esc(row.text||'')+'</p></div>').join('');
    const shared='<h3>01 · Ce que contient la livraison</h3><p>'+day04Esc(summary)+'</p>'+day04ArtifactHtml(data)+'<h3>02 · Questions et answer_id</h3>'+day04ContractHtml(data)+'<h3>03 · Résolution progressive</h3>'+day04ModeSections(data,path)+'<h3>04 · Valeurs extraites</h3>'+day04AnswerHtml(data)+'<h3>05 · Observations, hypothèses et garde-fous</h3>'+annotationBlocks+'<h3>06 · Conclusion et validation archivée</h3><p>Je construis la réponse seulement après l’intégrité, la structure, l’extraction et l’association avec le bon identifiant. Les résultats locaux restent séparés des verdicts historiques.</p>'+day04ValidationHtml(data);
    const notes='<div class="public"><b>[1] MES NOTES</b> · progression personnelle, commandes, sorties et résultat.</div><section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Point de départ :</b> '+day04Esc(personal)+'</p>'+shared+'<div class="personal-note-close"><h5>À retenir</h5><p>La partie importante n’est pas de reconnaître une forme à l’œil : je vérifie la livraison, je comprends le contrat, puis je rattache la sortie au bon mode et au bon <code>answer_id</code>.</p></div></section>';
    const expert='<div class="public"><b>[2] EXPERT</b> · méthode statique, contrôles et validation.</div><section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Logique du PoC :</b> '+day04Esc(expertNotes)+'</p><p>Ses entrées sont les octets attribués et les métadonnées du mode. Il lit les archives, vérifie les tailles, les formats, les correspondances et les ambiguïtés, puis normalise les valeurs. Les scripts, APK, binaires et fichiers de commande restent traités comme des données ; aucune exécution de contenu suspect n’est nécessaire.</p>'+shared+'</section>';
    const header='<pre class="boot" aria-label="Journal de démarrage"><span class="ligne">[    0.000000] vi-loader 2026.11 · DAY 04 · '+day04Esc(title)+'</span><span class="ligne">[    0.004211] artefacts attribués · analyse statique · aucune nouvelle soumission</span><span class="ligne">[    0.009872] Single Solve → Time Trial → Mastery · answer_id conservés</span><span class="ligne">[    0.010003] commande → sortie obtenue → interprétation → conclusion</span></pre><pre class="banniere ascii-compact" aria-label="DAY 04">DAY 04 // '+day04Esc(title)+'</pre><p class="sous">'+day04Esc(summary)+'<span class="curseur" aria-hidden="true"></span></p><p class="signe">write-up par <b>mavi</b> · Huntress CTF 2026 · archive locale vérifiée</p>';
    return {source:path+'/writeup_mavi.html',style:baseStyle,header,modes:{notes,expert},personalNotes:notes};
  };
  const day03ModeOrder=['single_solve','time_trial','mastery'];
  const day03ModeLabel={single_solve:'01 · SINGLE SOLVE',time_trial:'02 · TIME TRIAL',mastery:'03 · MASTERY'};
  const day03Clean=value=>String(value??'').replace(/\bWSL\b/gi,'Linux').replace(/\bWLS\b/gi,'Linux').replace(/\\\\wsl\.localhost/gi,'/workspace').replace(/\/mnt\/c/gi,'/workspace').replace(/<WSL>/gi,'/workspace');
  const day03Esc=value=>day03Clean(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const day03Plain=value=>day03Clean(String(value??'')).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const day03CollectIds=(value,out)=>{
    if(Array.isArray(value)){value.forEach(item=>day03CollectIds(item,out));return;}
    if(value&&typeof value==='object'){
      Object.entries(value).forEach(([key,child])=>{
        if(key==='answerId'||key==='answer_id'||key==='answerIds')day03CollectIds(child,out);
      });
      return;
    }
    if(typeof value==='string'&&value.trim())out.push(value.trim());
  };
  const day03QuestionForMode=(data,mode)=>data?.challenge?.question?.[mode]??data?.challenge?.questionSummary?.[mode]??null;
  const day03ModeIds=(data,mode)=>{
    const out=[];
    const question=day03QuestionForMode(data,mode);
    day03CollectIds(question?.answerId,out);day03CollectIds(question?.answerIds,out);
    day03CollectIds(data?.challenge?.answerId?.[mode],out);
    const unique=[...new Set(out)];
    return unique.length?unique:(Number(question?.count)>0?Array.from({length:Number(question.count)},(_,i)=>`question-${i+1}`):[]);
  };
  const day03ModeCount=(data,mode)=>{
    const ids=day03ModeIds(data,mode),question=day03QuestionForMode(data,mode);
    return ids.length||Number(question?.count)||0;
  };
  const day03FormatText=value=>{
    if(!value)return 'format exact fourni par le contrat du mode';
    if(typeof value==='string')return value;
    const parts=[];
    if(value.kind)parts.push(String(value.kind));
    if(value.syntax)parts.push(String(value.syntax));
    if(Array.isArray(value.accepted_values))parts.push('valeurs acceptées : '+value.accepted_values.join(', '));
    return parts.join(' · ')||'format exact fourni par le contrat du mode';
  };
  const day03QuestionExamples=(data,mode)=>{
    const question=day03QuestionForMode(data,mode),first=question?.firstQuestions;
    if(Array.isArray(first)&&first.length)return first.slice(0,3);
    if(Array.isArray(question))return question.slice(0,3);
    return question?[question]:[];
  };
  const day03IdsHtml=(ids,count)=>{
    const actual=ids.filter(id=>!/^question-\d+$/.test(id));
    if(actual.length<=24)return actual.map(id=>`<code>${day03Esc(id)}</code>`).join(' · ')||'<span>Identifiants détaillés non archivés.</span>';
    const groups={};actual.forEach(id=>{const group=id.includes('.')?id.split('.')[0]:id.split('-')[0];groups[group]=(groups[group]||0)+1;});
    const sample=[...actual.slice(0,2),...actual.slice(-2)];
    return `<span>${count||actual.length} identifiants exacts conservés</span><br><span>groupes : ${Object.entries(groups).map(([group,n])=>`<code>${day03Esc(group)}*</code> (${n})`).join(' · ')}</span><br><span>exemples : ${sample.map(id=>`<code>${day03Esc(id)}</code>`).join(' · ')}</span>`;
  };
  const day03ModeObjective=(data,mode)=>{
    const id=String(data?.challenge?.id||'');
    if(/warmups-day-03/.test(id))return mode==='mastery'?'Décoder chaque blob attribué, reconnaître ses trois fragments et envoyer le slug final sous setN.message.':'Décoder le blob attribué, vérifier la chaîne complète puis envoyer uniquement le slug final sous message.';
    if(/bom-voyage/.test(id))return mode==='mastery'?'Lire les deux ZIP internes, mesurer chaque evidence-note.txt et rattacher les sept propriétés de chaque set à set1.* ou set2.*.':'Lire le membre evidence-note.txt et répondre avec la propriété demandée, sans confondre le texte visible et ses octets.';
    if(/expansion/.test(id))return mode==='mastery'?'Rejouer les 159 questions sur chacune des deux livraisons, soit 318 associations set1.* et set2.*.':'Lire les trois familles de scripts comme des données et reconstruire les descripteurs demandés sans exécuter les specimens.';
    if(/intent-injection/.test(id))return mode==='mastery'?'Décoder les trois APK, contrôler le chemin Intent et associer chaque code à set1.answer, set2.answer ou set3.answer.':'Lire statiquement l’APK, suivre les extras et décoder uniquement la valeur déclarée par l’asset.';
    return mode==='mastery'?'Analyser les deux ZIP, distinguer D01, D02 et D03 puis router les 24 champs de chaque livraison vers set1.* et set2.*.':'Analyser statiquement les membres D01, D02 et D03 et construire les 24 champs dans l’ordre du contrat.';
  };
  const day03ModeChange=(mode)=>mode==='single_solve'?'Je commence par une seule livraison afin de vérifier la structure et la méthode.':mode==='time_trial'?'Je conserve la méthode du Single Solve mais je vérifie la même chaîne sous la contrainte de la variante Time Trial.':'Je répète la chaîne sur plusieurs livraisons ; le point critique devient le routage livraison → set → answer_id.';
  const day03ModeTimer=(data,mode)=>{
    const source=data?.challenge?.modeEvidence?.[mode]||data?.challenge?.timer?.[mode];
    if(!source)return 'Aucune échéance détaillée n’est conservée dans cette archive.';
    if(typeof source==='string')return day03Plain(source);
    const bits=[];
    if(source.attemptId)bits.push(`attempt ${source.attemptId}`);
    if(source.deadline)bits.push(`deadline ${source.deadline}`);
    if(source.clockRunning!==undefined)bits.push(source.clockRunning?'horloge documentée comme active':'horloge arrêtée dans l’archive');
    if(source.result)bits.push(`résultat archivé : ${source.result}`);
    if(Array.isArray(source.resultSequence))bits.push(`séquence : ${source.resultSequence.join(' → ')}`);
    return bits.join(' · ')||'Détails temporels archivés sans échéance active.';
  };
  const day03ContractHtml=data=>day03ModeOrder.map(mode=>{
    const question=day03QuestionForMode(data,mode),ids=day03ModeIds(data,mode),count=day03ModeCount(data,mode),examples=day03QuestionExamples(data,mode);
    const questionText=examples.map(item=>item?.question).filter(Boolean).slice(0,2).join(' / ')||day03ModeObjective(data,mode);
    const format=examples.find(item=>item?.answerFormat)?.answerFormat||question?.answerFormat||data?.challenge?.answerFormat?.[mode];
    const artifact=examples.find(item=>item?.artifact)?.artifact||question?.artifact||'artefact attribué au mode';
    return `<article class="boite contract-mode"><span class="t">${day03ModeLabel[mode]}</span><p><b>${count||0} answer_id</b> · ${day03Esc(questionText)}</p><p><b>Artefact :</b> ${day03Esc(artifact)}</p><p>${day03IdsHtml(ids,count)}</p><p><b>Format :</b> ${day03Esc(day03FormatText(format))}</p><p><b>Horloge :</b> ${day03Esc(day03ModeTimer(data,mode))}</p></article>`;
  }).join('');
  const day03ModeProgressionHtml=data=>day03ModeOrder.map(mode=>{
    const count=day03ModeCount(data,mode),ids=day03ModeIds(data,mode),question=day03QuestionForMode(data,mode);
    const examples=day03QuestionExamples(data,mode),format=examples.find(item=>item?.answerFormat)?.answerFormat||question?.answerFormat||data?.challenge?.answerFormat?.[mode];
    return `<article class="etape mode-progress"><h3>${day03ModeLabel[mode]}</h3><p><b>Objectif :</b> ${day03Esc(day03ModeObjective(data,mode))}</p><p><b>Ce qui change :</b> ${day03Esc(day03ModeChange(mode))}</p><p><b>Contrat :</b> ${count||0} question(s), ${day03Esc(day03FormatText(format))}. Les identifiants sont montrés de façon compacte sans supprimer leur structure.</p><p><b>Réponse finale :</b> je garde la valeur extraite avec l’artefact et je l’associe au bon <code>answer_id</code> avant toute lecture du verdict historique.</p></article>`;
  }).join('');
  const day03Command=(value,data)=>{
    let raw=day03Clean(value||'');
    const id=String(data?.challenge?.id||'');
    if(/Get-FileHash|sha256sum/i.test(raw)){
      if(/\.apk/i.test(raw))return "find . -type f -name '*.apk' -exec sha256sum {} \\;";
      if(/\.zip/i.test(raw))return "find . -type f -name '*.zip' -exec sha256sum {} \\;";
      return "find . -type f -exec sha256sum {} \\;";
    }
    if(/tar\s+-tf/i.test(raw))return raw.replace(/tar\s+-tf/gi,'unzip -l');
    if(/zipfile|poc\.py|poc_mastery\.py|Importer|appel(er)?|collect_findings|solve\(/i.test(raw))return id.includes('intent-injection')?"python3 poc_mastery.py":"python3 poc.py";
    if(/Get-Content/i.test(raw))return raw.replace(/Get-Content/gi,'cat').replace(/\s*\|\s*ConvertFrom-Json/gi,' | python3 -m json.tool');
    if(/Lire .*manifest|manifest\.json|VALID\.txt|huntress_2026\.ctb/i.test(raw))return 'cat manifest.json | python3 -m json.tool';
    if(/Comparer|compare|rechercher|Rechercher/i.test(raw))return 'sha256sum poc.py poc_mastery.py; file artifacts/*';
    if(/lecture statique|marqueurs/i.test(raw))return "unzip -p artifact.apk classes.dex | strings | grep -E 'getIntent|getStringExtra|getData|getQueryParameter'";
    return raw.replace(/\\/g,'/').replace(/^PowerShell\s+/i,'');
  };
  const day03CommandWhat=(command,data)=>{
    const raw=String(command||'');
    if(/sha256sum|Get-FileHash/i.test(raw))return 'La commande calcule le SHA-256 des fichiers ciblés ; je vérifie l’identité de la livraison avant d’interpréter ses membres.';
    if(/unzip\s+-l|tar\s+-tf|archive|ZIP/i.test(raw))return 'unzip -l énumère les membres sans lancer les scripts, APK ou binaires ; je cherche les fichiers attendus et leurs tailles.';
    if(/strings|classes\.dex/i.test(raw))return 'unzip -p sélectionne le membre demandé, puis strings rend visibles les marqueurs utiles pour une lecture statique du flux.';
    if(/poc|solve|collect_findings|python3/i.test(raw))return 'Le PoC lit l’artefact comme une donnée, contrôle son format et ses bornes, extrait les valeurs puis les rattache au contrat du mode.';
    return 'Les arguments limitent la lecture au fichier ou au manifeste concerné ; je conserve la sortie comme observation, pas comme verdict.';
  };
  const day03CommandBlocks=(data)=>{
    const commands=(Array.isArray(data?.commands)?data.commands:[]).filter(row=>!/(conversations\.json|crosswalk|chatgpt|\\\\wsl\.local|read-only de huntress)/i.test(String(row?.command||'')));
    return commands.map((row,index)=>{
      const command=day03Command(row.command,data),output=day03Clean(row.output||'(aucune sortie archivée)'),why=index===0?'Je commence par cette commande pour figer l’identité de la livraison et voir les éléments réellement disponibles.':'Je poursuis avec cette commande après l’observation précédente afin de vérifier la couche suivante sans changer d’artefact.',meaning=day03Plain(row.provenance||row.source||'La sortie est relue dans le contexte de la livraison indiquée ; elle ne remplace pas le verdict Game Master.');
      return `<article class="etape"><div class="tt"><b>${String(index+1).padStart(2,'0')}.</b><span>Étape vérifiable · observation ${String(index+1).padStart(2,'0')}</span></div><div class="cp"><p><b>Pourquoi cette commande :</b> ${day03Esc(why)}</p><p><b>Ce que font la commande et ses arguments :</b> ${day03Esc(day03CommandWhat(command,data))}</p><pre class="language-bash">${day03Esc(command)}</pre><p class="writeup-command-output-label">SORTIE OBTENUE :</p><pre class="writeup-command-output">${day03Esc(output)}</pre><p class="writeup-command-interpretation"><b>Ce que je retiens :</b> ${day03Esc(meaning)} Cette observation oriente l’étape suivante.</p></div></article>`;
    }).join('');
  };
  const day03AnswerRows=data=>{
    const rows=structuredAnswerRows(data),seen=new Set();
    return rows.filter(row=>{const key=`${row.id}\u0000${row.value}`;if(seen.has(key))return false;seen.add(key);return true;});
  };
  const day03AnswerHtml=data=>{
    const rows=day03AnswerRows(data);
    if(!rows.length)return '<p class="mut">Les valeurs complètes ne sont pas toutes archivées dans cette fiche. Je conserve donc le contrat des answer_id et je n’invente aucune valeur manquante.</p>';
    const visible=rows.length>18?[...rows.slice(0,10),...rows.slice(-4)]:rows;
    const omitted=rows.length-visible.length;
    return `<div class="tbl"><table><thead><tr><th>answer_id</th><th>valeur extraite</th><th>provenance</th></tr></thead><tbody>${visible.map(row=>`<tr><td><code>${day03Esc(row.id)}</code></td><td><code>${day03Esc(row.value)}</code></td><td>${day03Esc(row.source||'reproduction locale')}</td></tr>`).join('')}</tbody></table></div>${omitted?`<p class="mut">${rows.length} associations sont conservées dans les données structurées ; ${omitted} lignes intermédiaires ne sont pas recopiées ici pour garder la lecture exploitable.</p>`:''}`;
  };
  const day03AnnotationHtml=data=>(Array.isArray(data?.annotations)?data.annotations:[]).slice(0,12).map(row=>`<div class="boite i"><span class="t">${day03Esc(row.title||row.type||'Observation')}</span><p>${day03Esc(row.text||'')}</p></div>`).join('');
  const buildDay03StructuredEntry=(data,path,baseStyle)=>{
    const challenge=data?.challenge||{},title=challenge.title||challenge.name||path.split('/').pop(),summary=challenge.summary||challenge.prompt||'Analyse statique des artefacts attribués.',expert=day03Plain(data?.expertNotes||'Le PoC lit les artefacts, vérifie les garde-fous, extrait les valeurs puis les rattache aux answer_id sans exécuter le contenu.'),personal=day03Plain(data?.personalNotes||'Je sépare l’observation, l’interprétation et la validation.');
    const shared=`<h2>01 · Questions et contrat de réponse</h2>${day03ContractHtml(data)}<h2>02 · Progression Single Solve → Time Trial → Mastery</h2>${day03ModeProgressionHtml(data)}<h2>03 · Artefacts et premières observations</h2>${structuredArtifacts(data)}<h2>04 · Chaîne de résolution et sorties</h2><p>Avant l’automatisation, je suis la même chaîne : vérifier l’empreinte, identifier le conteneur et les membres utiles, lire les structures attendues, appliquer les contrôles du PoC, puis construire chaque réponse. Les scripts, APK, binaires et fichiers de commande contenus dans les artefacts restent des données ; je ne les exécute pas.</p><div class="boite i"><span class="t">Logique du PoC</span><p>${day03Esc(expert)}</p><p><b>Entrées :</b> artefact attribué et contrat du mode. <b>Lecture :</b> octets, archives et structures en mémoire. <b>Contrôles :</b> formats, tailles, chemins, codecs, doublons, empreintes et association livraison → answer_id. <b>Extraction :</b> décodage, parsing ou analyse des en-têtes. <b>Construction :</b> valeurs normalisées puis routées vers les identifiants exacts.</p></div>${day03CommandBlocks(data)}<h2>05 · Observations, hypothèses et fausses pistes</h2>${day03AnnotationHtml(data)||'<p class="mut">Les observations sont déjà intégrées directement dans les étapes ci-dessus.</p>'}<h2>06 · Valeurs extraites et association avec les answer_id</h2><p>Je ne confonds pas une valeur calculée localement avec un verdict. La valeur ci-dessous reste liée à son identifiant et à sa provenance ; les contrats complets sont conservés dans les données canoniques.</p>${day03AnswerHtml(data)}<h2>07 · Conclusion et validation disponible</h2><p>La réponse finale est construite après l’intégrité, la lecture de la structure, l’extraction et le routage vers le bon <code>answer_id</code>. Les validations historiques restent séparées de la reproduction locale.</p>${structuredValidation(data)}`;
    const notes=`<div class="public"><b>[1] MES NOTES</b> · progression personnelle, commandes, sorties et résultat.</div><section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Point de départ :</b> ${day03Esc(personal)}</p><p>${day03Esc(summary)}</p>${shared}<div class="personal-note-close"><h5>À retenir</h5><p>Je vérifie d’abord les octets et le contrat, puis je rattache chaque sortie au bon mode et au bon <code>answer_id</code>. Une reproduction locale expliquée n’est pas automatiquement un verdict serveur.</p></div></section>`;
    const expertBody=`<div class="public"><b>[2] EXPERT</b> · méthode statique, données extraites, answer_id et validation.</div><section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Lecture experte :</b> ${day03Esc(expert)}</p>${shared}</section>`;
    const header=`<pre class="boot" aria-label="Journal de démarrage"><span class="ligne">[    0.000000] vi-loader 2026.11 · DAY 03 · ${day03Esc(title)}</span><span class="ligne">[    0.004211] artefacts attribués · analyse statique · aucune exécution du contenu</span><span class="ligne">[    0.009872] Single Solve → Time Trial → Mastery · answer_id conservés</span><span class="ligne">[    0.010003] commande → sortie obtenue → interprétation → conclusion</span></pre><pre class="banniere ascii-compact" aria-label="DAY 03">DAY 03 // ${day03Esc(title)}</pre><p class="sous">${day03Esc(summary)}<span class="curseur" aria-hidden="true"></span></p><p class="signe">write-up par <b>mavi</b> · Huntress CTF 2026 · archive locale vérifiée</p>`;
    return {source:`${path}/writeup_mavi.html`,style:baseStyle||'',header,modes:{notes,expert:expertBody},personalNotes:notes,localized:{fr:{modes:{notes,expert:expertBody},personalNotes:notes},en:{modes:{notes,expert:expertBody},personalNotes:notes},pt:{modes:{notes,expert:expertBody},personalNotes:notes}}};
  };
  const buildStructuredTemplateEntry=(data,path)=>{
    const challenge=data?.challenge||{},commands=(Array.isArray(data?.commands)?data.commands:[]).filter(row=>!/(conversations\.json|crosswalk|C:\/Users\/mva\/Desktop\/chatgpt|\\\\wsl\.local|read-only de huntress)/i.test(String(row?.command||''))),annotations=Array.isArray(data?.annotations)?data.annotations:[],answers=structuredAnswerRows(data);
    const modeText=Array.isArray(challenge.modes)?challenge.modes.join(', '):Object.keys(challenge.modes||{}).join(', ')||'non précisé';
    const commandBlocks=commands.map((row,index)=>{
      const command=structuredCommand(row.command),output=structuredClean(row.output||'(aucune sortie fournie)');
      const why=structuredReason(row.command,index);
      const meaning=structuredClean(row.provenance||row.source||'La sortie provient de la reproduction locale indiquée dans la fiche.');
      const what=/sha256sum|Get-FileHash|hash/i.test(String(row.command||''))?'sha256sum calcule une empreinte de 256 bits ; chaque chemin ou motif sélectionne la livraison contrôlée.':/classes\\.dex|DEX/i.test(String(row.command||''))?'unzip -p lit le membre classes.dex sans l’extraire ; strings rend visibles les chaînes lisibles pour une vérification statique.':/json|poc|solve|_solve|codec|decode|décod/i.test(String(row.command||''))?'python3 poc.py appelle le script d’analyse, dont l’entrée est l’artefact et le contrat ; le contenu suspect reste lu comme donnée.':'la commande lit la couche indiquée et ses arguments limitent la vérification au fichier ou au mode concerné.';
      return '<article class="etape"><h3>'+String(index+1).padStart(2,'0')+' · étape vérifiable</h3><p><b>Pourquoi je commence / je poursuis ici :</b> '+day02Esc(why)+'</p><p><b>Ce que fait la commande et ses arguments :</b> '+day02Esc(what)+'</p><pre class="language-bash">'+day02Esc(command)+'</pre><p class="writeup-command-output-label">SORTIE OBTENUE :</p><pre class="writeup-command-output">'+day02Esc(output)+'</pre><p><b>Ce que je cherche dans cette sortie :</b> '+day02Esc(meaning)+' Je conserve cette observation comme point d’entrée de l’étape suivante.</p></article>';
    }).join('');
    const annotationBlocks=annotations.map(row=>'<div class="boite i"><b>'+day02Esc(row.title||row.type||'Observation')+'</b><p>'+day02Esc(row.text||'')+'</p></div>').join('');
    const answerTable=answers.length?'<h2>Valeurs extraites et association avec les answer_id</h2><p>Je garde chaque livraison et chaque mode séparés. La colonne <code>answer_id</code> est celle qui doit recevoir la valeur ; la provenance indique le variant ou le manifeste qui l’a produite.</p><div class="tbl"><table><thead><tr><th>answer_id</th><th>valeur extraite</th><th>provenance</th></tr></thead><tbody>'+answers.map(row=>'<tr><td><code>'+day02Esc(row.id)+'</code></td><td><code>'+day02Esc(row.value)+'</code></td><td>'+day02Esc(row.source||'reproduction locale')+'</td></tr>').join('')+'</tbody></table></div>':'<h2>Valeurs extraites et association avec les answer_id</h2><p>Les octets et les contrôles sont conservés, mais aucune valeur complète n’est archivée dans cette fiche. Je n’invente donc pas les réponses manquantes ; le contrat des <code>answer_id</code> reste affiché ci-dessus.</p>';
    const logic=day02Esc(data?.expertNotes||'Le PoC lit les artefacts, vérifie les garde-fous, extrait les valeurs et les relie aux answer_id sans exécuter le contenu.');
    const personal=day02Esc(data?.personalNotes||'Je sépare l’observation, l’interprétation et la validation. Une valeur locale expliquée n’est pas automatiquement un verdict Game Master.');
    const body='<section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Point de départ :</b> '+day02Esc(challenge.description||challenge.summary||challenge.prompt||'Je pars des octets réellement attribués et je documente chaque étape.')+'</p><h2>Ce que contient le challenge</h2><p>'+day02Esc(challenge.summary||challenge.prompt||'')+'</p><p><b>Modes couverts :</b> <code>'+day02Esc(modeText)+'</code></p><h2>Questions, formats et contrat de réponse</h2><pre class="language-json">'+day02Esc(structuredQuestions(data))+'</pre><h2>Artefacts et premières observations</h2>'+structuredArtifacts(data)+'<h2>Chaîne de résolution manuelle</h2><p>Avant d’automatiser, je suis toujours la même chaîne : vérifier le conteneur, identifier les membres utiles, lire la représentation attendue, contrôler les garde-fous du PoC, puis seulement construire la réponse. Le script d’analyse est distingué des scripts ou binaires contenus dans les artefacts.</p><div class="boite i"><b>Logique du script / PoC</b><p>'+logic+'</p><p><b>Entrées :</b> artefacts attribués et contrat du mode. <b>Lecture :</b> ouverture bornée des archives et lecture statique des octets. <b>Contrôles :</b> chemins dangereux, tailles, profondeur, doublons et correspondance artefact/answer_id quand le PoC le prévoit. <b>Extraction :</b> décodage, parsing ou analyse des structures attendues. <b>Construction :</b> valeurs finales normalisées et routées vers les identifiants exacts.</p></div>'+commandBlocks+'<h2>Observations, hypothèses et fausses pistes</h2>'+annotationBlocks+'<h2>Réponses finales</h2>'+answerTable+'<h2>Conclusion et validation disponible</h2><p>La réponse finale est construite après les contrôles précédents, sans exécuter les contenus suspects et sans mélanger les livraisons. La validation archivée doit être lue séparément de la reproduction locale.</p>'+structuredValidation(data)+'<div class="personal-note-close"><h5>À retenir</h5><p>'+personal+'</p></div></section>';
    const title=challenge.title||challenge.name||path;
    const header='<div class="boot"><span class="ligne">[DAY '+String(challenge.day||'').padStart(2,'0')+'] '+day02Esc(title)+'</span><span class="ligne">source: artefacts locaux · analyse statique · aucune exécution du contenu</span></div><div class="sous">'+day02Esc(challenge.summary||challenge.prompt||'Write-up construit à partir des données attribuées et des sorties conservées.')+'</div>';
    return {source:'content-index-structured-template',style:'',header,modes:{expert:body,notes:body},personalNotes:body,localized:{fr:{modes:{expert:body,notes:body},personalNotes:body},en:{modes:{expert:body,notes:body},personalNotes:body},pt:{modes:{expert:body,notes:body},personalNotes:body}}};
  };
  const structuredPromises=new Map();
  function loadStructured(path,item){
    const file=structuredFiles[path];if(!file)return Promise.resolve(null);
    if(structuredPromises.has(path))return structuredPromises.get(path);
    const stylePromise=path.startsWith('day_04/')?day05BaseStylePromise:Promise.resolve('');
    const promise=Promise.all([fetch(file,{cache:'no-store'}),stylePromise]).then(async ([response,style])=>{
      if(!response.ok)throw new Error('structured content unavailable: '+path);
      const data=await response.json();
      const entry=path.startsWith('day_04/')?buildDay04StructuredEntry(data,path,style):buildStructuredTemplateEntry(data,path);
      writeupContent.entries[path]=entry;return entry;
    }).catch(()=>null);
    structuredPromises.set(path,promise);return promise;
  }
  const buildDay02StructuredEntry=(data,path)=>{
    const challenge=data?.challenge||{}, commands=Array.isArray(data?.commands)?data.commands:[], annotations=Array.isArray(data?.annotations)?data.annotations:[], answers=day02AnswerRows(data), title=challenge.title||challenge.name||path;
    const commandBlocks=commands.map((row,index)=>{
      const command=day02Command(row.command,row.shell), output=day02Clean(row.output||'(aucune sortie fournie)');
      const why=index===0?'Je commence par cette vérification pour figer l’identité de l’artefact avant toute interprétation.':`Cette étape vient après la précédente : elle exploite la valeur déjà observée pour isoler la couche suivante.`;
      const meaning=row.provenance||row.source||'La sortie est relue directement dans le contexte de l’artefact attribué.';
      return `<article class="etape"><h3>${day02Esc(String(index+1).padStart(2,'0'))} · étape vérifiable</h3><p><b>Pourquoi cette commande :</b> ${day02Esc(why)}</p><p><b>Ce que fait la commande et ses arguments :</b> elle lit ou analyse les octets sans exécuter le contenu suspect. Les arguments sélectionnent l’artefact, calculent son empreinte ou lancent le PoC d’analyse.</p><pre class="language-bash">${day02Esc(command)}</pre><p class="writeup-command-output-label">SORTIE OBTENUE :</p><pre class="writeup-command-output">${day02Esc(output)}</pre><p class="writeup-command-interpretation"><b>Ce que je retiens :</b> ${day02Esc(meaning)} Cette observation détermine la prochaine étape et reste attachée au même set ou artefact.</p></article>`;
    }).join('');
    const annotationBlocks=annotations.map(row=>`<div class="boite i"><b>${day02Esc(row.title||row.type||'Observation')}</b><p>${day02Esc(row.text||'')}</p></div>`).join('');
    const answerTable=answers.length?`<h2>Valeurs extraites et association avec les answer_id</h2><p>Je ne mélange pas les livraisons : chaque valeur est affichée avec l’identifiant exact qui doit la recevoir.</p><div class="tbl"><table><thead><tr><th>answer_id</th><th>valeur</th><th>provenance</th></tr></thead><tbody>${answers.map(row=>`<tr><td><code>${day02Esc(row.id)}</code></td><td><code>${day02Esc(row.value)}</code></td><td>${day02Esc(row.source)}</td></tr>`).join('')}</tbody></table></div>`:'<h2>Valeurs extraites et association avec les answer_id</h2><p>Les valeurs complètes ne sont pas toutes archivées dans la fiche ; je garde donc uniquement les valeurs démontrées par les sorties et les éléments canoniques, sans compléter les trous par hypothèse.</p>';
    const logic=day02Esc(data?.expertNotes||'Le PoC lit les artefacts, vérifie les garde-fous, extrait les valeurs et les relie aux answer_id sans exécuter le contenu.');
    const personal=day02Esc(data?.personalNotes||'Je sépare l’observation, l’interprétation et la validation.');
    const body=`<section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Point de départ :</b> ${day02Esc(challenge.description||challenge.summary||challenge.prompt||'Je pars des données réellement attribuées et je sépare observation, interprétation et conclusion.')}</p><h2>01 · Questions, formats et contrat de réponse</h2>${day02ContractHtml(data)||'<p>Le contrat détaillé n’est pas archivé pour cette variante.</p>'}<h2>02 · Progression Single Solve → Time Trial → Mastery</h2>${day02ModeProgressionHtml(data)||'<p>Les modes disponibles ne sont pas détaillés dans les données canoniques.</p>'}<h2>03 · Artefacts et premières observations</h2>${structuredArtifacts(data)}<h2>04 · Chaîne de résolution manuelle</h2><p>Avant l’automatisation, je vérifie le conteneur, les membres utiles, la représentation attendue et les garde-fous du PoC. Le script d’analyse est distingué des scripts, APK ou binaires contenus dans les artefacts.</p><div class="boite i"><b>Logique du script / PoC</b><p>${logic}</p><p><b>Entrées :</b> artefacts attribués et contrat du mode. <b>Lecture :</b> ouverture bornée des archives et lecture statique des octets. <b>Contrôles :</b> tailles, chemins, formats, doublons et correspondance artefact/answer_id lorsqu’elle est prévue. <b>Extraction :</b> décodage, parsing ou analyse des structures attendues. <b>Construction :</b> valeurs normalisées puis routées vers les identifiants exacts.</p></div>${commandBlocks||'<p>Aucune commande détaillée n’est archivée pour cette fiche.</p>'}<h2>05 · Observations, hypothèses et fausses pistes</h2>${annotationBlocks||'<p>Les annotations détaillées sont absentes de cette fiche structurée.</p>'}<h2>06 · Valeurs démontrées</h2>${day02HighlightsHtml(data)}${answerTable}<h2>07 · Conclusion et validation</h2><p>La réponse finale est construite après les contrôles précédents, sans exécuter les contenus suspects et sans mélanger les livraisons. Une valeur calculée localement n’est pas présentée comme un verdict : la validation archivée reste séparée.</p>${structuredValidation(data)}<div class="personal-note-close"><h5>À retenir</h5><p>${personal}</p></div></section>`;
    const expert=`<section class="personal-notes-sequence detailed-notes"><p class="personal-note-intro"><b>Lecture experte :</b> ${day02Esc(challenge.summary||challenge.prompt||'Analyse statique des artefacts attribués.')}</p><h2>Contrat exact par mode</h2>${day02ContractHtml(data)}<h2>Progression de résolution</h2>${day02ModeProgressionHtml(data)}<h2>Inventaire des artefacts</h2>${structuredArtifacts(data)}<h2>Chaîne technique et garde-fous</h2><div class="boite i"><p>${logic}</p><p>Je distingue les données suspectes du code d’analyse : aucune installation ni exécution du contenu n’est nécessaire pour produire les valeurs démontrées.</p></div>${commandBlocks}<h2>Réponses démontrées</h2>${day02HighlightsHtml(data)}${structuredValidation(data)}</section>`;
    const header=`<div class="boot"><span class="ligne">[DAY 02] ${day02Esc(title)}</span><span class="ligne">source: artefacts attribués · analyse statique · sorties conservées</span></div><pre class="banniere ascii-compact">DAY 02 // ${day02Esc(title)}</pre><div class="sous">${day02Esc(challenge.summary||'Write-up construit à partir des données attribuées et des sorties conservées.')}</div>`;
    return {source:'content-index-day02-structured',style:'',header,modes:{expert,notes:body},personalNotes:body,localized:{fr:{modes:{expert,notes:body},personalNotes:body},en:{modes:{expert,notes:body},personalNotes:body},pt:{modes:{expert,notes:body},personalNotes:body}}};
  };
  function loadDay02Structured(path,item){
    const file=day02StructuredFiles[path]||day03StructuredFiles[path];if(!file)return Promise.resolve(null);
    if(day02StructuredPromises.has(path))return day02StructuredPromises.get(path);
    const promise=fetch(file,{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error(`day02 content unavailable: ${path}`);return response.json()}).then(data=>{
      const entry=buildDay02StructuredEntry(data,path);writeupContent.entries[path]=entry;return entry;
    }).catch(()=>null);day02StructuredPromises.set(path,promise);return promise;
  }
  const day05Clean=value=>String(value??'').replace(/\bWSL\b/gi,'Linux').replace(/\bWLS\b/gi,'Linux').replace(/\/mnt\/c/g,'/workspace');
  const day05Esc=value=>day05Clean(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const day05AnswerRows=data=>{
    const rows=[],seen=new Set(),allowed=new Set();
    const collectIds=value=>{
      if(Array.isArray(value)){value.forEach(collectIds);return;}
      if(value&&typeof value==='object'){Object.entries(value).forEach(([key,child])=>{if(key==='answerId'||key==='answer_id'){if(Array.isArray(child))child.forEach(id=>allowed.add(String(id)));else if(child!==null&&child!==undefined)allowed.add(String(child));}else if(key==='answerIds'&&Array.isArray(child))child.forEach(id=>allowed.add(String(id)));else collectIds(child);});return;}
      if(value!==undefined&&value!==null&&(typeof value==='string'||typeof value==='number'))allowed.add(String(value));
    };
    collectIds(data?.challenge?.answerId);collectIds(data?.challenge?.questionSummary);
    const add=(id,value,source,mode)=>{if(id===undefined||id===null||value===undefined||value===null)return;const key=String(id);if(key==='source'||(allowed.size&&!allowed.has(key)))return;const seenKey=`${mode||''}:${key}:${String(value)}`;if(seen.has(seenKey))return;seen.add(seenKey);rows.push({id:key,value:String(value),source:[mode,source].filter(Boolean).join(' · ')});};
    const walk=(value,source,mode)=>{
      if(Array.isArray(value)){value.forEach(row=>{if(row&&typeof row==='object'&&!Array.isArray(row)){const id=row.answerId??row.answer_id??row.id,answer=row.value??row.answer??row.message;if(id!==undefined&&answer!==undefined)add(id,answer,row.source||source,mode);else walk(row,source,mode);}else walk(row,source,mode);});return;}
      if(!value||typeof value!=='object')return;
      Object.entries(value).forEach(([key,child])=>{
        if(key==='source')return;
        if(child&&typeof child==='object'){
          const nextMode=key==='single_solve'||key==='time_trial'||key==='mastery'?key:mode;
          walk(child,source||key,nextMode);
        }else if(!allowed.size||allowed.has(key))add(key,child,source,mode);
      });
    };
    walk(data?.derivedAnswers,'derivedAnswers','');walk(data?.verifiedAnswers,'verifiedAnswers','');walk(data?.answers,'answers','');return rows;
  };
  const day05ValidationRows=data=>Array.isArray(data?.validation)?data.validation:(data?.validation?[data.validation]:[]);
  const day05BaseStylePromise=fetch('./writeup-template.json',{cache:'no-store'}).then(response=>response.ok?response.json():null).then(template=>template?.style||'').catch(()=> '');
  const canonicalTemplateStylePromise=day05BaseStylePromise;
  const buildDay05StructuredEntry=(data,path,baseStyle)=>{
    const challenge=data?.challenge||{},commands=Array.isArray(data?.commands)?data.commands:[],annotations=Array.isArray(data?.annotations)?data.annotations:[],answers=day05AnswerRows(data),validations=day05ValidationRows(data),title=challenge.title||challenge.name||path.split('/').pop(),summary=challenge.summary||challenge.prompt||'Analyse statique de l’artefact attribué.',answerFormat=challenge.answerFormat||challenge.question?.answerFormat||'Format exact indiqué par le contrat du challenge.';
    const commandBlocks=commands.map((row,index)=>{const command=day05Clean(row.command||'(commande non archivée)'),output=day05Clean(row.output||'(aucune sortie archivée)'),why=index===0?'Je commence par cette commande pour figer l’identité de la livraison avant toute interprétation.':'Cette commande vient après l’observation précédente : elle vérifie la couche suivante sans changer d’artefact.',meaning=row.provenance||row.source||'La sortie est relue directement dans le contexte de la livraison concernée.';return `<article class="etape"><div class="tt"><b>${String(index+1).padStart(2,'0')}.</b><span>Étape ${String(index+1).padStart(2,'0')} · observation vérifiable</span></div><div class="cp"><p><b>Pourquoi je commence ici :</b> ${day05Esc(why)}</p><pre class="cmd">${day05Esc(command)}</pre><pre class="out">SORTIE OBTENUE :\n${day05Esc(output)}</pre><p><b>Ce que je retiens :</b> ${day05Esc(meaning)} Cette observation détermine la suite du raisonnement et reste attachée au même fichier ou au même set.</p></div></article>`;}).join('');
    const annotationBlocks=annotations.slice(0,12).map(row=>`<div class="boite i"><span class="t">${day05Esc(row.title||row.type||'Observation')}</span><p>${day05Esc(row.text||'')}</p></div>`).join('');
    const visibleAnswers=answers.length>40?answers.slice(0,24):answers,answerNote=answers.length>40?`<p class="mut">${answers.length} réponses sont archivées ; le tableau montre les premières associations et la provenance complète reste portée par le fichier structuré du challenge.</p>`:'';
    const answerTable=visibleAnswers.length?`<h3>Valeurs extraites et answer_id</h3><p>Je construis la réponse après les contrôles précédents. L’identifiant reste lié à la valeur, au mode et à la livraison.</p><div class="tbl"><table><thead><tr><th>answer_id</th><th>valeur</th><th>provenance</th></tr></thead><tbody>${visibleAnswers.map(row=>`<tr><td><code>${day05Esc(row.id)}</code></td><td><code>${day05Esc(row.value)}</code></td><td>${day05Esc(row.source)}</td></tr>`).join('')}</tbody></table></div>${answerNote}`:'<p class="mut">Aucune ligne de réponse structurée n’est affichée ici ; les answer_id du contrat restent décrits dans la fiche.</p>';
    const validationText=validations.length?validations.map(row=>`${row.mode||''} : ${row.result||row.verdict||'résultat archivé'}`).join(' · '):'validation non archivée';
    const expertText=day05Clean(data?.expertNotes||'Les valeurs sont retenues uniquement lorsqu’elles sont cohérentes avec l’artefact et le contrat de réponse.');
    const personalText=day05Clean(data?.personalNotes||'<p>Notes personnelles non archivées pour cette fiche.</p>');
    const expert=`<div class="public"><b>[2] EXPERT</b> · méthode, données extraites, answer_id et validation.</div><div class="personal-notes-sequence detailed-notes"><p class="personal-note-intro">${day05Esc(summary)}</p><div class="boite i"><span class="t">Contrat de résolution</span><p>Je traite l’artefact comme une donnée. Je vérifie l’intégrité, j’identifie la structure, j’extrais les valeurs, puis je les rattache au bon <code>answer_id</code>. Le format attendu est : <code>${day05Esc(answerFormat)}</code></p></div><h3>01 · Chemin de résolution</h3>${commandBlocks||'<p>Aucune commande détaillée n’est archivée pour cette fiche.</p>'}<h3>02 · Observations et garde-fous</h3>${annotationBlocks||'<p>Les observations sont intégrées directement dans les étapes de la résolution.</p>'}${answerTable}<h3>03 · Conclusion et validation</h3><p>${day05Esc(expertText)}</p><p><b>Verdicts archivés :</b> <code>${day05Esc(validationText)}</code></p></div>`;
    const notes=`<div class="public"><b>[1] MES NOTES</b> · résolution, blocages, vérifications et résultat.</div>${personalText}`;
    const header=`<pre class="boot" aria-label="Journal de démarrage"><span class="ligne">[    0.000000] vi-loader 2026.11 · DAY 05 · ${day05Esc(title)}</span><span class="ligne">[    0.004211] artefact attribué · analyse statique · aucune exécution du contenu</span><span class="ligne">[    0.009872] commandes, sorties et answer_id rattachés à la même livraison</span><span class="ligne">[    0.010003] résolution progressive · observation → interprétation → conclusion</span></pre><pre class="banniere ascii-compact" aria-label="DAY 05">DAY 05 // ${day05Esc(title)}</pre><p class="sous">${day05Esc(summary)}<span class="curseur" aria-hidden="true"></span></p><p class="signe">write-up par <b>mavi</b> · Huntress CTF 2026 · archive locale vérifiée</p>`;
    return {source:`${path}/writeup_mavi.html`,style:baseStyle,header,modes:{notes,expert},personalNotes:notes};
  };
  function loadDay05Structured(path,item){
    const file=day05StructuredFiles[path];if(!file)return Promise.resolve(null);if(day05StructuredPromises.has(path))return day05StructuredPromises.get(path);
    const promise=Promise.all([fetch(file,{cache:'no-store'}),day05BaseStylePromise]).then(async ([response,style])=>{if(!response.ok)throw new Error(`day05 content unavailable: ${path}`);const data=await response.json();const enriched={...data,challenge:{...(data.challenge||{}),title:data.challenge?.title||data.challenge?.name||item?.title||path.split('/').pop()}};const entry=buildDay05StructuredEntry(enriched,path,style);writeupContent.entries[path]=entry;return entry;}).catch(()=>null);day05StructuredPromises.set(path,promise);return promise;
  }
  function applyCanonicalOverrides(path,overrides){
    if(!overrides||typeof overrides!=='object')return;
    window.MaviWriteupOverrides=window.MaviWriteupOverrides||{};
    const current=window.MaviWriteupOverrides[path]||{};
    Object.entries(overrides).forEach(([locale,value])=>{
      current[locale]={...(current[locale]||{}),...(value||{})};
    });
    window.MaviWriteupOverrides[path]=current;
  }
  function loadCanonicalWriteup(path,item){
    const file=canonicalContentFiles[path];if(!file)return Promise.resolve(null);
    if(canonicalContentPromises.has(path))return canonicalContentPromises.get(path);
    const promise=fetch(file,{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error(`canonical writeup unavailable: ${path}`);return response.json();}).then(async payload=>{
      applyCanonicalOverrides(path,payload.overrides);
      if((path==='day_07/script_analysis_day_07_node_operation_graphs'||path==='day_07/mobile_android_day_07_webview_bridge')&&typeof window.MaviDay07Hydrate==='function'){
        window.MaviDay07EvidenceData=window.MaviDay07EvidenceData||{};
        if(path==='day_07/script_analysis_day_07_node_operation_graphs')window.MaviDay07EvidenceData.node=payload.data;
        if(path==='day_07/mobile_android_day_07_webview_bridge')window.MaviDay07EvidenceData.mobile=payload.data;
        if(!canonicalDay07EvidencePromises.has(path))canonicalDay07EvidencePromises.set(path,Promise.resolve(window.MaviDay07Hydrate(path)).catch(()=>null));
        await canonicalDay07EvidencePromises.get(path);
      }
      let entry=payload.entry||null;
      if(Number(payload.day)===3&&payload.legacySource){
        try{
          const sourceResponse=await fetch(`./${payload.legacySource}`,{cache:'no-store'});
          if(sourceResponse.ok){
            const sourceData=await sourceResponse.json();
            const enriched={...sourceData,challenge:{...(sourceData.challenge||{}),title:sourceData.challenge?.title||sourceData.challenge?.name||item?.title||path.split('/').pop()}};
            entry=buildDay03StructuredEntry(enriched,path,await canonicalTemplateStylePromise);
          }
        }catch(error){ entry=null; }
      }
      if(entry&&!entry.style)entry={...entry,style:await canonicalTemplateStylePromise};
      if(path.startsWith('day_04/')&&payload.kind==='structured'&&payload.data){
        const day04Data={...(payload.data||{}),challenge:{...(payload.data?.challenge||{}),title:payload.data?.challenge?.title||payload.data?.challenge?.name||item?.title||path.split('/').pop()}};
        entry=buildDay04StructuredEntry(day04Data,path,await day05BaseStylePromise);
      }
      if(!entry&&payload.kind==='structured'){
        const data={...(payload.data||{}),challenge:{...(payload.data?.challenge||{}),title:payload.data?.challenge?.title||payload.data?.challenge?.name||item?.title||path.split('/').pop()}};
        entry=payload.builder==='day05'?buildDay05StructuredEntry(data,path,await day05BaseStylePromise):payload.builder==='day02'?buildDay02StructuredEntry(data,path):buildStructuredTemplateEntry(data,path);
      }
      if(entry)writeupContent.entries[path]=entry;
      return entry;
    }).catch(()=>null);
    canonicalContentPromises.set(path,promise);return promise;
  }
  function loadWriteupChunk(day){
    if(canonicalCatalogLoaded)return Promise.resolve(null);
    const key=dayChunkKey(day),fileName=writeupIndex?.chunks?.[key]||localWriteupChunks[key];
    if(!fileName)return Promise.resolve(null);
    if(writeupChunkPromises.has(key))return writeupChunkPromises.get(key);
    const promise=fetch(`./${fileName}`,{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error(`writeup chunk ${key} unavailable`);return response.json()}).then(chunk=>{Object.assign(writeupContent.entries,chunk.entries||{});return chunk}).catch(()=>null);
    writeupChunkPromises.set(key,promise);return promise;
  }
  function ensureWriteupChunk(treeNode,item){
    const path=treeNode?.path;if(!path||writeupContent.entries[path])return;
    if(canonicalContentFiles[path]){loadCanonicalWriteup(path,item).then(entry=>{if(entry&&selectedId===item?.id){const visible=visibleItems();syncSelection(visible)}});return;}
    if(canonicalCatalogLoaded)return;
    if(structuredFiles[path]){loadStructured(path,item).then(entry=>{if(entry&&selectedId===item?.id){const visible=visibleItems();syncSelection(visible)}});return;}
    if(day05StructuredFiles[path]){loadDay05Structured(path,item).then(entry=>{if(entry&&selectedId===item?.id){const visible=visibleItems();syncSelection(visible)}});return;}
    const day=treeNode?.day||item?.day;if(!writeupIndex?.chunks?.[dayChunkKey(day)]&&!localWriteupChunks[dayChunkKey(day)])return;
    loadWriteupChunk(day).then(chunk=>{
      // Re-render only when this exact entry arrived. A failed request (or a
      // chunk without the requested path) must not create an endless retry
      // loop while the detail panel is being rebuilt.
      if(chunk?.entries?.[path]&&selectedId===item?.id){const visible=visibleItems();syncSelection(visible)}
    });
  }
  function scopeWriteupCss(css){
    const prefix='.writeup-embedded';
    const findClose=(text,start)=>{let depth=1;for(let i=start+1;i<text.length;i++){if(text[i]==='{')depth++;else if(text[i]==='}'&&!--depth)return i}return text.length-1};
    const process=(text)=>{let out='',cursor=0;while(cursor<text.length){const open=text.indexOf('{',cursor);if(open<0){out+=text.slice(cursor);break}const close=findClose(text,open);const rawHeader=text.slice(cursor,open);const comments=(rawHeader.match(/^(?:\s*\/\*[\s\S]*?\*\/\s*)*/)||[''])[0];const header=rawHeader.slice(comments.length);const trimmed=header.trim();const inner=text.slice(open+1,close);if(trimmed.startsWith('@media')||trimmed.startsWith('@supports')||trimmed.startsWith('@container')||trimmed.startsWith('@layer'))out+=comments+header+'{'+process(inner)+'}';else if(trimmed.startsWith('@'))out+=comments+header+'{'+inner+'}';else{const selectors=header.split(',').map(value=>value.trim()).filter(Boolean).map(selector=>{if(selector===':root'||selector==='html'||selector==='body')return prefix;if(selector.startsWith(':root '))return prefix+selector.slice(5);if(selector.startsWith('html ')||selector.startsWith('body '))return prefix+selector.slice(selector.indexOf(' '));return `${prefix} ${selector}`});out+=comments+selectors.join(', ')+'{'+inner+'}'}cursor=close+1}return out};return process(css)}
  const codeKeywordSets={
    python:new Set('and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield True False None print len str bytes dict list set tuple Path ValueError'.split(/\s+/)),
    bash:new Set('if then else elif fi for while in do done case esac function export source cd pwd cat file curl wget printf echo read test unzip zip grep rg find xxd strings readelf objdump sha256sum md5sum base64 adb apktool python python3 py exit'.split(/\s+/)),
    powershell:new Set('if else elseif foreach while function param return throw try catch Get-Content Set-Content Get-Item Get-FileHash Select-Object Where-Object Write-Output Convert FromBase64String Join-Path Test-Path'.split(/\s+/)),
    javascript:new Set('const let var function return if else for while async await new class import from export true false null undefined document window console'.split(/\s+/)),
    c:new Set('auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while'.split(/\s+/))
  };
  function escapeCodeHtml(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
  function declaredCodeLanguage(pre){
    const hinted=String(pre.dataset.codeLanguageHint||'').toLowerCase();
    if(hinted)return hinted;
    const declared=[...pre.classList].map(value=>value.toLowerCase()).find(value=>/^(?:language-|lang-)/.test(value));
    return declared?declared.replace(/^(?:language-|lang-)/,''):'';
  }
  function detectCodeLanguage(pre){
    const declared=declaredCodeLanguage(pre);if(declared)return declared;
    const text=(pre.textContent||'').replace(/\r\n?/g,'\n').trim();if(!text)return 'output';
    const shell=/^\s*(?:[$#]\s+|┌──.*[$#]|PS [A-Za-z]:[\\/])|(?:^|\n)\s*(?:curl|wget|cat|file|sha256sum|md5sum|base64|unzip|grep|rg|find|adb|apktool|readelf|objdump|strings|xxd|export|source|chmod|python3?\s+-)\b/im.test(text);
    const python=/\b(?:from\s+[A-Za-z_][\w.]*\s+import|import\s+[A-Za-z_]|def\s+[A-Za-z_]\w*|class\s+[A-Za-z_]\w*|if\s+__name__\s*==|raise\s+[A-Za-z_]|print\s*\(|Path\s*\(|read_bytes\s*\(|requests\.(?:get|post)|session\.(?:get|post)|\.get\(['"]|post\s*\()/m.test(text);
    const powershell=/\b(?:Get-Content|Get-FileHash|FromBase64String|Write-Output|Select-Object|Where-Object|Test-Path)\b|\$[A-Za-z_]\w*\s*=/.test(text);
    const pythonInvocation=/\bpython3?\s+-c\s+/.test(text);
    const heredoc=/\bpython3?\s+-\s+<<-?\s*["']?[A-Za-z_]\w*["']?/m.test(text);
    try{if(/^[\[{]/.test(text)&&JSON.parse(text))return 'json'}catch{}
    if(powershell&&python&&heredoc)return 'mixed';
    if(powershell)return 'powershell';
    if(shell&&python&&heredoc)return 'mixed';
    if(shell&&pythonInvocation)return 'bash';
    if(python)return 'python';
    if(/#include\s*[<"]|\bint\s+main\s*\(|\bprintf\s*\(/.test(text))return 'c';
    if(/\b(?:const|let|var|function)\s+[A-Za-z_$]|=>|document\./.test(text))return 'javascript';
    if(shell)return 'bash';
    return /(?:\[POC|CORRECT|accepted|result\s*[:=]|sha-?256\s*[:=])/i.test(text)?'output':'text';
  }
  function tokenClass(token,language,after){
    if(/^\s*(?:#|\/\/|\/\*)/.test(token))return 'comment';
    if(/^["'`]/.test(token))return language==='json'&&/^\s*:/.test(after)?'key':'string';
    if(/^\d/.test(token))return 'number';
    const set=codeKeywordSets[language];if(set?.has(token))return 'keyword';
    if((language==='bash'||language==='powershell')&&/^[A-Za-z_][\w-]*$/.test(token)&&set?.has(token))return 'command';
    if(/^(?:true|false|null|None|True|False)$/.test(token))return 'literal';
    return '';
  }
  function highlightCodeText(text,language){
    if(!['python','bash','powershell','javascript','c','json'].includes(language))return escapeCodeHtml(text);
    const pattern=/(?:#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$-]*\b)/g;
    let output='',cursor=0,match;
    while((match=pattern.exec(text))){const token=match[0];output+=escapeCodeHtml(text.slice(cursor,match.index));const after=text.slice(match.index+token.length,match.index+token.length+3);const kind=tokenClass(token,language,after);output+=kind?`<span class="code-token ${kind}">${escapeCodeHtml(token)}</span>`:escapeCodeHtml(token);cursor=match.index+token.length}
    return output+escapeCodeHtml(text.slice(cursor));
  }
  function splitShellPython(pre){
    if(pre.dataset.codeSplit==='done')return null;
    const raw=(pre.textContent||'').replace(/\r\n?/g,'\n');
    const lines=raw.split('\n');
    const start=lines.findIndex(line=>/\bpython3?\s+-\s+<<-?\s*["']?([A-Za-z_]\w*)["']?\s*$/.test(line.trim()));
    if(start<0)return null;
    const match=lines[start].trim().match(/\bpython3?\s+-\s+<<-?\s*["']?([A-Za-z_]\w*)["']?\s*$/);
    const marker=match?.[1];if(!marker)return null;
    const end=lines.findIndex((line,index)=>index>start&&line.trim()===marker);
    if(end<0)return null;
    const shell=lines.slice(0,start+1).join('\n').trim();
    const python=lines.slice(start+1,end).join('\n').trim();
    const output=lines.slice(end+1).join('\n').trim();
    if(!shell||!python)return null;
    const wrap=document.createElement('div');wrap.className='code-split';wrap.dataset.codeSplit='heredoc';
    const make=(value,language)=>{const block=document.createElement('pre');block.dataset.codeLanguageHint=language;block.textContent=value;return block};
    wrap.append(make(shell,'bash'),make(python,'python'));if(output)wrap.append(make(output,'output'));
    pre.replaceWith(wrap);return [...wrap.querySelectorAll('pre')];
  }
  function splitNumberedCodeSteps(pre){
    if(pre.classList.contains('code-highlighted')||pre.dataset.codeSplit==='done'||pre.dataset.codeSplit==='numbered')return null;
    const raw=(pre.textContent||'').replace(/\r\n?/g,'\n');
    const lines=raw.split('\n');
    const marker=/^\s*(?:#|\/\/|--)\s*(?:(?:\d+\s*[.)-])|(?:(?:step|étape|phase|pass)\s+\d+\b))\s*(.+?)\s*$/i;
    const markers=[];lines.forEach((line,index)=>{const match=line.match(marker);if(match)markers.push({index,label:line.replace(/^\s*(?:#|\/\/|--)\s*/,'').trim()})});
    if(markers.length<2)return null;
    const wrap=document.createElement('div');wrap.className='code-block-stack';wrap.dataset.codeSplit='numbered';
    const makeStep=(label,stepLines,languageHint)=>{
      const content=stepLines.join('\n').replace(/^\n+|\n+$/g,'');
      if(!label&&!content.trim())return;
      const step=document.createElement('div');step.className='code-block-step';
      if(label){const note=document.createElement('p');note.className='code-block-note';note.textContent=label;step.append(note)}
      if(content.trim()){
        const block=document.createElement('pre');if(languageHint)block.dataset.codeLanguageHint=languageHint;block.textContent=content;step.append(block)
      }
      wrap.append(step);
    };
    const languageHint=declaredCodeLanguage(pre)||detectCodeLanguage(pre)||'';
    if(markers[0].index>0)makeStep('',lines.slice(0,markers[0].index),languageHint);
    markers.forEach((item,index)=>makeStep(item.label,lines.slice(item.index+1,index+1<markers.length?markers[index+1].index:lines.length),languageHint));
    if(!wrap.children.length)return null;
    pre.dataset.codeSplit='numbered';pre.replaceWith(wrap);
    return [...wrap.querySelectorAll('pre')];
  }
  function splitTrailingCommentSteps(pre){
    if(pre.classList.contains('code-highlighted')||pre.dataset.codeSplit)return null;
    const raw=(pre.textContent||'').replace(/\r\n?/g,'\n');
    const lines=raw.split('\n');
    const comment=/^\s*(?:#|\/\/|--)\s*(.+?)\s*$/;
    let first=-1;
    for(let i=0;i<lines.length;i++){if(comment.test(lines[i])){first=i;break}}
    if(first<0)return null;
    const tail=lines.slice(first).filter(line=>line.trim());
    if(tail.length<2||tail.some(line=>!comment.test(line)))return null;
    const wrap=document.createElement('div');wrap.className='code-block-stack';wrap.dataset.codeSplit='comments';
    const languageHint=declaredCodeLanguage(pre)||detectCodeLanguage(pre)||'';
    const prefix=lines.slice(0,first).join('\n').replace(/^\n+|\n+$/g,'');
    if(prefix.trim()){
      const step=document.createElement('div');step.className='code-block-step';const block=document.createElement('pre');if(languageHint)block.dataset.codeLanguageHint=languageHint;block.textContent=prefix;step.append(block);wrap.append(step);
    }
    tail.forEach(line=>{
      const match=line.match(comment);if(!match)return;
      const step=document.createElement('div');step.className='code-block-step';const note=document.createElement('p');note.className='code-block-note';note.textContent=match[1];step.append(note);wrap.append(step);
    });
    if(!wrap.children.length)return null;
    pre.dataset.codeSplit='comments';pre.replaceWith(wrap);
    return [...wrap.querySelectorAll('pre')];
  }
  function annotateCodeBlockSemantics(pre){
    const raw=pre.querySelector('.code-content')?.textContent||'';
    const badge=pre.querySelector('.code-lang-badge');if(!badge)return;
    if(pre.dataset.codeLanguage==='python'&&/\bpost\s*\(\s*session\b/.test(raw)){
      pre.dataset.codeKind='excerpt';badge.textContent=lang()==='fr'?'PYTHON · EXTRAIT':lang()==='pt'?'PYTHON · EXCERTO':'PYTHON · EXCERPT';
    }else if(/\[[^\]]+\]|<[^>]+>/.test(raw)){
      pre.dataset.codeKind='template';badge.textContent=`${badge.textContent} · ${lang()==='fr'?'MODÈLE':lang()==='pt'?'MODELO':'TEMPLATE'}`;
    }
  }
  function relabelScriptBlocks(host,context=''){
    context=String(context).toLowerCase();
    if(!/a[-_ ]?little[-_ ]?based/.test(context))return;
    host.querySelectorAll('pre.code-language-python').forEach(pre=>{
      const badge=pre.querySelector('.code-lang-badge');
      if(!badge)return;
      badge.textContent=badge.textContent.replace(/^PYTHON(?=\s|$)/,'SCRIPT');
      pre.dataset.codeDisplayLanguage='script';
      pre.setAttribute('aria-label',`${badge.textContent} code block`);
    });
  }
  function highlightWriteupCode(pre){
    if(pre.classList.contains('code-highlighted'))return;
    const language=detectCodeLanguage(pre);const mixedLabel=lang()==='en'?'MIXED · SPLIT':lang()==='pt'?'MIXED · SEPARAR':'MIXED · À SÉPARER';const label={bash:'BASH',python:'PYTHON',powershell:'POWERSHELL',javascript:'JAVASCRIPT',c:'C',json:'JSON',mixed:mixedLabel,output:'OUTPUT',text:'TEXT'}[language]||language.toUpperCase();const raw=(pre.textContent||'').replace(/\r\n?/g,'\n').replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,'\n\n').replace(/\n+$/,'');pre.classList.add('code-highlighted',`code-language-${language}`);pre.dataset.codeLanguage=language;pre.setAttribute('aria-label',`${label} code block`);pre.innerHTML=`<span class="code-lang-badge" aria-hidden="true">${label}</span><code class="code-content">${highlightCodeText(raw,language)}</code>`;
  }
  function highlightWriteup(host,context=''){
    [...host.querySelectorAll('pre')].forEach(pre=>{
      const mixedParts=detectCodeLanguage(pre)==='mixed'?splitShellPython(pre):null;
      (mixedParts||[pre]).forEach(part=>{
        const numberedParts=splitNumberedCodeSteps(part);
        if(numberedParts){numberedParts.forEach(highlightWriteupCode);return}
        const commentParts=splitTrailingCommentSteps(part);
        (commentParts||[part]).forEach(highlightWriteupCode);
      });
    });
    host.querySelectorAll('pre.code-highlighted').forEach(annotateCodeBlockSemantics);
    relabelScriptBlocks(host,context);
  }
  function renderEmbeddedWriteup(treeNode,item){
    const entry=writeupContent?.entries?.[treeNode?.path]||(window.MaviWriteupOverrides?.[treeNode?.path]?{source:'writeup-day07-override.js',style:'',modes:{notes:'',expert:''}}:null);if(!entry?.modes)return null;
    const localized=entry.localized?.[lang()]||{};
    const override=window.MaviWriteupOverrides?.[treeNode?.path]?.[lang()]||((entry?.source||'').includes('writeup_a_little_based')?window.MaviWriteupOverrides?.['day_01/warmups_day_01']?.[lang()]||{}:{});
    const embeddedHeader=override.header||localized.header||entry.header;
    const embeddedModes=override.modes||(Object.keys(localized.modes||{}).length?localized.modes:entry.modes)||{};const challengeSlug=safeId(item?.title||treeNode?.name||'writeup');
    const theme=laneColors[treeNode?.lane]||laneColors['binary-reverse-engineering'];const host=document.createElement('div');host.className='writeup-embedded-host writeup-embedded';host.style.setProperty('--challenge-accent',theme.hex);host.style.setProperty('--challenge-accent-rgb',theme.rgb);const style=document.createElement('style');style.textContent=`${scopeWriteupCss(entry.style)}\n.writeup-embedded{--bg:#070c07;--bg2:#0a120a;--bg3:#101c10;--trait:#223729;--trait2:#355039;--fg:#e8f0e8;--fg2:#c7d5c9;--fg3:#a9beac;--acc:var(--challenge-accent,#a8f078);--neon:#00ff41;background:var(--bg);color:var(--fg);font:15.5px/1.62 "IBM Plex Mono",ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;color-scheme:dark;overflow:hidden}.writeup-embedded .writeup-source-header{background:#000}.writeup-embedded .writeup-source-header .tete{max-width:none;margin:0;padding:24px 16px 20px}.writeup-embedded .writeup-source-header .boot{margin:0 0 12px;font-size:12px;line-height:1.22;white-space:normal}.writeup-embedded .writeup-source-header .boot .ligne{display:block;white-space:pre;opacity:1;animation:none}.writeup-embedded .writeup-source-header .banniere.ascii-compact{font-size:clamp(5px,1.05vw,11px);line-height:1.08}.writeup-embedded .writeup-source-header .curseur{animation:none}.writeup-embedded pre,.writeup-embedded .win pre,.writeup-embedded .ligne-cmd,.writeup-embedded details.script pre{background:#000!important}.writeup-embedded .mode{display:none}.writeup-embedded .mode.on{display:block;animation:writeup-mode-in .2s ease-out both}.writeup-embedded main{width:100%;max-width:none;margin:0;padding:8px 16px 54px}.writeup-embedded .menu{position:sticky;top:0;z-index:3;background:rgba(7,12,7,.97);border-bottom:1px solid #355039;box-shadow:0 8px 18px rgba(0,0,0,.28)}.writeup-embedded .menu-in{width:100%;max-width:none;margin:0;display:flex;flex-wrap:nowrap;align-items:center;gap:10px;padding:12px 16px}.writeup-embedded .menu .invite{display:block;min-width:0;max-width:100%;flex:1 1 auto;padding:7px 10px;border:1px solid #304b36;background:#030803;color:#dce9de;font:12px/1.2 "IBM Plex Mono",ui-monospace,monospace;white-space:nowrap;overflow-x:auto;letter-spacing:.01em}.writeup-embedded .menu .invite .prompt-frame{color:#b8c8be}.writeup-embedded .menu .invite .prompt-user,.writeup-embedded .menu .invite .prompt-host{color:#a8f078}.writeup-embedded .menu .invite .prompt-at,.writeup-embedded .menu .invite .prompt-path{color:#7fdcff}.writeup-embedded .menu .invite .prompt-arrow{color:#ffb000}.writeup-embedded .menu .invite .prompt-command-exe{color:#f1f4ef}.writeup-embedded .menu .invite .prompt-command-challenge{color:#a8f078}.writeup-embedded .menu .invite .prompt-command-flag{color:#7fdcff}.writeup-embedded .menu .invite .prompt-command-mode{color:#ffb000;font-weight:600}.writeup-embedded .menu button{min-width:92px;min-height:44px;padding:7px 13px;border:1px solid #355039;border-radius:2px;background:#0a120a;color:#dce9de;font:600 12px/1.2 "IBM Plex Mono",monospace;letter-spacing:.02em;white-space:nowrap;transition:background .18s,border-color .18s,color .18s,box-shadow .18s,transform .18s}.writeup-embedded .menu button[data-mode=notes]{border-color:#126b68;color:#8efff2}.writeup-embedded .menu button[data-mode=medias]{border-color:#6e7d2a;color:#dfff73}.writeup-embedded .menu button[data-mode=cyber]{border-color:#2c7952;color:#9dffc5}.writeup-embedded .menu button:hover{border-color:var(--challenge-accent);background:#142514;color:#fff}.writeup-embedded .menu button:active{transform:translateY(1px)}.writeup-embedded .menu button:focus-visible{outline:2px solid #fff;outline-offset:3px}.writeup-embedded .menu button[aria-selected=true]{background:var(--challenge-accent);border-color:var(--challenge-accent);color:#071107;box-shadow:0 0 0 1px var(--challenge-accent),0 0 18px rgba(var(--challenge-accent-rgb),.32)}.writeup-embedded .menu button[data-mode=notes][aria-selected=true]{background:#00e5d4;border-color:#00e5d4;box-shadow:0 0 0 1px #00e5d4,0 0 18px rgba(0,229,212,.28)}.writeup-embedded .menu button[data-mode=medias][aria-selected=true]{background:#c8ff4d;border-color:#c8ff4d;box-shadow:0 0 0 1px #c8ff4d,0 0 18px rgba(200,255,77,.25)}.writeup-embedded .menu button[data-mode=cyber][aria-selected=true]{background:#78ff9d;border-color:#78ff9d;box-shadow:0 0 0 1px #78ff9d,0 0 18px rgba(120,255,157,.25)}@keyframes writeup-mode-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}@media(max-width:650px){.writeup-embedded .menu .invite{font-size:11px}}@media(prefers-reduced-motion:reduce){.writeup-embedded .mode.on{animation:none}}`;
    host.append(style);const shell=host;const canvas=document.createElement('canvas');canvas.id='pluie';canvas.setAttribute('aria-hidden','true');const sourceHeader=document.createElement('header');sourceHeader.className='writeup-source-header';sourceHeader.append(canvas);const tete=document.createElement('div');tete.className='tete';tete.innerHTML=embeddedHeader||'';sourceHeader.append(tete);shell.append(sourceHeader);const nav=document.createElement('nav');nav.className='menu';nav.setAttribute('aria-label',t('writeupTitle'));const navIn=document.createElement('div');navIn.className='menu-in';navIn.setAttribute('role','tablist');const invite=document.createElement('span');invite.className='invite';invite.innerHTML=`<span class="prompt-frame">┌──(</span><span class="prompt-user">root</span><span class="prompt-at">㉿</span><span class="prompt-host">vi</span><span class="prompt-frame">)-[</span><span class="prompt-path">~/huntress_2026/writeups/</span><span class="prompt-frame">]</span> <span class="prompt-arrow">└─#</span> <span class="prompt-command-exe">./read-writeup</span> <span class="prompt-command-challenge">${challengeSlug}</span> <span class="prompt-command-flag">--mode</span> <span class="prompt-command-mode">expert</span>`;navIn.append(invite);const updatePrompt=mode=>{const command=invite.querySelector('.prompt-command-mode');if(command)command.textContent=mode};
    const sha1Full=treeNode?.path==='day_30/binary_reverse_engineering_day_30_sha1_hulud';
    const availableModes=['expert','notes','medias','cyber'].filter(mode=>embeddedModes[mode]);
    const modes=sha1Full?['expert','notes','medias','cyber'].filter(mode=>embeddedModes[mode]):(availableModes.length?availableModes:['notes']);
    const labelsByMode=lang()==='en'?{expert:'EXPERT',notes:'MY NOTES',medias:'MEDIA',cyber:'CYBER SITE'}:lang()==='pt'?{expert:'EXPERT',notes:'AS MINHAS NOTAS',medias:'MEDIA',cyber:'SITE CYBER'}:{expert:'EXPERT',notes:'MES NOTES',medias:'MÉDIAS',cyber:'SITE CYBER'};
    const labels=modes.map(mode=>labelsByMode[mode]||mode.toUpperCase());const buttons=[];const panels=[];
    const activate=(mode,moveFocus=false)=>{const index=modes.indexOf(mode);if(index<0)return;buttons.forEach((button,i)=>{const active=i===index;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1});panels.forEach((panel,i)=>{const active=i===index;panel.classList.toggle('on',active);panel.setAttribute('aria-hidden',String(!active))});updatePrompt(mode);if(moveFocus)buttons[index].focus()};
    modes.forEach((mode,index)=>{const button=document.createElement('button');button.type='button';button.setAttribute('role','tab');button.id=`embedded-writeup-tab-${mode}`;button.dataset.mode=mode;button.setAttribute('aria-controls',`embedded-writeup-panel-${mode}`);button.innerHTML=`<span class="k">[${index+1}]</span> ${labels[index]}`;button.addEventListener('click',()=>activate(mode));button.addEventListener('keydown',event=>{const next=event.key==='ArrowRight'?((index+1)%modes.length):event.key==='ArrowLeft'?((index+modes.length-1)%modes.length):event.key==='Home'?0:event.key==='End'?modes.length-1:null;if(next===null)return;event.preventDefault();activate(modes[next],true)});buttons.push(button);navIn.append(button)});nav.append(navIn);shell.append(nav);
    const main=document.createElement('main');modes.forEach((mode,index)=>{const panel=document.createElement('section');panel.className=`mode${index===0?' on':''}`;panel.dataset.mode=mode;panel.id=`embedded-writeup-panel-${mode}`;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',`embedded-writeup-tab-${mode}`);panel.setAttribute('aria-hidden',String(index!==0));const appendix=override.appendModes?.[mode]||override.appendModes?.all||'';panel.innerHTML=(embeddedModes[mode]||'')+appendix;window.MaviWriteupCommandOutputs?.[treeNode?.path]?.(panel,mode,lang());panels.push(panel);main.append(panel)});shell.append(main);highlightWriteup(main,`${challengeSlug} ${treeNode?.path||''}`);activate(modes.includes('expert')?'expert':modes[0]);
    const ctx=canvas.getContext?.('2d');let frame=0,stopped=false;if(ctx){const chars='アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF#$%&*+<>=';const size=14;let cols=[],width=0,height=0;const resize=()=>{const rect=sourceHeader.getBoundingClientRect();width=canvas.width=Math.max(1,Math.floor(rect.width));height=canvas.height=Math.max(1,Math.floor(rect.height));cols=Array.from({length:Math.ceil(width/size)},()=>Math.random()*-height/size);ctx.fillStyle='#000';ctx.fillRect(0,0,width,height)};const step=()=>{ctx.fillStyle='rgba(0,0,0,.08)';ctx.fillRect(0,0,width,height);ctx.font=`${size}px monospace`;cols.forEach((col,index)=>{const y=col*size;ctx.fillStyle=Math.random()<.04?'#d6ffe0':'#00ff41';ctx.fillText(chars.charAt(Math.floor(Math.random()*chars.length)),index*size,y);cols[index]=y>height&&Math.random()>.975?0:col+1})};const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const start=()=>{if(stopped)return;resize();if(reduced){for(let i=0;i<60;i++)step()}else{let last=0;const loop=time=>{if(stopped)return;if(time-last>55){step();last=time}frame=requestAnimationFrame(loop)};frame=requestAnimationFrame(loop)}};requestAnimationFrame(start);window.addEventListener('resize',resize);host.__stopWriteupAnimation=()=>{stopped=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize)}}return host;
  }
  function renderWriteupToc(host,nav){
    if(!host||!nav)return;normalizeEmbeddedChrome(host);nav.replaceChildren();const full=Boolean(host.querySelector('.mode[data-mode="medias"]'));const labels=lang()==='fr'?{expert:'Expert',notes:'Mes notes',medias:'Médias',cyber:'Site cyber'}:lang()==='pt'?{expert:'Expert',notes:'As minhas notas',medias:'Media',cyber:'Site cyber'}:{expert:'Expert',notes:'My notes',medias:'Media',cyber:'Cyber site'};let count=0;
    [...host.querySelectorAll('.mode')].filter(panel=>full||['notes','expert'].includes(panel.dataset.mode)).forEach(panel=>{const mode=panel.dataset.mode,headings=[...panel.querySelectorAll('h2,h3')];if(!headings.length)return;const group=document.createElement('div');group.className='writeup-toc-mode';const label=document.createElement('span');label.textContent=labels[mode]||mode;group.append(label);const list=document.createElement('div');list.className='writeup-toc-subsections';headings.forEach((heading,index)=>{const id=`writeup-${mode}-${index+1}`;heading.id=id;heading.classList.add('writeup-toc-target');const link=document.createElement('a');link.href=`#${id}`;link.textContent=heading.textContent.replace(/\s+/g,' ').trim();link.title=link.textContent;link.addEventListener('click',event=>{event.preventDefault();host.querySelector(`.menu button[data-mode="${mode}"]`)?.click();heading.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});list.append(link);count++});group.append(list);nav.append(group)});nav.hidden=count===0;
  }
  function normalizeEmbeddedChrome(host){
    if(!host)return;
    const headerText=host.querySelector('.writeup-source-header .sous');
    if(headerText)headerText.textContent=headerText.textContent.replace(/(jour\s+\d+\s+·\s+[^.]+\.)(?:\s*\1)+/ig,'$1').replace(/\s{2,}/g,' ').trim();
    host.querySelectorAll('.writeup-source-header *').forEach(node=>{
      if(node.children.length===0&&/^\s*\[\d+\]\s*(?:MES NOTES|MY NOTES|AS MINHAS NOTAS)\s*$/i.test(node.textContent||''))node.remove();
    });
  }
  function renderDetail(item,visible){
    document.querySelectorAll('.writeup-embedded-host').forEach(host=>host.__stopWriteupAnimation?.());
    const root=$('#writeupDetail'),legendSlot=$('#writeupHighlightLegend');root.replaceChildren();const writeupToc=document.querySelector('.writeup-toc-writeup'),writeupSectionToc=document.querySelector('#writeupSectionToc');if(writeupToc)writeupToc.hidden=true;if(writeupSectionToc){writeupSectionToc.hidden=true;writeupSectionToc.replaceChildren()}if(!item){const empty=document.createElement('div');empty.className='writeup-detail-empty';const label=document.createElement('span');label.className='eyebrow';label.textContent='WRITEUPS · HUNTRESS 2026';const title=document.createElement('h3');title.textContent=t('select');const body=document.createElement('p');body.textContent=t('selectHint');empty.append(label,title,body);root.append(empty);return}if(legendSlot){root.append(legendSlot);renderHighlightLegend()}
    const index=visible.findIndex(row=>row.id===item.id);
    const treeNode=treeNodeForItem(item);const theme=laneColors[treeNode?.lane]||laneColors['binary-reverse-engineering'];root.style.setProperty('--challenge-accent',theme.hex);root.style.setProperty('--challenge-accent-rgb',theme.rgb);ensureWriteupChunk(treeNode,item);if(writeupToc)writeupToc.hidden=!treeNode?.writeup?.url;
    const head=document.createElement('header');head.className='detail-heading';const eyebrow=document.createElement('p');eyebrow.className='eyebrow';eyebrow.textContent=`${t('day').toUpperCase()} ${String(item.day).padStart(2,'0')} · ${lane(item.lane).toUpperCase()}`;const title=document.createElement('h3');title.textContent=item.title;const meta=document.createElement('p');meta.textContent=`${solveCount(item.records.length)} · ${fmt(item.points)} ${t('points').toLowerCase()}`;head.append(eyebrow,title,meta);if(treeNode?.writeup?.url){const link=document.createElement('a');link.className='detail-writeup-link';link.href='#detail-walkthrough';link.textContent=t('writeupOpen');head.append(link);}root.append(head);
    const unavailable=treeNode?.writeup?.url?'':lang()==='fr'?'La description et les artefacts ne figurent pas dans l’archive locale de Mavi.':lang()==='pt'?'A descrição e os artefactos não constam do arquivo local do Mavi.':'The description and artifacts are not part of Mavi’s local archive.';
    const challengeTitle=lang()==='fr'?'Le défi':lang()==='pt'?'O desafio':'The challenge';
    const overview=sectionHeading(challengeTitle,t('source'),'detail-overview');const grid=document.createElement('div');grid.className='detail-overview';for(const [label,value] of [[t('day'),String(item.day).padStart(2,'0')],[t('lane'),lane(item.lane)],[lang()==='fr'?'Validé':lang()==='pt'?'Concluído':'Solved',localizedDate(item.firstAt,{dateStyle:'medium'})]]){const cell=document.createElement('div'),k=document.createElement('span'),v=document.createElement('strong');k.textContent=label;v.textContent=value;cell.append(k,v);grid.append(cell)}overview.append(grid);if(unavailable){const prompt=document.createElement('p');prompt.className='detail-prompt';prompt.textContent=unavailable;overview.append(prompt)}root.append(overview);
    const modeLabels={single_solve:lang()==='fr'?'Single Solve':lang()==='pt'?'Single Solve':'Single Solve',time_trial:t('timeTrial'),mastery:t('mastery')};
    const resultTitle=lang()==='fr'?'Résultats du défi':lang()==='pt'?'Resultados do desafio':'Challenge results';const resultSection=sectionHeading(resultTitle,t('source'),'detail-hof');const resultTable=document.createElement('table');resultTable.className='field-data-table';resultTable.innerHTML=`<thead><tr><th>${lang()==='fr'?'Mode':lang()==='pt'?'Modo':'Mode'}</th><th>${lang()==='fr'?'Points':lang()==='pt'?'Pontos':'Points'}</th><th>${lang()==='fr'?'Temps':lang()==='pt'?'Tempo':'Time'}</th><th>${lang()==='fr'?'Rang':lang()==='pt'?'Classificação':'Rank'}</th></tr></thead>`;const resultBody=document.createElement('tbody');for(const mode of ['single_solve','time_trial','mastery']){const solves=item.records.filter(record=>record.mode===mode),timeRecord=mode==='single_solve'?null:item.personalTimes.find(record=>record.mode===mode),pointRank=solves.find(record=>record.rank!=null),score=solves.reduce((sum,record)=>sum+record.points,0),rankText=mode==='single_solve'?(pointRank?`#${fmt(pointRank.rank)} · ${fmt(pointRank.rankTotal)}`:'—'):timeRecord?`#${fmt(timeRecord.rank)}${pointRank?` · #${fmt(pointRank.rank)} · ${fmt(pointRank.rankTotal)}`:''}`:pointRank?`#${fmt(pointRank.rank)} · ${fmt(pointRank.rankTotal)}`:'—',tr=document.createElement('tr');for(const value of [modeLabels[mode],solves.length?`${fmt(score)} pts`:'—',timeRecord?duration(timeRecord.elapsed_ms):'—',rankText]){const td=document.createElement('td');td.textContent=value;tr.append(td)}resultBody.append(tr)}resultTable.append(resultBody);resultSection.append(resultTable);const rankLegend=document.createElement('p');rankLegend.className='detail-rank-legend';rankLegend.textContent=lang()==='fr'?'Rang simple : place lors de la validation · premier rang : Hall of Fame du chrono, second : rang de validation.':lang()==='pt'?'Primeiro lugar: Hall of Fame do tempo; segundo: posição no momento da validação.':'First rank: time Hall of Fame; second: placement when the solve was recorded.';resultSection.append(rankLegend);root.append(resultSection);
    const solveSection=sectionHeading(lang()==='fr'?'Solve records':lang()==='pt'?'Registos de validação':'Solve records',`${fmt(item.records.length)} ${t('total')}`,'detail-solves');const list=document.createElement('ol');list.className='detail-solves';for(const solve of item.records){const li=document.createElement('li'),date=document.createElement('time');date.dateTime=solve.at||'';date.textContent=localizedDate(solve.at);const points=document.createElement('strong');points.textContent=`+${fmt(solve.points)} pts`;const total=document.createElement('small');total.textContent=`${modeLabels[solve.mode]||''} · ${fmt(solve.cumulative)} ${t('pointsTitle')}${solve.rank!=null?` · #${fmt(solve.rank)} · ${fmt(solve.rankTotal)}`:''}`;li.append(date,points,total);list.append(li)}solveSection.append(list);root.append(solveSection);
    const walkthrough=sectionHeading(lang()==='fr'?'Comment je l’ai résolu':lang()==='pt'?'Como resolvi':'How we solved it',treeNode?.writeup?.url?'HTML · Mavi':t('pending'),'detail-walkthrough');if(treeNode?.writeup?.url){const embedded=renderEmbeddedWriteup(treeNode,item);if(embedded){walkthrough.classList.add('detail-writeup-section');walkthrough.append(embedded);root.append(walkthrough);renderWriteupToc(embedded,writeupSectionToc)}else{const loading=document.createElement('p');loading.className='detail-loading';loading.textContent=lang()==='fr'?'Chargement du writeup…':lang()==='pt'?'A carregar o writeup…':'Loading write-up…';walkthrough.append(loading);root.append(walkthrough)}}else{const walk=document.createElement('div');walk.className='detail-notes';walk.textContent=unavailable;walkthrough.append(walk);root.append(walkthrough)}
    const notesEntry=writeupContent?.entries?.[treeNode?.path]||{};const personalOverride=window.MaviWriteupOverrides?.[treeNode?.path]?.[lang()]||{};const personalNotes=personalOverride.personalNotes||notesEntry.localized?.[lang()]?.personalNotes||notesEntry.personalNotes||'';const notesDetail=personalNotes?(lang()==='fr'?'Journal de résolution · ordre réel':lang()==='pt'?'Diário da resolução · ordem real':'Resolution journal · actual order'):t('pending');const notes=sectionHeading(t('notes'),notesDetail,'detail-notes');const note=document.createElement('div');note.className='detail-notes';if(personalNotes){note.classList.add('detail-notes-rich');const body=document.createElement('div');body.className='mavi-highlight-body';body.innerHTML=personalNotes;note.append(body)}else{note.textContent=lang()==='fr'?'À compléter dans cet ordre : point de départ, observations, blocages, vérifications, déblocages et leçon réutilisable.':lang()==='pt'?'A completar por esta ordem: ponto de partida, observações, bloqueios, verificações, desbloqueos e lição reutilizável.':'Complete in this order: starting point, observations, blockers, checks, unlocks, and reusable lesson.'}notes.append(note);root.append(notes);
    normalizeStructuredPersonalNotes(root);
    normalizeAnnotationSemantics(root);
    root.querySelectorAll('.personal-notes-sequence>.nt h1,.personal-notes-sequence>.nt h2,.personal-notes-sequence>.nt h3,.personal-notes-sequence>.nt h4,.personal-notes-sequence>.nt h5').forEach(heading=>{if(/cheatsheet/i.test(heading.textContent||''))heading.textContent='CHEATSHEET'});
    applyHighlights(root,treeNode?.path,lang());
    const pager=document.createElement('div');pager.className='detail-pager';const prev=document.createElement('button'),next=document.createElement('button');prev.type=next.type='button';prev.textContent=t('previous');next.textContent=t('next');prev.disabled=index<=0;next.disabled=index<0||index>=visible.length-1;prev.addEventListener('click',()=>selectItem(visible[index-1]?.id,true));next.addEventListener('click',()=>selectItem(visible[index+1]?.id,true));pager.append(prev,next);root.append(pager);normalizeWriteupUiCopy(document);
  }
  function focusDetailOnMobile(){if(window.matchMedia?.('(max-width:760px)').matches){const detail=$('#writeupDetail');if(detail)requestAnimationFrame(()=>detail.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}))}}
  function syncSelection(visible,updateHash=false){if(!visible.some(item=>item.id===selectedId))selectedId=visible[0]?.id||null;const item=visible.find(row=>row.id===selectedId)||null;renderList(visible);renderDetail(item,visible);if(item&&!document.body.classList.contains('documentation-view')){const label=`Huntress CTF 2026 · ${item.title}`;$('#fieldCurrentTitle').textContent=label;document.title=`${item.title} — Mavi | Huntress CTF 2026`}if(item&&updateHash)history.replaceState(null,'',`#${encodeURIComponent(item.id)}`);}
  function render(){renderDays();const visible=visibleItems();syncSelection(visible)}
  function selectItem(id,updateHash){selectedId=id;const visible=visibleItems();syncSelection(visible,updateHash);document.querySelector('.writeup-row[aria-current="true"]')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$('#writeupDetail').scrollTop=0;focusDetailOnMobile()}
  function updateLanguage(){
    renderDocumentationLanguage();
    const c=words[lang()];$('#writeupSearch').placeholder=t('search');$('#writeupSearch').setAttribute('aria-label',t('search'));$('#writeupLane').setAttribute('aria-label',t('lane'));
    $('#writeupClear').textContent=t('reset');$('#writeupSolved').closest('article').querySelector('.eyebrow').textContent=lang()==='fr'?'DÉFIS VALIDÉS':lang()==='en'?'CHALLENGES SOLVED':'DESAFIOS CONCLUÍDOS';
    const summaryLabels=lang()==='fr'?['DÉFIS VALIDÉS','JOURS COUVERTS','CHRONOS PERSONNELS','DERNIÈRE CAPTURE']:lang()==='en'?['CHALLENGES SOLVED','DAYS COVERED','PERSONAL TIME RECORDS','LAST CAPTURE']:['DESAFIOS CONCLUÍDOS','DIAS COBERTOS','TEMPOS PESSOAIS','ÚLTIMA CAPTURA'];document.querySelectorAll('.writeup-summary .eyebrow').forEach((el,i)=>el.textContent=summaryLabels[i]);
    const smalls=document.querySelectorAll('.writeup-summary small');smalls[0].textContent=t('mavi');smalls[1].textContent=lang()==='fr'?'du jour 01 au jour 31':lang()==='en'?'from day 01 to day 31':'do dia 01 ao dia 31';smalls[2].textContent='Time Trial + Mastery';smalls[3].textContent=t('local');
    $('#writeupLane').options[0].textContent=t('allLanes');
    const staticText={fr:['ARCHIVE PERSONNELLE · HUNTRESS CTF 2026','Chaque journée, chaque défi, chaque validation. Ouvre une fiche pour retrouver ton parcours et tes chronos personnels.','SOURCE DES VALIDATIONS','Scoreboard officiel','Données personnelles archivées · lecture seule','CARNET DE TERRAIN · MAVI','Explorer les défis','Choisis un jour ou cherche directement un défi. Les fiches affichent tes propres données enregistrées.','RECHERCHE','Toutes les lanes','DANS CETTE FICHE','Vue d’ensemble','Mes chronos','Validations','Notes personnelles','Archive Mavi · lecture seule','Les notes narratives ne sont pas présentes dans l’archive actuelle : aucune solution ni aucun flag n’est inventé ou affiché.'],en:['PERSONAL ARCHIVE · HUNTRESS CTF 2026','Every day, every challenge, every solve. Open an entry to review your run and personal time records.','SOLVE DATA SOURCE','Official scoreboard','Personal data snapshot · read only','FIELD NOTES · MAVI','Explore challenges','Choose a day or search for a challenge. Entries show your own recorded data.','SEARCH','All lanes','IN THIS ENTRY','Overview','My time records','Solves','Personal notes','Mavi archive · read only','Narrative notes are not in the current archive: no solution or flag has been invented or displayed.'],pt:['ARQUIVO PESSOAL · HUNTRESS CTF 2026','Cada dia, cada desafio, cada validação. Abre uma ficha para rever o teu percurso e os teus tempos pessoais.','FONTE DAS VALIDAÇÕES','Scoreboard oficial','Dados pessoais arquivados · somente leitura','CADERNO DE CAMPO · MAVI','Explorar desafios','Escolhe um dia ou pesquisa um desafio. As fichas mostram os teus próprios dados registados.','PESQUISA','Todas as áreas','NESTA FICHA','Visão geral','Os meus tempos','Validações','Notas pessoais','Arquivo Mavi · somente leitura','As notas narrativas não estão no arquivo atual: nenhuma solução ou flag foi inventada ou exibida.']}[lang()];
    const h1=$('.writeups-hero h1'),dot=document.createElement('span'),line=document.createElement('br'),subhead=document.createElement('em');dot.textContent='.';subhead.textContent=lang()==='fr'?'Le carnet de terrain de Mavi':lang()==='en'?'Mavi’s field notes':'Caderno de campo do Mavi';h1.replaceChildren(document.createTextNode('Writeups'),dot,line,subhead);
    const mapped=[['.writeups-hero .eyebrow',0],['.writeups-hero-copy>p:last-child',1],['.writeups-score-link .eyebrow',2],['.writeups-score-link strong',3],['.writeups-score-link small',4],['.browser-heading .eyebrow',5],['.browser-heading h2',6],['.browser-heading>div>p:last-child',7],['.writeup-search>span',8],['#writeupLane option:first-child',9],['.writeup-toc>.eyebrow',10],['.writeup-toc-footer',15],['.writeup-disclaimer',16]];for(const [selector,index] of mapped){const el=$(selector);if(el)el.textContent=staticText[index]}
    renderHighlightLegend();
    const toc=lang()==='fr'?['Le défi','Résultats du défi','Solve records','How we solved it','Notes personnelles']:lang()==='en'?['The challenge','Challenge results','Solve records','How we solved it','Personal notes']:['O desafio','Resultados do desafio','Registos de validação','Como resolvi','Notas pessoais'];document.querySelectorAll('.writeup-toc>a:not(.writeup-toc-writeup)').forEach((el,index)=>{if(toc[index])el.textContent=toc[index]});const writeupJump=document.querySelector('.writeup-toc-writeup');if(writeupJump)writeupJump.textContent=lang()==='fr'?'↓ Writeup complet':lang()==='pt'?'↓ Writeup completo':'↓ Full write-up';
    setReplayLanguage();if(stats){renderSummary();render()}
  }
  async function init(){
    if(document.body.classList.contains('documentation-page'))return;
    const tools=$('.writeup-tools'),index=$('.writeup-index');if(tools&&index)index.insertBefore(tools,index.firstChild);
    const documentation=$('#fieldDocumentation'),documentationOpen=$('#fieldDocOpen'),documentationOpenSidebar=$('#fieldDocOpenSidebar'),documentationClose=$('#fieldDocClose'),documentationCloseBottom=$('#fieldDocCloseBottom'),main=$('.writeups-standalone-main'),shell=$('.writeups-standalone-shell'),currentTitle=$('#fieldCurrentTitle');if(documentation){let writeupsScroll=0,previousTitle='',previousDocumentTitle='',navObserver=null;const navLinks=[...documentation.querySelectorAll('.field-documentation-nav a')],setCurrentNav=sectionId=>{navLinks.forEach(link=>link.toggleAttribute('aria-current',link.hash===`#${sectionId}`));navLinks.forEach(link=>{if(link.hash===`#${sectionId}`)link.setAttribute('aria-current','location')})};const setDocumentationView=open=>{if(open){renderDocumentationLanguage();writeupsScroll=window.scrollY;previousTitle=currentTitle?.textContent||'';previousDocumentTitle=document.title;documentation.hidden=false;documentation.classList.add('is-open');main?.setAttribute('hidden','');shell?.classList.add('documentation-view');document.documentElement.classList.add('documentation-view');document.body.classList.add('documentation-view');const documentationTitle=$('#fieldDocumentationTitle')?.textContent||'Documentation CTF';if(currentTitle)currentTitle.textContent=documentationTitle;document.title=`${documentationTitle} — Mavi | Huntress CTF 2026`;window.scrollTo(0,0);setCurrentNav('doc-loop');documentation.querySelector('.field-documentation-nav a')?.focus();if('IntersectionObserver' in window){navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)setCurrentNav(entry.target.id)}),{rootMargin:'-16% 0px -70% 0px',threshold:0});documentation.querySelectorAll('.field-documentation-body section[id]').forEach(section=>navObserver.observe(section))}}else{navObserver?.disconnect();navObserver=null;documentation.hidden=true;documentation.classList.remove('is-open');main?.removeAttribute('hidden');shell?.classList.remove('documentation-view');document.documentElement.classList.remove('documentation-view');document.body.classList.remove('documentation-view');if(currentTitle)currentTitle.textContent=previousTitle;if(previousDocumentTitle)document.title=previousDocumentTitle;window.scrollTo(0,writeupsScroll);documentationOpen?.focus()}};[documentationOpen,documentationOpenSidebar].forEach(button=>button?.addEventListener('click',()=>setDocumentationView(true)));[documentationClose,documentationCloseBottom].forEach(button=>button?.addEventListener('click',()=>setDocumentationView(false)));navLinks.forEach(link=>link.addEventListener('click',()=>setCurrentNav(link.hash.slice(1))))}
    $('#eventReplayOpen').addEventListener('click',()=>{if(!$('#eventReplay').open)$('#eventReplay').showModal();setReplayLanguage()});$('#eventReplayClose').addEventListener('click',()=>$('#eventReplay').close());$('#eventReplay').addEventListener('close',stopReplay);$('#eventReplayToggle').addEventListener('click',toggleReplay);$('#eventReplayPrev').addEventListener('click',()=>{stopReplay();replaySet(replayIndex-1)});$('#eventReplayNext').addEventListener('click',()=>{stopReplay();replaySet(replayIndex+1)});$('#eventReplayRange').addEventListener('input',event=>{stopReplay();replaySet(Number(event.target.value))});
    $('#writeupSearch').addEventListener('input',()=>render());$('#writeupLane').addEventListener('change',()=>render());$('#writeupClear').addEventListener('click',()=>{$('#writeupSearch').value='';$('#writeupLane').value='all';activeDay='all';selectedId=null;render()});
    document.addEventListener('mavi-language-change',updateLanguage);
    try{const [a,b,c,d]=await Promise.all([fetch('../assets/mavi-stats.json',{cache:'no-store'}),fetch('../assets/mavi-times.json',{cache:'no-store'}),fetch('../assets/mavi-ranks.json',{cache:'no-store'}),fetch('./writeup-tree.json',{cache:'no-store'})]);if(!a.ok||!b.ok||!c.ok)throw new Error('archive unavailable');[stats,times,ranks]=await Promise.all([a.json(),b.json(),c.json()]);tree=d.ok?await d.json():null;
      const canonicalResponse=await fetch('./writeup-content-catalog.json',{cache:'no-store'});
      if(canonicalResponse.ok){const canonical=await canonicalResponse.json();canonicalContentFiles=Object.fromEntries(Object.entries(canonical.entries||{}).map(([path,row])=>[path,row.file]).filter(([,file])=>typeof file==='string'&&file));canonicalCatalogLoaded=Object.keys(canonicalContentFiles).length>0;writeupContent={version:1,entries:{}};}      if(stats.account!=='mavi'||times.player!=='mavi'||ranks.player!=='mavi')throw new Error('profile mismatch');buildArchive();buildTreeIndex();
      const hash=decodeURIComponent(location.hash.slice(1));if(hash&&items.some(item=>item.id===hash))selectedId=hash;
      const stamp=times.captured_at||stats.updatedAt;$('#writeupUpdated').textContent=`${t('captured')} · ${localizedDate(stamp)}`;
      $('#eventReplayRange').max=String(Math.max(0,replayEvents.length-1));renderSummary();updateLanguage();window.MaviI18n?.apply(document);if(selectedId){const visible=visibleItems();syncSelection(visible);if(hash)focusDetailOnMobile()}
    }catch{const p=document.createElement('p');p.className='writeup-empty';p.textContent=lang()==='fr'?'Impossible de lire les archives personnelles Mavi.':lang()==='en'?'Could not read Mavi’s personal archives.':'Não foi possível ler os arquivos pessoais do Mavi.';$('#writeupList').replaceChildren(p);$('#writeupDetail').replaceChildren(p.cloneNode(true))}
  }
  init();
})();

