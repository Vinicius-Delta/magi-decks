## Context

O EntryRitual é implementado como uma tela monolítica (`ImprovementCollectionScreen.tsx`, ~1896 linhas) que gerencia todo o ciclo de vida — carregamento de dados, máquina de estados, animações Reanimated, e renderização de 7 subcomponentes de estado (LockedRitualState, FacedownRitualCard, ReviewFocusCard, CompletionStateCard, EmptyStateCard, loading, error).

Atualmente, o projeto já possui 3 preview routes seguindo um padrão consistente: route resolver em `src/navigation/*PreviewRoute.ts`, tela preview em `src/screens/*Preview*/`, e registro condicional no navigator. Todas são ativadas apenas em `__DEV__ && Platform.OS === 'web'`.

A diferença crítica para o EntryRitual é que seus subcomponentes de estado são funções **locais** ao arquivo monolítico — não podem ser importados separadamente. Isso torna inviável a abordagem dos previews existentes (criar uma tela separada que importa componentes). A alternativa é reutilizar o próprio `ImprovementCollectionScreen` como componente da rota de preview, injetando dados mockados.

## Goals / Non-Goals

**Goals:**
- Disponibilizar uma URL `/dev/entry-ritual/:state` (web + dev) que renderiza o `ImprovementCollectionScreen` real em um estado específico
- Suportar os 7 estados renderizáveis: loading, error, locked, pre-reveal, focus, completion, no-focus
- Adicionar PreviewShell com seletor de estado navegável e badge "DEV"
- Seguir integralmente o padrão existente de preview routes (resolver, flag, registro condicional)
- Permitir que o desenvolvedor edite o componente real no Cursor e veja o resultado via HMR

**Non-Goals:**
- Não refatorar subcomponentes de estado para fora do monolito (extração pode vir depois como melhoria separada)
- Não modificar a lógica de produção do EntryRitual além do ponto de injeção de mock
- Não adicionar suporte a preview em native (iOS/Android)
- Não expor o preview via navegação do produto

## Decisions

### 1. Reutilizar ImprovementCollectionScreen como componente da rota de preview

Em vez de criar uma tela separada que renderiza cards isolados (inviável pois os cards são locais ao monolito), a rota `EntryRitualPreview` usa o próprio `ImprovementCollectionScreen` como componente. O componente detecta `route.name === 'EntryRitualPreview'` e:

  - Pula o carregamento assíncrono (`reloadCollection`)
  - Injeta snapshot mockado diretamente no estado
  - Renderiza todo o restante inalterado — animações, transitions, layout

**Alternativa considerada:** Extrair os 4 componentes de card (LockedRitualState, FacedownRitualCard, CompletionStateCard, EmptyStateCard) para um módulo compartilhado. Rejeitada porque: (a) aumenta o escopo da mudança, (b) os componentes compartilham estilos e variáveis locais, (c) a extração pode ser feita depois se necessário.

### 2. PreviewShell como wrapper que fornece seletor e badge

O `ImprovementCollectionScreen` será renderizado dentro de um `EntryRitualPreviewShell` que adiciona:

  - **Seletor de estado horizontal**: chips para cada estado, ao clicar navega via `navigation.replace('EntryRitualPreview', { state })`
  - **Badge "DEV"**: indicador visual de que é uma preview
  - **URL awareness**: ao mudar de estado, a URL no browser se atualiza

O PreviewShell é um wrapper que NÃO interfere no layout interno do EntryRitual — a preview renderiza o componente em tamanho real dentro do frame.

### 3. Snapshot mockados com dados reais de deck

Os snapshots mockados em `entryRitualPreviewData.ts` usam dados dos decks reais (`getDecks` do locale atual) para que os cards de foco exibam títulos, dicas e passos verdadeiros. O estado `focus`, por exemplo, precisa de um `selectedItem` com `deckId`, `tituloAcao`, `dica`, e `passos` válidos.

Para estados que dependem de dados de progresso (`headerDeckProgress`), o mock também fornece valores de progresso para cada deck.

### 4. Único route resolver com parsing de subpath

Diferente dos resolvers existentes (que checam path exato), o `entryRitualPreviewRoute.ts`:

  - Checa se o path começa com `/dev/entry-ritual/`
  - Extrai o segmento final como `state`
  - Valida se o estado é um dos 7 válidos
  - Se inválido ou sem subpath: redireciona para `pre-reveal` (default)

Isso permite URLs como `/dev/entry-ritual/focus` sem registrar rotas individuais.

### 5. Flag `allowEntryRitualPreview` no RootNavigator

Segue o padrão exato das flags existentes (`allowImproveCarouselPreview`, `allowReviewLayoutPreview`). A flag é computada em `App.tsx` via `useMemo`.

### 6. Tipagem da rota

`RootStackParamList` ganha:

```typescript
EntryRitualPreview: { state: EntryRitualRenderableStatus };
```

Onde `EntryRitualRenderableStatus` é `EntryRitualSnapshot['status'] | 'loading' | 'error'`.

### 7. Rotas de navegação entre estados no PreviewShell

O PreviewShell usa `navigation.replace('EntryRitualPreview', { state: 'focus' })` para alternar entre estados. Isso recria o componente do zero, simulando uma navegação limpa. A animação é controlada pela transição de estado do próprio EntryRitual.

## Risks / Trade-offs

- **[Baixo]** Adicionar uma prop/condição de rota de preview no componente de produção é um acoplamento leve. Mitigação: o código de preview é auto-contido em branches `if (isPreview)` no início dos hooks, e não polui a lógica principal.
- **[Baixo]** Se a spec `EntryRitualPreview` receber novos parâmetros no futuro, o tipo precisa ser atualizado. Mitigação: mesma manutenção que qualquer rota.
- **[Médio]** Os mock snapshots `focus` e `completion` precisam de dados de decks reais. Se a estrutura de `EntryRitualFocusItem` mudar, os mocks quebram. Mitigação: tipagem forte do TypeScript pega na compilação.
- **[Baixo]** Renderizar o monolito inteiro na preview pode ser mais pesado que uma tela preview enxuta, mas em dev web isso é irrelevante.