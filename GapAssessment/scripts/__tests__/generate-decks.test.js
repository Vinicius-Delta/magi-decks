const fs = require('fs');
const os = require('os');
const path = require('path');

const { generateDeckData } = require('../generate-decks.cjs');

function writeDeck(directory, fileName, deck) {
  fs.writeFileSync(path.join(directory, fileName), JSON.stringify(deck, null, 2), 'utf8');
}

function createDeck(overrides = {}) {
  return {
    id: 'deck-a',
    title: 'Deck A',
    cards: [
      {
        id: 'deck-a-1',
        affirmacao: 'Affirmacao',
        tituloAcao: 'Titulo de acao',
        dica: 'Dica',
        passos: ['Passo 1'],
      },
    ],
    ...overrides,
  };
}

describe('generateDeckData', () => {
  let tempRoot;
  let inputDir;
  let outputFile;

  beforeEach(() => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'gapassessment-decks-'));
    inputDir = path.join(tempRoot, 'content');
    outputFile = path.join(tempRoot, 'generated.ts');
    fs.mkdirSync(inputDir, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  it('collects every deck source file into generated output', () => {
    writeDeck(inputDir, 'deck-a.json', createDeck());
    writeDeck(
      inputDir,
      'deck-b.json',
      createDeck({
        id: 'deck-b',
        title: 'Deck B',
        cards: [
          {
            id: 'deck-b-1',
            affirmacao: 'Outra afirmacao',
            tituloAcao: 'Outro titulo de acao',
            dica: 'Outra dica',
            passos: ['Outro passo'],
          },
        ],
      })
    );

    const decks = generateDeckData({ inputDir, outputFile });
    const generatedContent = fs.readFileSync(outputFile, 'utf8');

    expect(decks).toHaveLength(2);
    expect(generatedContent).toContain('deck-a');
    expect(generatedContent).toContain('deck-b');
  });

  it('fails when duplicate deck IDs are introduced', () => {
    writeDeck(inputDir, 'deck-a.json', createDeck());
    writeDeck(inputDir, 'deck-b.json', createDeck({ title: 'Deck B' }));

    expect(() => generateDeckData({ inputDir, outputFile })).toThrow("Duplicate deck ID 'deck-a'");
  });

  it('fails when duplicate card IDs are introduced within a deck', () => {
    writeDeck(
      inputDir,
      'deck-a.json',
      createDeck({
        cards: [
          {
            id: 'duplicate-card',
            affirmacao: 'Primeira',
            tituloAcao: 'Primeira acao',
            dica: 'Dica',
            passos: ['Passo 1'],
          },
          {
            id: 'duplicate-card',
            affirmacao: 'Segunda',
            tituloAcao: 'Segunda acao',
            dica: 'Dica 2',
            passos: ['Passo 2'],
          },
        ],
      })
    );

    expect(() => generateDeckData({ inputDir, outputFile })).toThrow("Duplicate card ID 'duplicate-card'");
  });

  it('fails when a required field is missing', () => {
    writeDeck(
      inputDir,
      'deck-a.json',
      {
        id: 'deck-a',
        title: 'Deck A',
        cards: [
          {
            id: 'deck-a-1',
            affirmacao: 'Affirmacao',
            tituloAcao: 'Titulo de acao',
            passos: ['Passo 1'],
          },
        ],
      }
    );

    expect(() => generateDeckData({ inputDir, outputFile })).toThrow("missing required field 'dica'");
  });
});
