import type { DemoCard, DemoLocale, DemoThemeId } from '@/lib/demoTypes';

const DEMO_CARD_ORDER = [
  { id: 'resume-target-role', themeId: 'curriculo' },
  { id: 'resume-recent-proof', themeId: 'curriculo' },
  { id: 'portfolio-context', themeId: 'portfolio' },
  { id: 'portfolio-relevance', themeId: 'portfolio' },
  { id: 'linkedin-positioning', themeId: 'linkedin' },
  { id: 'linkedin-proof', themeId: 'linkedin' },
] as const satisfies ReadonlyArray<{ id: string; themeId: DemoThemeId }>;

export type DemoCardId = typeof DEMO_CARD_ORDER[number]['id'];

type LocalizedCardCopy = Omit<DemoCard, 'id' | 'themeId'>;

const DEMO_CARD_COPY: Record<DemoLocale, Record<DemoCardId, LocalizedCardCopy>> = {
  en: {
    'resume-target-role': {
      affirmacao: 'The target role is obvious in six seconds.',
      dica: 'Lead with role fit, not a generic summary.',
      tituloAcao: 'Make the target role obvious fast',
      passos: [
        'Name the role or direction in the top section.',
        'Move the strongest matching proof into the first screenful.',
      ],
    },
    'resume-recent-proof': {
      affirmacao: 'Recent impact is visible before older responsibilities.',
      dica: 'Hiring readers scan for proof, numbers, and relevance first.',
      tituloAcao: 'Pull recent proof above older duties',
      passos: [
        'Promote one recent quantified result near the top.',
        'Condense older responsibility bullets that bury the stronger proof.',
      ],
    },
    'portfolio-context': {
      affirmacao: 'Each project shows the problem, your role, and the outcome.',
      dica: 'A polished gallery is not enough without decision context.',
      tituloAcao: 'Add decision context to each project',
      passos: [
        'State the problem, your contribution, and the result in plain language.',
        'Cut decorative copy that delays the real case-study signal.',
      ],
    },
    'portfolio-relevance': {
      affirmacao: 'The portfolio quickly shows work that matches the next application.',
      dica: 'Lead with the most relevant work, not the broadest archive.',
      tituloAcao: 'Surface the most relevant work first',
      passos: [
        'Move the most target-role-aligned project into the first scroll.',
        'Remove or demote work that distracts from the next application.',
      ],
    },
    'linkedin-positioning': {
      affirmacao: 'The headline and about section say what you do and who you help.',
      dica: 'Generic labels waste the fastest LinkedIn scan.',
      tituloAcao: 'Clarify the positioning in the profile intro',
      passos: [
        'Replace generic titles with a more specific role-and-value statement.',
        'Use the about section to support that positioning with concrete proof.',
      ],
    },
    'linkedin-proof': {
      affirmacao: 'Featured or experience sections show recent proof, not just titles.',
      dica: 'Profile claims land better when visible proof sits close to them.',
      tituloAcao: 'Pair profile claims with visible proof',
      passos: [
        'Add one featured artifact or result that backs the profile promise.',
        'Rewrite a recent experience entry around impact instead of duties alone.',
      ],
    },
  },
  'pt-BR': {
    'resume-target-role': {
      affirmacao: 'A vaga-alvo fica obvia em seis segundos.',
      dica: 'Abra com aderencia a vaga, nao com um resumo generico.',
      tituloAcao: 'Deixe a vaga-alvo obvia logo no inicio',
      passos: [
        'Nomeie a vaga ou direcao logo no topo.',
        'Puxe a prova mais forte e alinhada para a primeira tela.',
      ],
    },
    'resume-recent-proof': {
      affirmacao: 'O impacto recente aparece antes das responsabilidades antigas.',
      dica: 'Quem avalia procura prova, numeros e aderencia primeiro.',
      tituloAcao: 'Traga a prova recente acima das atribuicoes antigas',
      passos: [
        'Promova um resultado recente com numero para a parte alta do curriculo.',
        'Enxugue bullets antigos que escondem a prova mais forte.',
      ],
    },
    'portfolio-context': {
      affirmacao: 'Cada projeto mostra o problema, o seu papel e o resultado.',
      dica: 'Um portfolio bonito nao basta sem contexto de decisao.',
      tituloAcao: 'Adicione contexto de decisao a cada projeto',
      passos: [
        'Explique problema, contribuicao e resultado em linguagem direta.',
        'Corte texto decorativo que atrasa o sinal real do case.',
      ],
    },
    'portfolio-relevance': {
      affirmacao: 'O portfolio mostra rapido o trabalho mais alinhado a proxima candidatura.',
      dica: 'Abra com o trabalho mais relevante, nao com o arquivo mais amplo.',
      tituloAcao: 'Coloque o trabalho mais relevante primeiro',
      passos: [
        'Leve para o primeiro scroll o projeto mais alinhado a vaga-alvo.',
        'Remova ou rebaixe trabalhos que desviam da proxima candidatura.',
      ],
    },
    'linkedin-positioning': {
      affirmacao: 'O headline e o sobre dizem o que voce faz e para quem voce gera valor.',
      dica: 'Rotulos genericos desperdicam a leitura mais rapida do LinkedIn.',
      tituloAcao: 'Esclareca o posicionamento na abertura do perfil',
      passos: [
        'Troque titulos genericos por uma declaracao mais especifica de papel e valor.',
        'Use o sobre para sustentar esse posicionamento com prova concreta.',
      ],
    },
    'linkedin-proof': {
      affirmacao: 'Featured ou experiencia mostram prova recente, nao so cargos.',
      dica: 'Promessas do perfil convencem mais quando a prova visivel fica por perto.',
      tituloAcao: 'Conecte as promessas do perfil com prova visivel',
      passos: [
        'Adicione um artefato ou resultado em destaque que comprove a proposta do perfil.',
        'Reescreva uma experiencia recente em torno de impacto, nao so de atribuicoes.',
      ],
    },
  },
};

function assertStableCardIds() {
  const expectedIds = DEMO_CARD_ORDER.map((card) => card.id);

  (Object.keys(DEMO_CARD_COPY) as DemoLocale[]).forEach((locale) => {
    const localizedIds = Object.keys(DEMO_CARD_COPY[locale]);

    if (localizedIds.length !== expectedIds.length) {
      throw new Error(`Demo card count mismatch for locale "${locale}".`);
    }

    expectedIds.forEach((expectedId) => {
      if (!localizedIds.includes(expectedId)) {
        throw new Error(`Missing stable demo card id "${expectedId}" for locale "${locale}".`);
      }
    });
  });
}

assertStableCardIds();

export function getDemoDeck(locale: DemoLocale): DemoCard[] {
  return DEMO_CARD_ORDER.map(({ id, themeId }) => ({
    id,
    themeId,
    ...DEMO_CARD_COPY[locale][id],
  }));
}

export const DEMO_CARD_COUNT = DEMO_CARD_ORDER.length;

