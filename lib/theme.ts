/** Single source of design tokens — change here to restyle the whole app. */
export const colors = {
  bg: '#F6F4EF',
  surface: '#FFFFFF',
  surfaceAlt: '#EFECE4',
  ink: '#15171C',
  inkSoft: '#4A4E57',
  muted: '#8A8F99',
  line: '#E4E0D6',
  accent: '#1E4D40',
  accentSoft: '#DDEBE5',
  gold: '#B8893B',
  goldSoft: '#F5ECD9',
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  white: '#FFFFFF',
};

export const space = { xs: 6, sm: 10, md: 16, lg: 22, xl: 32 };
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

export const font = {
  display: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.6, color: colors.ink },
  title: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.3, color: colors.ink },
  body: { fontSize: 16, lineHeight: 23, color: colors.inkSoft },
  label: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.4, color: colors.muted, textTransform: 'uppercase' as const },
};

export const shadow = {
  shadowColor: '#15171C',
  shadowOpacity: 0.06,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
};
