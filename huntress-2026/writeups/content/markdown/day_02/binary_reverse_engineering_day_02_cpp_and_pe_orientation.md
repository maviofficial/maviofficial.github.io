---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_02_cpp_and_pe_orientation"
title: "⚙️ Mangled"
day: 2
lane: "binary-reverse-engineering"
status: "blocked"
---

## MES NOTES

<div class="public"><b>[1] MES NOTES</b> · deux spécimens, lecture statique, distinction ELF/PE, symboles C++ et bloc HCFG vérifié par CRC32.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Le bundle contient toujours un spécimen C et un spécimen C++, mais le format du second change selon la livraison : le set 1 contient un PE32+ nommé <code>day02-cpp.exe</code>, alors que le set 2 contient un ELF64 nommé <code>day02-cpp.elf</code>. Cette différence est un piège volontaire. Je commence par l’identité de l’archive et les magic bytes, puis je cherche les symboles et enfin la configuration <code>HCFG</code>. Je ne lance aucun binaire.</p>
      <div class="boite i"><span class="t">Ce qui m’évite une fausse piste</span><p>L’extension <code>.exe</code> ne prouve pas le format PE, et le premier symbole <code>_ZTV</code> ne prouve pas qu’il s’agit du vtable recherché. Le symbole utile est celui de <code>DiscoveryEngine</code>, la classe qui possède <code>score</code>. Le démanglage aide à comprendre, mais la réponse attendue garde le symbole manglé brut.</p></div>

      <h3>01 · Vérifier les deux bundles Mastery</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Conserver le lien entre archive, set et membres</span></div><div class="cp">
        <p>Je calcule le hash avant extraction. Le premier bundle correspond au set 1 ; le second correspond au set 2.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sha256sum 01_evidence.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">6a35d7872fea9031c98e32cad6978b6fabd1fa87afe0c83c22e43baba530074d  01_evidence.zip</pre>
      <p class="writeup-command-interpretation">Cette empreinte fixe la livraison qui contient le PE32+. Je ne mélange pas ses valeurs avec le bundle ELF du set 2.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -Z1 01_evidence.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">day01-c.elf
day02-cpp.exe</pre>
      <p class="writeup-command-interpretation">Le premier membre est le C ; le second porte une extension Windows, mais il faudra encore lire son format réel.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sha256sum 02_evidence.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">027b47a60553a81f17c507da14d64d2db60a2e923c1fb8e628ae002fbcd8b9e1  02_evidence.zip</pre>
      <p class="writeup-command-interpretation">Cette seconde empreinte fixe le set 2.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -Z1 02_evidence.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">day01-c.elf
day02-cpp.elf</pre>
      <p class="writeup-command-interpretation">Le nom change, mais ce n’est pas le nom qui déterminera la réponse : les magic bytes et les headers seront la preuve.</p>
    </div>
      </div></article>

      <h3>02 · Identifier les formats sans exécuter les binaires</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Lire les headers et les chaînes utiles</span></div><div class="cp">
        <p>Après l’ouverture contrôlée des membres par le PoC, <code>readelf</code>, <code>strings</code> et <code>nm</code> lisent uniquement les structures statiques. Le premier spécimen est un ELF64 x86-64 et la première livraison C++ est un PE32+ x86-64.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">readelf -h day01-c.elf | grep -E &#39;Class|Machine&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">Class:                             ELF64
Machine:                           Advanced Micro Devices X86-64</pre>
      <p class="writeup-command-interpretation">Ces deux champs répondent au format et à l’architecture du C. Je n’ai pas besoin de l’entry point pour construire le marker demandé.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">strings -a day01-c.elf | grep &#39;BR01-CATALOG&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">BR01-CATALOG-000</pre>
      <p class="writeup-command-interpretation">La chaîne de catalogue est littérale dans le C du set 1. Pour le set 2, le même contrôle donne <code>BR01-CATALOG-005</code>.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">strings -a day02-cpp.exe | grep -E &#39;_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">_ZNK15DiscoveryEngine5scoreEPKc
_ZTV15DiscoveryEngine
_ZTI15DiscoveryEngine</pre>
      <p class="writeup-command-interpretation">Les symboles relient la méthode <code>score</code>, le vtable et le typeinfo à la même classe logique. Je conserve les noms bruts, car c’est ce format qui est demandé.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">nm day02-cpp.elf | grep -E &#39;_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">_ZTI15DiscoveryEngine
