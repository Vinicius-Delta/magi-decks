import { resolveInitialLocale } from '../resolveInitialLocale';

describe('resolveInitialLocale', () => {
  it('uses startup override over saved preference', () => {
    expect(
      resolveInitialLocale({
        startupOverride: 'en',
        savedLocale: 'pt-BR',
        deviceLocale: 'pt-BR',
      })
    ).toBe('en');
  });

  it('falls back to saved preference when no startup override exists', () => {
    expect(
      resolveInitialLocale({
        startupOverride: null,
        savedLocale: 'en',
        deviceLocale: 'pt-BR',
      })
    ).toBe('en');
  });

  it('falls back to device locale when startup override is unsupported and ignored', () => {
    expect(
      resolveInitialLocale({
        startupOverride: null,
        savedLocale: null,
        deviceLocale: 'pt-BR',
      })
    ).toBe('pt-BR');
  });
});
