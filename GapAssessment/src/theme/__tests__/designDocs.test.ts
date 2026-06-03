import fs from 'node:fs';
import path from 'node:path';

function readRepoFile(...segments: string[]) {
  const filePath = path.resolve(__dirname, '..', '..', '..', '..', ...segments);
  return fs.readFileSync(filePath, 'utf8');
}

describe('design system documentation', () => {
  it('keeps the code sources of truth explicit across the design docs', () => {
    const designMd = readRepoFile('DESIGN.md');
    const designJson = readRepoFile('DESIGN.json');
    const designHtml = readRepoFile('docs', 'design-system.html');

    expect(designMd).toContain('GapAssessment/src/theme/tokens.ts');
    expect(designMd).toContain('GapAssessment/src/theme/deckThemes.ts');
    expect(designJson).toContain('GapAssessment/src/theme/tokens.ts');
    expect(designJson).toContain('GapAssessment/src/theme/deckThemes.ts');
    expect(designHtml).toContain('deckThemes.ts');
  });

  it('does not reintroduce the stale smoked-olive vocabulary', () => {
    const joinedDocs = [
      readRepoFile('DESIGN.md'),
      readRepoFile('DESIGN.json'),
      readRepoFile('docs', 'design-system.html'),
    ].join('\n').toLowerCase();

    expect(joinedDocs).not.toContain('smoked olive');
    expect(joinedDocs).not.toContain('smoked-olive');
  });
});
