(function () {
  const esc = (value) => String(value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const labels = {
    fr: { title: 'Preuves locales et sorties obtenues', intro: 'Je sépare volontairement la commande, le script et la sortie observée. Les valeurs viennent des artefacts locaux attribués à ce défi.', command: 'Commande / script', output: 'Sortie capturée' },
    en: { title: 'Local evidence and captured output', intro: 'The command, script, and observed output are kept separate. These values come from the local artifacts assigned to this challenge.', command: 'Command / script', output: 'Captured output' },
    pt: { title: 'Evidência local e saída obtida', intro: 'A ordem separa deliberadamente o comando, o script e a saída observada. Os valores vêm dos artefactos locais atribuídos a este desafio.', command: 'Comando / script', output: 'Saída capturada' }
  };
  const block = (language, value) => '<pre class="language-' + language + '">' + esc(value) + '</pre>';
  const section = (entry, locale) => {
    const ui = labels[locale] || labels.fr;
    const rows = entry.rows.map(([language, source, result]) => '<div class="writeup-evidence-pair"><p class="writeup-evidence-label"><strong>' + (language === 'python' ? 'Python' : 'Bash') + '</strong> · ' + ui.command + '</p>' + block(language, source) + '<p class="writeup-evidence-label output-label">' + ui.output + '</p>' + block('output', result) + '</div>').join('');
    return '<section class="writeup-evidence-append"><h3>' + ui.title + '</h3><p>' + (entry.intro || ui.intro) + '</p>' + rows + '</section>';
  };
  const entries = {
    'day_01/binary_reverse_engineering_day_01_c_elf_orientation': {
      rows: [
        ['bash', 'sha256sum evidence.zip', '90bb41ce9d55b924436486cb123db1d0a79a885697599511c44da5c336fad9b4  evidence.zip'],
        ['bash', 'unzip -l evidence.zip', 'symbol-orientation.elf\n1 fichier dans l’archive']
      ]
    },
    'day_01/metadata_forensics_day_01_hash_to_ride': {
      rows: [
        ['bash', 'sha256sum metadata-day-01-evidence.zip', 'a511416df9e58c2a85f93a35a3c342c6cf8e03abc10d4b8eef1483394a5b64e5  metadata-day-01-evidence.zip'],
        ['python', 'from pathlib import Path\nimport hashlib\nb = Path("evidence-note.txt").read_bytes()\nprint(len(b), hashlib.md5(b).hexdigest())\nprint(hashlib.sha1(b).hexdigest())\nprint(hashlib.sha256(b).hexdigest())', '240\nmd5    6b5074cd2b741ee5d0f0f9cae5eba7d5\nsha1   11f594f647b3c81bce2527c0d9f6c72a60f492d9\nsha256 a6d2d239a6ba996a16ea585c9dd5874b9a0fcdb1e16e3f10457d5ea79e944dc6']
      ]
    },
    'day_01/mobile_android_day_01_exported_trust': {
      rows: [
        ['bash', 'sha256sum exported_trust.apk', '64169ad2f314746e4d82cd048cd3c436dffafdedc187e01f44cabe6c0068509f  exported_trust.apk'],
        ['python', 'import zipfile, json\nwith zipfile.ZipFile("exported_trust.apk") as z:\n    puzzle = json.loads(z.read("assets/huntress_puzzle.json"))\n    print(z.namelist())\n    print(puzzle["schema"], puzzle["day"], puzzle["codec"])', "['AndroidManifest.xml', 'assets/huntress_puzzle.json', 'classes.dex', 'META-INF/FIXTURE-.SF', 'META-INF/FIXTURE-.RSA', 'META-INF/MANIFEST.MF']\nhuntress.mobile.puzzle.v1 1 plain"]
      ]
    },
    'day_01/read_the_rules': {
      rows: [
        ['bash', 'sha256sum rules_source.html\nrg -o "<form\\b" rules_source.html | wc -l', '0fbb453c630141fc4952992f83ee38f3d04ba63d14968102251aed04d440682b  rules_source.html\n0'],
        ['python', 'from pathlib import Path\nfrom re import search\nhtml = Path("rules_source.html").read_text(encoding="utf-8")\nprint(search(r"<title[^>]*>(.*?)</title>", html, flags=2).group(1).strip())', 'Huntress CTF']
      ]
    },
    'day_01/script_analysis_day_01_native_signals': {
      rows: [
        ['bash', 'sha256sum evidence.zip\nunzip -Z1 evidence.zip', '07e61f33b72ae646d925087de9b9e94068812fdf12f7e43613d0b2bef6f6d3e5  evidence.zip\nresource-sample.ps1\ncollection-sample.ps1\nimpact-sample.ps1']
      ]
    },
    'day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation': {
      rows: [
        ['bash', 'sha256sum evidence.zip\nunzip -Z1 evidence.zip', '7c4e11a97d97bda53d42ec4ea8ed096fec210454daaaf24f29329c5b9a418a13  evidence.zip\nday01-c.elf\nday02-cpp.elf']
      ]
    },
    'day_02/metadata_forensics_day_02_looks_can_be_deceiving': {
      rows: [
        ['bash', 'sha256sum metadata-day-02-evidence.zip', 'c356020d0dafda86d80d000b3e3e1c0524f3a0c1a84ade856a74959047c1be67  metadata-day-02-evidence.zip'],
        ['python', 'from pathlib import Path\nimport hashlib\nb = Path("evidence-note.txt").read_bytes()\nprint(len(b), hashlib.md5(b).hexdigest())\nprint(hashlib.sha1(b).hexdigest())\nprint(hashlib.sha256(b).hexdigest())', '126\nmd5    0e09fdb318cd20fe43c9a51d4fd3c603\nsha1   0e3defcfa73e70f131e7164d205f263c72e5ff36\nsha256 672840e4d6e79fdb346d91735916cdc6ab52abd2aa0371bc6d5eb20f65aaedd8']
      ]
    },
    'day_02/mobile_android_day_02_deep_link_drift': {
      rows: [
        ['bash', 'sha256sum deep_link_drift.apk', '9211e52f1844b86ef8f75622dc36df52e6e7e9935b48cf1d24ded475148cac07  deep_link_drift.apk'],
        ['python', 'import zipfile, json\nwith zipfile.ZipFile("deep_link_drift.apk") as z:\n    puzzle = json.loads(z.read("assets/huntress_puzzle.json"))\n    print(puzzle["schema"], puzzle["day"], puzzle["codec"])', 'huntress.mobile.puzzle.v1 2 reverse']
      ]
    },
    'day_02/script_analysis_day_02_encoded_intent': {
      rows: [
        ['bash', 'sha256sum evidence.zip\nunzip -Z1 evidence.zip | wc -l', '7743a1af7c51d0950e7620561cf392791a9537e044a8ca11d344b11540ade516  evidence.zip\n12'],
        ['bash', 'unzip -Z1 evidence.zip | sed -n "1,12p"', 'resource-sample.ps1\ncollection-sample.ps1\nimpact-sample.ps1\nhost-context.js\nmemory-stage.js\nembedded-write.js\nremote-write.js\nlocal-dispatch.js\nstaged-handoff.js\noutbound-transfer.js\nimpact-plan.js\nrelay-handoff.js']
      ]
    },
    'day_02/warmups_day_02': {
      rows: [
        ['bash', 'sha256sum blob.txt', '0698182543e3a96a86452235b5ae4479c097aa994079b98e9306547627520c7c  blob.txt'],
        ['python', 'import codecs\nfrom pathlib import Path\nraw = Path("blob.txt").read_text(encoding="utf-8")\nprint(codecs.decode(raw, "rot_13"))', 'Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: plucky-clock-flint-94']
      ]
    },
    'day_03/binary_reverse_engineering_day_03_managed_configuration': {
      rows: [
        ['bash', 'sha256sum evidence.zip\nunzip -Z1 evidence.zip', '9d7a0aee73c18b68c60bb8b8785ec1a6407ca54f9ae7c2df0d0890adcc37d777  evidence.zip\nd01--variant-000.elf\nd02--variant-000.elf\nd03--variant-000.dll\nd03--variant-000.runtimeconfig.json']
      ]
    },
    'day_03/metadata_forensics_day_03_bom_voyage': {
      rows: [
        ['bash', 'sha256sum metadata-day-03-evidence.zip', '207c74a175c574a31325c983afa860b59477238a9d1d9e075de7cfabadf0a285  metadata-day-03-evidence.zip'],
        ['python', 'from pathlib import Path\nraw = Path("evidence-note.txt").read_bytes()\nprint(len(raw))\nprint(raw[:16].hex())\nprint(raw.startswith(b"\\xef\\xbb\\xbf"))', '33\n43617365203344463932303041444231\nFalse']
      ]
    },
    'day_03/mobile_android_day_03_intent_injection': {
      rows: [
        ['bash', 'sha256sum intent_injection.apk', '3127e3a93000b594fe4555747aed236f6f77bd8daaf2be41cfe60849bf8708aa  intent_injection.apk'],
        ['python', 'import zipfile, json\nwith zipfile.ZipFile("intent_injection.apk") as z:\n    puzzle = json.loads(z.read("assets/huntress_puzzle.json"))\n    print(puzzle["schema"], puzzle["day"], puzzle["codec"])', 'huntress.mobile.puzzle.v1 3 base64']
      ]
    },
    'day_03/script_analysis_day_03_batch_expansion': {
      rows: [
        ['bash', 'sha256sum evidence.zip\nunzip -Z1 evidence.zip | wc -l', 'ce1a3fb0a5425cfa0794fc7b7f09ec93b86b74544ad93283a55ebe0ee3fcc23e  evidence.zip\n21'],
        ['bash', 'unzip -Z1 evidence.zip | tail -n 9', 'host-context.cmd\nmemory-stage.bat\nembedded-write.cmd\nremote-write.bat\noutbound-transfer.cmd\nlocal-dispatch.bat\nimpact-plan.cmd\nstaged-handoff.bat\nrelay-handoff.cmd']
      ]
    },
    'day_03/warmups_day_03': {
      rows: [
        ['bash', 'sha256sum blob.txt', '8a5302f05b0a7a2b6bfd542f11a5de1e4a842ff3db18a3fe2fa5f68f4e5a92b8  blob.txt'],
        ['python', 'from pathlib import Path\nraw = Path("blob.txt").read_text(encoding="utf-8").strip()\nprint(bytes.fromhex(raw).decode("utf-8"))', 'Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: nimble-scooter-boulder-88']
      ]
    },
    'day_30/binary_reverse_engineering_day_30_sha1_hulud': {
      rows: [
        ['bash', 'sha256sum sha1-hulud.exe sha1_hulud.zip', '858f053c364918a2d4d03ca0c8e126389091ce49d9f4ceff1cbcf3a4c13f80a2  sha1-hulud.exe\n52119aac48f03c4b9f8d37b8ed2c0fbb7ace2e02bf5bb0bf75f5bf6ee2b247c8  sha1_hulud.zip']
      ]
    }
  };
  const apply = (path, entry) => {
    window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
    window.MaviWriteupOverrides[path] = window.MaviWriteupOverrides[path] || {};
    ['fr', 'en', 'pt'].forEach((locale) => {
      window.MaviWriteupOverrides[path][locale] = Object.assign({}, window.MaviWriteupOverrides[path][locale] || {}, { appendModes: { all: section(entry, locale) } });
    });
  };
  Object.entries(entries).forEach(([path, entry]) => apply(path, entry));
})();
