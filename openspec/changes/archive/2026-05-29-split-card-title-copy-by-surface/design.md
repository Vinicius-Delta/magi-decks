## Context

Os decks do diagnóstico hoje tratam `affirmacao` como o único título canônico de cada card. Esse texto nasce no conteúdo localizado, passa pela geração de `generated.ts/generatedEn.ts`, alimenta os tipos compartilhados e é reutilizado tanto na `CardScreen` quanto nas superfícies derivadas de revisão e foco. A mudança é pequena visualmente, mas atravessa conteúdo, geração de dados, tipos, snapshots e renderização de múltiplas telas.

## Goals / Non-Goals

**Goals:**
- Preservar a experiência atual de autoavaliação na `CardScreen`, mantendo o título em forma de pergunta.
- Permitir que superfícies de revisão e foco usem uma formulação imperativa do mesmo card.
- Manter localização bilíngue, IDs, ordenação, persistência de respostas e comportamento de navegação intactos.
- Tornar a distinção de título explícita no modelo de conteúdo, para evitar heurísticas frágeis no app.

**Non-Goals:**
- Reescrever `dica`, `passos` ou o tom geral das telas.
- Alterar regras de seleção, persistência ou desbloqueio do Entry Ritual.
- Introduzir geração automática de imperativo a partir da pergunta existente.
- Revisar rotas legadas ou arquivos fora das superfícies ativas do produto sem necessidade direta.

## Decisions

### Representar as duas variantes de título no conteúdo dos decks
Cada card passará a carregar duas variantes localizadas de título: a pergunta diagnóstica existente e um novo título imperativo. Essa modelagem deve existir já nos JSONs de conteúdo e seguir pelo pipeline gerado, em vez de montar a segunda variante só na camada de UI.

Alternativas consideradas:
- Derivar o imperativo da pergunta em tempo de render: rejeitado porque o corpus em PT-BR e EN tem estruturas diferentes e vários cards não admitem transformação gramatical segura.
- Manter só um campo e sobrescrever manualmente por tela: rejeitado porque espalha conteúdo entre dados e componentes e dificulta testes de paridade/localização.

### Reservar a pergunta exclusivamente para a CardScreen
A `CardScreen` continuará consumindo a variante interrogativa como o texto principal do card. Isso preserva o papel dessa tela como autoavaliação, mantém o contrato atual de tipografia/prompt-title e reduz risco de regressão no fluxo principal.

Alternativas consideradas:
- Migrar todas as telas para o imperativo, incluindo a `CardScreen`: rejeitado porque mudaria o tom central do diagnóstico sem ter sido pedido.

### Migrar superfícies derivadas para a variante imperativa
As telas que apresentam o card como item de trabalho, revisão ou foco devem passar a consumir a variante imperativa. Isso inclui review, stacks derivados e o Entry Ritual, além dos snapshots intermediários que hoje propagam apenas `affirmacao`.

Alternativas consideradas:
- Deixar snapshots carregando apenas a pergunta e escolher a variante diretamente dos decks só na renderização: rejeitado porque algumas superfícies derivadas persistem ou transportam o card já resolvido, e a UI ficaria dependente de reconsultar o deck base.

## Risks / Trade-offs

- [Mais conteúdo para manter por locale] → Mitigação: validar os novos campos no gerador de decks e cobrir com testes de paridade/localização.
- [Superfícies derivadas esquecerem de trocar de variante] → Mitigação: atualizar tipos/snapshots compartilhados para nomear explicitamente os dois usos e revisar os testes de renderização das telas afetadas.
- [Texto imperativo ficar inconsistente entre telas] → Mitigação: manter uma única fonte de verdade por card no conteúdo, em vez de duplicar cópia dentro de componentes.
