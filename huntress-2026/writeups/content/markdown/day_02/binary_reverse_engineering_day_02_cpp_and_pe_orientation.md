---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_02_cpp_and_pe_orientation"
title: "⚙️ Mangled"
day: 2
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

### À retenir

Identifier le format par les magic bytes, puis lire headers, sections et symboles. Le symbole demandé reste manglé : je ne soumets pas le démangled. Pour le vtable, choisir la classe propriétaire de score, pas le premier symbole RTTI. Décrypter HCFG et vérifier le CRC sur le payload prévu. Ne pas exécuter.

### CHEATSHEET

La séquence fiable est : ZIP → magic bytes → ELF/PE → sections → symboles → HCFG → valeurs. Pour PE, regarder aussi COFF et les imports.

```powershell
Get-FileHash .\evidence.zip -Algorithm SHA256
readelf -h sample.elf
readelf -S sample.elf
readelf -s sample.elf | grep -E 'score|ZTV|ZTI'
objdump -s -j .hcfg sample.elf
```

## EXPERT