_ZTV15DiscoveryEngine
_ZNK15DiscoveryEngine5scoreEPKc</pre>
      <p class="writeup-command-interpretation">Le set 2 confirme la même famille de symboles dans un ELF. Le fait que le fichier soit ELF et non PE ne change pas les noms C++ manglés.</p>
    </div>
      </div></article>

      <h3>03 · Comprendre HCFG au lieu de choisir un nombre au hasard</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Déchiffrer puis vérifier le bloc de configuration</span></div><div class="cp">
        <p>Le PoC repère le bloc <code>HCFG</code> dans les données du C++, lit sa version et sa longueur, récupère la clé XOR prévue par le spécimen, transforme chaque octet du payload, puis calcule le CRC32 sur le clair obtenu. Le CRC porte sur le payload décodé, pas sur tout le fichier.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-python">plain = bytes(value ^ xor_key for value in encrypted)
assert zlib.crc32(plain) == expected_crc
fields = parse_hcfg(plain)</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">set1 : xor_key=0x32 | config_crc32=0xffdeebbe | campaign=BR02-001
set2 : xor_key=0x36 | config_crc32=0xe810e785 | campaign=BR02-005</pre>
      <p class="writeup-command-interpretation">La clé, la longueur et le CRC forment trois garde-fous. Une mauvaise archive ou un mauvais offset est refusé avant que les champs campaign, domain, URL et mutex soient utilisés.</p>
    </div>
        <div class="tbl"><table><thead><tr><th>champ</th><th>set1</th><th>set2</th></tr></thead><tbody>
          <tr><td><code>c_marker</code></td><td><code>BR01-CATALOG-000</code></td><td><code>BR01-CATALOG-005</code></td></tr>
          <tr><td><code>c_recover_code</code></td><td><code>8100</code></td><td><code>8105</code></td></tr>
          <tr><td><code>cpp_format</code></td><td><code>PE32+</code></td><td><code>ELF64</code></td></tr>
          <tr><td><code>cpp_xor_key</code></td><td><code>0x32</code></td><td><code>0x36</code></td></tr>
          <tr><td><code>cpp_config_crc32</code></td><td><code>0xffdeebbe</code></td><td><code>0xe810e785</code></td></tr>
          <tr><td><code>campaign</code></td><td><code>BR02-001</code></td><td><code>BR02-005</code></td></tr>
          <tr><td><code>domain</code></td><td><code>node-001.day02.example.invalid</code></td><td><code>node-005.day02.example.invalid</code></td></tr>
          <tr><td><code>url</code></td><td><code>https://node-001.day02.example.invalid/api/BR02-001</code></td><td><code>https://node-005.day02.example.invalid/api/BR02-005</code></td></tr>
          <tr><td><code>mutex</code></td><td><code>Global\HuntressBR02_001</code></td><td><code>Global\HuntressBR02_005</code></td></tr>
        </tbody></table></div>
      </div></article>

      <h3>04 · Construire les answer_id sans perdre le niveau de preuve</h3>
      <article class="etape"><div class="tt"><b>04.</b><span>Utiliser les champs exacts du contrat</span></div><div class="cp">
        <p>Pour le C, le solveur construit <code>c_sha256</code>, <code>c_marker</code>, <code>c_has_symtab</code>, <code>c_recover_code</code> et <code>c_machine</code>. Pour le C++, il ajoute <code>cpp_sha256</code>, <code>cpp_format</code>, <code>cpp_xor_key</code>, <code>cpp_config_crc32</code>, <code>campaign</code>, <code>domain</code>, <code>url</code>, <code>mutex</code>, <code>has_cpp_vtable</code>, <code>has_cpp_typeinfo</code>, <code>mangled_score_symbol</code> et <code>vtable_symbol</code>. Chaque clé reçoit le préfixe <code>set1.</code> ou <code>set2.</code>.</p>
        <div class="tbl"><table><thead><tr><th>champ</th><th>set1</th><th>set2</th></tr></thead><tbody>
          <tr><td><code>cpp_sha256</code></td><td><code>1db6cd34482281e61ef34dd5695745b9370549e63a5241afbc7c5f9bda911cfc</code></td><td><code>018d4f5fe9eeb93de91d43101effb31e2da31e3606622da433653d35f333e6f5</code></td></tr>
          <tr><td><code>has_cpp_vtable</code></td><td><code>true</code></td><td><code>true</code></td></tr>
          <tr><td><code>has_cpp_typeinfo</code></td><td><code>true</code></td><td><code>true</code></td></tr>
          <tr><td><code>mangled_score_symbol</code></td><td colspan="2"><code>_ZNK15DiscoveryEngine5scoreEPKc</code></td></tr>
          <tr><td><code>vtable_symbol</code></td><td colspan="2"><code>_ZTV15DiscoveryEngine</code></td></tr>
        </tbody></table></div>
        <p>Le mapping est accepté uniquement si le hash, le format, le marker, la classe et le CRC correspondent à la livraison. Le manifeste Mastery archivé indique un verdict <code>CORRECT</code> pour les deux ensembles.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La solution vient de la convergence entre magic bytes, headers, symboles C++, classe pertinente et bloc HCFG contrôlé par CRC32. Une extension, un premier vtable ou un entier décodé sans contrôle ne suffisent pas.</p></div>
    </div>

