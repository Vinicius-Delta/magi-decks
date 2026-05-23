import { parseStartupLocaleFromPath, resolveStartupLocaleOverride } from '../startupLocaleOverride';

describe('startupLocaleOverride', () => {
  it('supports en URL suffix override', () => {
    expect(parseStartupLocaleFromPath('/en')).toBe('en');
  });

  it('supports pt-BR URL suffix override', () => {
    expect(parseStartupLocaleFromPath('/pt-BR')).toBe('pt-BR');
  });

  it('ignores unsupported URL suffix override values', () => {
    expect(parseStartupLocaleFromPath('/es')).toBeNull();
  });

  it('parses override only on web', () => {
    expect(resolveStartupLocaleOverride({ platformOS: 'ios', pathname: '/en' })).toBeNull();
    expect(resolveStartupLocaleOverride({ platformOS: 'android', pathname: '/pt-BR' })).toBeNull();
    expect(resolveStartupLocaleOverride({ platformOS: 'web', pathname: '/en' })).toBe('en');
  });
});
