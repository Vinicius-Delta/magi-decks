> Legacy note: this file is historical and non-canonical.
> Canonical sources: /PRODUCT.md, /CONTEXT.md, and active specs under /openspec/specs/*.

# MVP Requirements — Gap Assessment Mobile App

> **Status:** Finalizado após sessão de revisão (grill-me). Todas as decisões abaixo foram validadas.

---

## 1. Core User

- **Público-alvo do MVP:** Designers de produto/UX em busca ativa de recolocação
- **Não incluir no MVP:** PMs (podem ser adicionados em iteração futura)
- **Por que designers primeiro:** A necessidade mais urgente é portfólio visual + currículo ATS-friendly, e já existe material de referência para currículo de designers

---

## 2. Job-to-be-Done (JTBD)

- **JTBD primário do MVP:** "Help me identify what's missing in my materials so I know what to improve" — **diagnóstico / gap assessment**
- **Não é o foco do MVP:** Planejamento semanal ("Help me plan what to do next this week") — pode vir em versão futura
- **Tonalidade:** Ferramenta de diagnóstico tática, não um coaching companion

---

## 3. Relação com a Extensão Chrome

- **Independentes:** Mobile app e extensão Chrome são produtos separados que **não trocam dados**
- **Relação conceitual:** Ambos ajudam na busca ativa de emprego, mas sem integração técnica
- **Extensão:** Continua sendo o caminho principal para avaliação de vagas
- **Mobile:** Foco em diagnóstico e melhoria de materiais (CV e portfólio)
- **Integração futura:** Se a validação mostrar demanda, pode-se implementar sync depois

---

## 4. Fluxo do Usuário

```
Tela Inicial → Escolhe um Deck → Sequência de Cards → Tela de Revisão → Tela Inicial
```

1. **Tela Inicial:** Usuário vê os decks disponíveis com indicadores de progresso
2. **Escolhe um deck:** Toca no deck desejado (Currículo, Portfólio ou LinkedIn)
3. **Sequência de cards:** Cada card apresenta uma afirmação + dica + passos. Usuário marca "Já fiz" ou "Preciso melhorar"
4. **Fim do deck:** Cards marcados como "Preciso melhorar" são exibidos em lista expansível para revisão opcional
5. **Retorno à tela inicial:** Deck concluído mostra badge de completo e progresso atualizado

### Fluxo detalhado por tela

#### Tela Inicial
- Título do app
- 3 decks iniciais: **Currículo** (12 cards), **Portfólio** (10 cards) e **LinkedIn** (11 cards)
- Cada deck mostra indicador de progresso (ex: "5/12 verificados")
- Deck completo mostra badge ✅ e porcentagem de "itens ok"
- Botão "Refazer" no deck completo (arquiva resultado anterior)
- Sem onboarding — usuário cai direto nesta tela

#### Tela do Card (interação principal)
- Deck + número do card (ex: "Card 4 de 12")
- Estrutura do card:
  - **Afirmação:** O que está sendo avaliado (ex: "Meu currículo está em formato Word/Google Docs")
  - **Dica:** Por que isso importa (ex: "PDFs do Figma não são legíveis por ATS...")
  - **Passos:** Ações específicas (ex: "1. Exporte do Figma 2. Cole no Google Docs...")
- Interação: **Botões + Swipe horizontal**
  - Swipe **right** ou botão **✅ "Já fiz"**
  - Swipe **left** ou botão **😬 "Preciso melhorar"**
- Animação suave de transição entre cards

#### Tela de Revisão
- Lista vertical com todos os cards marcados como "Preciso melhorar"
- Cada item mostra: título do card + resumo da dica
- Tocar no item expande para ver detalhes completos (dica + passos)
- Botão "Voltar ao início" no topo

---

## 5. Anatomia do Card

```
┌─────────────────────────────────────┐
│ Deck: Currículo — Card 4 de 12     │
│                                     │
│ 📋 "Meu currículo está em formato  │
│    Word/Google Docs"                │
│                                     │
│ 💡 PDFs do Figma não seguem        │
│    estrutura linear. ATS lê o       │
│    texto de forma caótica.          │
│                                     │
│ 👣 1. Exporte texto do Figma       │
│    2. Cole no Google Docs           │
│    3. Ajuste formatação simples     │
│                                     │
│  ┌─────────┐      ┌────────────┐   │
│  │ 😬 Não  │      │ ✅ Já fiz  │   │
│  │   fiz   │      │            │   │
│  └─────────┘      └────────────┘   │
└─────────────────────────────────────┘
```

---

## 6. Decks

### Deck 1: Currículo (12 cards)
Ordem fixa (do fundamental ao avançado):

| # | Afirmação |
|:-:|-----------|
| 1 | "Meu currículo está em formato Word/Google Docs" |
| 2 | "Meu currículo tem estrutura linear e escaneável" |
| 3 | "Meu currículo é visualmente simples (sem excesso de design)" |
| 4 | "Minhas seções são claras e bem organizadas (contato, experiência, educação)" |
| 5 | "Meu currículo não contém imagens, ícones ou gráficos" |
| 6 | "Eu adapto meu currículo para cada vaga específica" |
| 7 | "Minhas experiências têm métricas e resultados, não só descrições" |
| 8 | "Meu currículo inclui palavras-chave relevantes para a vaga" |
| 9 | "Minhas informações de contato estão claras no topo do currículo" |
| 10 | "Meu currículo tem nome de arquivo profissional (ex: Nome_CV_2026.pdf)" |
| 11 | "Meu perfil do LinkedIn está consistente com meu currículo" |
| 12 | "Eu tenho versões diferentes do currículo para tipos diferentes de vaga" |

**Fonte do conteúdo:** Curado manualmente baseado no material de referência existente

### Deck 2: Portfólio / Case Studies (10 cards)
Ordem fixa (do fundamental ao avançado):

| # | Afirmação |
|:-:|-----------|
| 1 | "Meus estudos de caso têm narrativa clara (problema → processo → solução → impacto)" |
| 2 | "Cada case começa com o problema claramente definido" |
| 3 | "Meus cases mostram o processo de design (pesquisa, ideação, prototipação, testes)" |
| 4 | "Meu papel em cada projeto está claro (o que eu fiz vs. o time)" |
| 5 | "Cada case mostra impacto mensurável (métricas, resultados)" |
| 6 | "Meus cases mencionam desafios reais e aprendizados" |
| 7 | "Meu portfólio tem consistência visual entre os cases" |
| 8 | "Meus estudos de caso são concisos (3-5 min de leitura)" |
| 9 | "Meu portfólio funciona bem em mobile" |
| 10 | "Meu portfólio tem formas claras de contato e CTA" |

**Fonte do conteúdo:** Curado manualmente (a escrever)

### Deck 3: LinkedIn (11 cards)
Ordem fixa (do fundamental ao avançado):

| # | Afirmação |
|:-:|-----------|
| 1 | "Minha foto de perfil e minha capa parecem atuais e profissionais" |
| 2 | "Minha headline usa os termos exatos das vagas e perfis que quero atrair" |
| 3 | "Minha seção Sobre comunica minhas hard skills com foco claro no tipo de vaga que busco" |
| 4 | "Minhas Skills e meus Serviços reforçam minhas melhores especialidades" |
| 5 | "Meu Open to Work está configurado para as vagas, formatos e locais que eu aceitaria hoje" |
| 6 | "Minhas experiências descrevem responsabilidades, ferramentas e resultados com palavras-chave fortes" |
| 7 | "Meus projetos estão documentados com objetivo, desafio, ferramentas e links úteis" |
| 8 | "Minha seção Featured destaca meus melhores trabalhos e minhas credenciais mais valiosas" |
| 9 | "Minha educação e minhas certificações reforçam a direção profissional que eu quero comunicar" |
| 10 | "Idiomas e perfil secundário estão preparados para o mercado em que quero competir" |
| 11 | "Meu perfil tem recomendações suficientes para adicionar prova social confiável" |

**Fonte do conteúdo:** Curado manualmente a partir da pesquisa em `documentation/dicas/Dicas Linkedin.md`

---

## 7. Dados e Persistência

- **Persistência local** (armazenamento no dispositivo)
- **Sem login/criação de conta**
- Progresso salvo automaticamente: decks concluídos, cards respondidos
- Se o app for desinstalado, o progresso é perdido
- **Sem sincronização em nuvem** no MVP

---

## 8. Tecnologia

- **Framework:** React Native com Expo
- **Plataformas:** iOS e Android (simultaneamente)
- **Sem backend:** Todo o conteúdo é estático/embarcado no app
- **Armazenamento:** AsyncStorage ou SQLite local

---

## 9. Definição de Sucesso (Métricas)

Métricas observáveis (sem feedback explícito do usuário):

| Métrica | O que mede | Como coletar |
|---------|-----------|--------------|
| **Taxa de conclusão do deck** | Quantos usuários chegam ao fim de um deck | Armazenamento local |
| **Taxa de retorno** | Usuário completou 1 deck e voltou para fazer outro | Armazenamento local |

**Critério de validação:** Se >50% dos usuários que abrem o app concluem pelo menos 1 deck, e destes >30% voltam para fazer outro deck, o formato está validado.

---

## 10. Interações Mobile Não-Negociáveis

Todas as interações abaixo precisam ser **polidas** (sem delays, engasgos ou bugs):

1. **Swipe horizontal nos cards** (direita = "Já fiz", esquerda = "Preciso melhorar")
2. **Botões "Já fiz" / "Preciso melhorar"** (fallback do swipe)
3. **Transição animada entre cards**
4. **Navegação entre telas** (início → deck → cards → revisão → início)

---

## 11. Fora do Escopo do MVP

- Planejamento semanal / roadmap de ações
- Login e autenticação
- Sincronização com extensão Chrome
- Conteúdo gerado por IA
- Dashboard avançado ou analytics
- Upload de currículo/portfólio para análise
- Suporte a PMs
- Push notifications
- Modo escuro

