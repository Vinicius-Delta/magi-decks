## Why

Os cards de diagnóstico hoje carregam só uma forma de título, em pergunta, e esse mesmo texto reaparece em superfícies que funcionam como plano de ação. Isso enfraquece a leitura pós-avaliação, porque telas de review e foco pedem linguagem de orientação direta, enquanto a `CardScreen` ainda precisa manter o tom de autoavaliação.

## What Changes

- Adicionar ao conteúdo localizado dos cards uma segunda variante de título em formato imperativo, mantendo a pergunta atual para a `CardScreen`.
- Manter a `CardScreen` renderizando o título interrogativo existente, sem alterar o fluxo, a hierarquia tipográfica ou o fallback compacto.
- Atualizar as superfícies derivadas de review e foco para renderizar a variante imperativa do mesmo card em vez da pergunta.
- Propagar a nova variante de título pelos snapshots e estruturas de dados que alimentam review, Entry Ritual e coleções derivadas, preservando IDs, ordem e comportamento de resposta.
- Estender o contrato bilíngue dos decks para que as duas variantes de título existam em `pt-BR` e `en`.

## Capabilities

### New Capabilities

### Modified Capabilities

- `deck-assessment`: o conteúdo de deck passa a incluir duas variantes localizadas de título por card, com a pergunta reservada à `CardScreen`.
- `review-summary`: os itens sinalizados passam a usar o título imperativo nas superfícies de revisão em vez da pergunta diagnóstica.
- `entry-ritual`: o card recomendado e o foco retomado passam a usar o título imperativo nas superfícies de recomendação e foco.

## Impact

- Conteúdo localizado dos decks em `GapAssessment/src/content/decks/` e geração de dados em `GapAssessment/scripts/generate-decks.cjs`.
- Tipos compartilhados e snapshots que hoje carregam apenas `affirmacao`.
- Renderização de títulos em `CardScreen`, `ReviewScreen`, `ImprovementReviewStack` e `ImprovementCollectionScreen`.
- Testes de conteúdo, snapshots de dados e superfícies que hoje assumem um único título por card.