## EXPERT

<h2>FR · Write-up expert</h2><h3>But du challenge</h3><p>Le bundle contient un spécimen C et un spécimen C++. Le premier sert à faire de la triage ELF classique ; le second sert à reconnaître du C++ compilé, ses symboles manglés, le vtable/typeinfo et une configuration <code>HCFG</code> protégée par XOR avec CRC32. L'analyse reste statique : je ne lance aucun ELF ni PE.</p><p>Le point important est de conserver le nom manglé brut. Pour la fonction de score, la réponse demandée est <code>_ZNK15DiscoveryEngine5scoreEPKc</code>, pas une version démanglée du type <code>DiscoveryEngine::score(char const*) const</code>.</p>
<h3>Ce qui m'aurait fait partir dans le décor</h3><ul><li><strong>Se fier à l'extension :</strong> <code>.exe</code> ne suffit pas à conclure sur la structure. J'inspecte les magic bytes : <code>7f 45 4c 46</code> pour ELF et <code>MZ</code> pour PE.</li><li><strong>Choisir le premier vtable :</strong> un PE peut contenir des symboles de runtime, notamment <code>_ZTVSt9type_info</code>. Le vtable pertinent est celui de la classe qui possède la méthode <code>score</code>, <code>_ZTV15DiscoveryEngine</code>.</li><li><strong>Démangler trop tôt :</strong> le démanglé aide à comprendre, mais la soumission attend le symbole brut.</li><li><strong>Inventer le CRC :</strong> je décode le bloc <code>HCFG</code>, vérifie sa version, sa taille, le XOR et le CRC32 sur le payload exact. Je ne calcule pas un CRC sur tout le fichier.</li><li><strong>Exécuter pour voir :</strong> inutile et dangereux. Les headers, sections, COFF/.symtab et données de configuration suffisent.</li></ul>
<h3>Commandes de triage</h3><pre>Get-FileHash .\evidence.zip -Algorithm SHA256
7z l -slt .\evidence.zip
# sous Linux / WSL, après extraction contrôlée :
readelf -h assigned-day01-c.elf
readelf -S assigned-day02-cpp.elf
readelf -s assigned-day02-cpp.elf | grep -E 'score|ZTV|ZTI'
objdump -s -j .hcfg assigned-day02-cpp.elf</pre><p>Le PoC lit les archives en mémoire, vérifie les magic bytes, parse ELF/PE, repère les sections et les symboles, décode <code>HCFG</code> et compare les résultats. Il vérifie aussi les empreintes des deux exécutables avant de répondre.</p>
<h3>Single Solve : sortie complète</h3><table><thead><tr><th>Champ</th><th>Valeur</th></tr></thead><tbody>
<tr><td>c_sha256</td><td class="answer">a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b</td></tr><tr><td>c_marker</td><td class="answer">BR01-CATALOG-000</td></tr><tr><td>c_has_symtab</td><td class="answer">true</td></tr><tr><td>c_recover_code</td><td class="answer">8100</td></tr><tr><td>c_machine</td><td class="answer">x86-64</td></tr><tr><td>cpp_sha256</td><td class="answer">e9ca3054b0689f60a9c41a758781fae1406e127e5bfcc866c51f78748fdfd0d7</td></tr><tr><td>cpp_format</td><td class="answer">ELF64</td></tr><tr><td>cpp_xor_key</td><td class="answer">0x31</td></tr><tr><td>cpp_config_crc32</td><td class="answer">0x6149aa00</td></tr><tr><td>campaign</td><td class="answer">BR02-000</td></tr><tr><td>domain</td><td class="answer">node-000.day02.example.invalid</td></tr><tr><td>url</td><td class="answer">https://node-000.day02.example.invalid/api/BR02-000</td></tr><tr><td>mutex</td><td class="answer">Global\HuntressBR02_000</td></tr><tr><td>has_cpp_vtable</td><td class="answer">true</td></tr><tr><td>has_cpp_typeinfo</td><td class="answer">true</td></tr><tr><td>mangled_score_symbol</td><td class="answer">_ZNK15DiscoveryEngine5scoreEPKc</td></tr><tr><td>vtable_symbol</td><td class="answer">_ZTV15DiscoveryEngine</td></tr>
</tbody></table><p>L'archive Single utilisée pour cette lecture a le SHA-256 <code>7c4e11a97d97bda53d42ec4ea8ed096fec210454daaaf24f29329c5b9a418a13</code>. Elle contient <code>assigned!day01-c.elf</code> et <code>assigned!day02-cpp.elf</code>.</p>
<h3>Mastery : deux familles de spécimens</h3><table><thead><tr><th>Champ</th><th>set1 · PE32+</th><th>set2 · ELF64</th></tr></thead><tbody>
<tr><td>c_sha256</td><td>a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b</td><td>803b860cb2bcf0046e32dd5ad87fe880371241519f0578b3c93533786b8f9ecd</td></tr><tr><td>c_marker</td><td>BR01-CATALOG-000</td><td>BR01-CATALOG-005</td></tr><tr><td>c_recover_code</td><td>8100</td><td>8105</td></tr><tr><td>cpp_sha256</td><td>1db6cd34482281e61ef34dd5695745b9370549e63a5241afbc7c5f9bda911cfc</td><td>018d4f5fe9eeb93de91d43101effb31e2da31e3606622da433653d35f333e6f5</td></tr><tr><td>cpp_format</td><td>PE32+</td><td>ELF64</td></tr><tr><td>cpp_xor_key</td><td>0x32</td><td>0x36</td></tr><tr><td>cpp_config_crc32</td><td>0xffdeebbe</td><td>0xe810e785</td></tr><tr><td>campaign</td><td>BR02-001</td><td>BR02-005</td></tr><tr><td>domain</td><td>node-001.day02.example.invalid</td><td>node-005.day02.example.invalid</td></tr><tr><td>url</td><td>https://node-001.day02.example.invalid/api/BR02-001</td><td>https://node-005.day02.example.invalid/api/BR02-005</td></tr><tr><td>mutex</td><td>Global\HuntressBR02_001</td><td>Global\HuntressBR02_005</td></tr><tr><td>mangled_score_symbol</td><td>_ZNK15DiscoveryEngine5scoreEPKc</td><td>_ZNK15DiscoveryEngine5scoreEPKc</td></tr><tr><td>vtable_symbol</td><td>_ZTV15DiscoveryEngine</td><td>_ZTV15DiscoveryEngine</td></tr><tr><td>imports</td><td>KERNEL32.dll, msvcrt.dll</td><td>—</td></tr></tbody></table><p class="small">Les deux ZIP Mastery ont respectivement les SHA-256 <code>6a35d7872fea9031c98e32cad6978b6fabd1fa87afe0c83c22e43baba530074d</code> et <code>027b47a60553a81f17c507da14d64d2db60a2e923c1fb8e628ae002fbcd8b9e1</code>. Dans la variante PE, les alias COFF <code>.text$_ZNK15DiscoveryEngine5scoreEPKc</code> et les entrées sectionnelles existent, mais je conserve le symbole manglé primaire attendu par le champ.</p><div class="ok"><strong>Conclusion :</strong> la difficulté n'est pas de faire tourner le binaire : c'est de relier format, section, symbole, classe C++ et configuration à la bonne livraison. Le lot Mastery a été validé par <code>CORRECT</code>.</div>
