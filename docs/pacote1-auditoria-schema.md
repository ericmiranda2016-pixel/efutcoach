# Pacote 1 — Auditoria do catálogo e schema (25/12/2026)

## Auditoria executada (protótipo, leitura local)
- Índice: 15.658 cartas. Colunas: id, name, position, card_type, overall_max_labo, labo_slug.
- Tipos: highlight 8.108, trending 3.818, standard 1.209, epic 942, show_time 784, featured 392, legendary 254, big_time 151.
- Posições: CF 2.581, CB 2.356, CMF 1.712, AMF 1.523, GK 1.211, DMF 1.208, RB 953, LWF 885, LB 884, RWF 875, RMF 590, LMF 558, SS 322.
- Overall do índice: 40–111, zero faltando. É overall máximo com técnico de referência (nota da fonte), não base pura — selo estimado obrigatório.
- Shards: 64 arquivos, total 15.658, 26 atributos nomeados. Registro traz também nível, altura, estilo, forma, habilidades, clube, posição — mapear campo a campo no pipeline (Pacote 2) antes de exibir.
- Aptidão por posição existe em arquivo próprio com fonte declarada.
- Fonte declarada nos arquivos: eFootball LABO, download único por atualização. Licença de redistribuição não confirmada — dado bruto fora do repo público, repo privado na validação.

## Schema v1 (contrato)
- player: identidade estável do atleta.
- card: edição concreta, atributos base, posição/proficiência, estilo, habilidades, altura/peso quando houver, overall com selo, status live/expired/deprecated, proveniência e confiança por campo (confirmado/calculado/estimado/comunidade/a confirmar).
- meta: pesos por função, formações, ímpetos/estilos curados com evidence_tier.
- user: elenco, projetos, memória do coach, orçamento — só no aparelho (IndexedDB), export/import JSON.
- derived: índices calculados (S_pos, V_net, percentis), nunca gravados como fato da carta.

## Validador
validate.mjs (Pacote 2) deve falhar em: id duplicado, atributo fora de 40–99 sem explicação, posição desconhecida, referência quebrada, campo exibido sem proveniência.
