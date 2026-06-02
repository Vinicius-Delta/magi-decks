# Entry Ritual — Estados

/dev/entry-ritual/pre-reveal — Default, facedown card com animação de respiração
/dev/entry-ritual/focus — ReviewFocusCard com dados reais do deck
/dev/entry-ritual/completion — CompletionStateCard com item arquivado
/dev/entry-ritual/loading — Card de loading (skeleton)
/dev/entry-ritual/error — Card de erro com "Tentar novamente"
/dev/entry-ritual/locked — LockedRitualState com ribbon
/dev/entry-ritual/no-focus — EmptyStateCard
/dev/entry-ritual/invalid — Redireciona para pre-reveal
/dev/entry-ritual — Redireciona para pre-reveal

## Estados do Snapshot (dados do servidor/storage)

Definidos no tipo `EntryRitualSnapshot` em `GapAssessment/src/screens/entryRitualData.ts`:

| Estado | Significado |
|---|---|
| **`locked`** | O ritual ainda não foi desbloqueado. O usuário não completou decks suficientes ou não atingiu o threshold de desbloqueio. |
| **`pre-reveal`** | O ritual está desbloqueado e há um foco disponível, mas ainda não foi revelado. O usuário vê o card virado pra baixo ("facedown") e pode tocá-lo para revelar. |
| **`focus`** | O foco do dia foi revelado. O usuário está na sessão de foco, com um card de ação específico para revisar. |
| **`completion`** | O foco foi completado (o usuário respondeu "ja-fiz"). Mostra uma tela de conclusão com o item arquivado. |
| **`no-focus`** | O ritual está desbloqueado, mas não há itens elegíveis para foco (todos já foram feitos ou nenhum card precisa de melhoria). |

## Estados Renderizáveis (UI)

Além dos 5 do snapshot, a UI adiciona 2 estados transientes:

| Estado | Significado |
|---|---|
| **`loading`** | Dados estão sendo carregados (requisição em andamento). Estado inicial ao entrar na tela ou ao recarregar. |
| **`error`** | O carregamento do snapshot falhou. Mostra uma card de erro com opção de "Tentar novamente" ou "Voltar". |

Total: **7 estados**.

## Máquina de Estados

```
                    ┌──────────┐
                    │  loading │  (transiente)
                    └────┬─────┘
                         │
                    ┌────▼─────┐         ┌──────────┐
                    │  error   │◄────────│  loading │
                    └────┬─────┘  retry  └──────────┘
                         │
                    ┌────▼─────┐
                    │  locked  │  (não desbloqueado)
                    └────┬─────┘
                         │  unlock
                    ┌────▼──────┐
                    │ pre-reveal │  (card virado)
                    └────┬──────┘
                         │  tap to reveal
                    ┌────▼───┐
                    │  focus │  (sessão ativa)
                    └────┬───┘
                         │  complete
                    ┌────▼───────┐
                    │ completion │  (concluído)
                    └────────────┘

  Também possível:
    pre-reveal ──► no-focus  (se não há itens elegíveis ao revelar)
    focus ───────► completion (após responder o card)
```

## Onde cada estado é renderizado

No componente `ImprovementCollectionScreen.tsx`:

| Estado | Componente | testID |
|---|---|---|
| `loading` | Card de loading simples | `entry-ritual-loading` |
| `error` | Card de erro com ações | `entry-ritual-state-error` |
| `locked` | `LockedRitualState` (card + ribbon) | `entry-ritual-state-locked` |
| `pre-reveal` | `FacedownRitualCard` (animação de flip) | `entry-ritual-pre-reveal` |
| `focus` | `ReviewFocusCard` + ações | `entry-ritual-focus-*` |
| `completion` | `CompletionStateCard` | `entry-ritual-state-completion` |
| `no-focus` | `EmptyStateCard` | `entry-ritual-state-no-focus` |

## Visibilidade do Progress Header

- **Ativos** (progresso visível): `pre-reveal`, `no-focus`, `completion`, `focus`
- **Não ativos** (progresso oculto): `locked`, `loading`, `error`

Guarda condicional:

```tsx
!isLoading && !hasLoadError && snapshot?.status !== 'locked'
```
