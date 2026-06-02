## 1. Route Resolver e infraestrutura de navegação

- [x] 1.1 Criar `src/navigation/entryRitualPreviewRoute.ts` — route resolver que detecta `/dev/entry-ritual/:state`, valida o estado contra os 7 válidos, e retorna `'EntryRitualPreview'` ou `null` (default para `pre-reveal` se inválido ou ausente)
- [x] 1.2 Adicionar `EntryRitualPreview: { state: EntryRitualRenderableStatus }` ao `RootStackParamList` em `src/navigation/types.ts`
- [x] 1.3 Adicionar import e flag `allowEntryRitualPreview` em `App.tsx`, integrar no fluxo de `resolve*InitialRoute` no useEffect de bootstrap
- [x] 1.4 Adicionar `Stack.Screen` condicional para `EntryRitualPreview` no `RootNavigator.tsx` com `component={ImprovementCollectionScreen}` e `animation="fade"`
- [x] 1.5 Exportar `EntryRitualRenderableStatus` de `ImprovementCollectionScreen.tsx` (ou movê-lo para o types) para uso no route resolver

## 2. Dados mockados

- [x] 2.1 Criar `src/screens/entryRitualPreview/entryRitualPreviewData.ts` com fábrica de snapshots mockados para cada estado: loading, error, locked, pre-reveal, focus, completion, no-focus
- [x] 2.2 Garantir que os snapshots `focus` e `completion` incluam um `selectedItem` com dados reais de deck (usando `getDecks` com locale `pt-BR`)
- [x] 2.3 Garantir que o mock forneça `headerDeckProgress` com valores realistas de progresso por deck

## 3. PreviewShell com seletor de estado

- [x] 3.1 Criar `src/screens/entryRitualPreview/EntryRitualPreviewShell.tsx` — wrapper que renderiza:
  - Badge "DEV" no topo
  - Seletor horizontal de estado (chips para cada um dos 7 estados)
  - Destaque visual no chip ativo
  - Navega via `navigation.replace('EntryRitualPreview', { state })` ao trocar de chip

## 4. Modificação no ImprovementCollectionScreen

- [x] 4.1 Detectar `route.name === 'EntryRitualPreview'` no componente — se verdadeiro, pular o carregamento assíncrono (`reloadCollection`) e injetar snapshot mockado diretamente nos estados `snapshot`, `headerDeckProgress`, etc.
- [x] 4.2 Garantir que a injeção de mock aconteça cedo o suficiente para que animações de entrada (`screenEnterProgress`, `contentEnterProgress`) ocorram normalmente
- [x] 4.3 Envolver o componente em `EntryRitualPreviewShell` quando em modo preview (fornecer `navigation` e `state` do shell)

## 5. Verificação e ajustes finos

- [ ] 5.1 Verificar que `/dev/entry-ritual/pre-reveal` (default) funciona e exibe o facedown card com animação de respiração
- [ ] 5.2 Verificar que `/dev/entry-ritual/focus` exibe o `ReviewFocusCard` com dados reais de deck
- [ ] 5.3 Verificar que `/dev/entry-ritual/completion` exibe o `CompletionStateCard` com o item arquivado
- [ ] 5.4 Verificar que `/dev/entry-ritual/loading` exibe o card de loading
- [ ] 5.5 Verificar que `/dev/entry-ritual/error` exibe o card de erro com "Tentar novamente"
- [ ] 5.6 Verificar que `/dev/entry-ritual/locked` exibe o `LockedRitualState` com ribbon
- [ ] 5.7 Verificar que `/dev/entry-ritual/no-focus` exibe o `EmptyStateCard`
- [ ] 5.8 Verificar que navegação entre estados via chips funciona e atualiza a URL
- [ ] 5.9 Verificar que a rota não está disponível em produção ou native
- [ ] 5.10 Verificar que URL inválida (`/dev/entry-ritual/invalid`) redireciona para `pre-reveal`