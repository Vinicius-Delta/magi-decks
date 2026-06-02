## Why

O EntryRitual tem 7 estados renderizáveis (loading, error, locked, pre-reveal, focus, completion, no-focus), mas atualmente não há como visualizá-los sem manipular dados reais no AsyncStorage. Isso torna a iteração de UI extremamente custosa: cada alteração no componente de 1896 linhas exige um setup manual de dados para ver o estado desejado. Uma rota de preview web-only resolve isso, permitindo editar o componente real e ver o resultado instantaneamente via URL.

## What Changes

- Adicionar `EntryRitualPreview` como nova rota no navigator, disponível apenas em web + dev
- Reutilizar o componente `ImprovementCollectionScreen` real na rota de preview
- Injetar snapshots mockados no componente quando a rota for `EntryRitualPreview`, pulando o carregamento assíncrono do AsyncStorage
- Criar roteamento por subpath: `/dev/entry-ritual/locked`, `/dev/entry-ritual/focus`, etc.
- Criar módulo de dados mockados com snapshots para cada um dos 7 estados renderizáveis
- Adicionar um PreviewShell mínimo com seletor de estado e badge "DEV"
- Seguir o padrão existente de preview routes (`improveCarouselPreviewRoute`, `reviewLayoutPreviewRoute`, `reviewExpandMotionPreviewRoute`)

## Capabilities

### New Capabilities
- `entry-ritual-web-preview`: Preview dos 7 estados do EntryRitual em web + dev, acessível via URL path segment com mock de dados inline. Permite inspecionar e iterar no componente real sem setup de dados.

### Modified Capabilities
- `dev-preview-route`: Expandir a spec existente para incluir a nova rota `/dev/entry-ritual/:state` como mais um preview route dev-only.

## Impact

- **`GapAssessment/src/screens/ImprovementCollectionScreen.tsx`** — Adicionar detecção de rota de preview (~10 linhas): se `route.name === 'EntryRitualPreview'`, usa mock snapshot em vez de carregar do AsyncStorage
- **`GapAssessment/src/navigation/entryRitualPreviewRoute.ts`** — NOVO: route resolver seguindo o padrão dos previews existentes
- **`GapAssessment/src/screens/entryRitualPreview/entryRitualPreviewData.ts`** — NOVO: fábrica de snapshots mockados para cada estado
- **`GapAssessment/src/screens/entryRitualPreview/EntryRitualPreviewShell.tsx`** — NOVO: shell com chrome de preview (seletor de estado, badge dev)
- **`GapAssessment/src/navigation/types.ts`** — Adicionar `EntryRitualPreview` ao `RootStackParamList`
- **`GapAssessment/src/navigation/RootNavigator.tsx`** — Registrar `Stack.Screen` condicional para `EntryRitualPreview`
- **`GapAssessment/App.tsx`** — Importar resolver, integrar no fluxo de initial route, passar flag `allowEntryRitualPreview`