const c = (v) => `hsl(var(--${v}) / <alpha-value>)`;
module.exports = {
  content: ['./index.html', './upt.js'],
  theme: {
    extend: {
      borderRadius: { lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' },
      colors: {
        background: c('background'), foreground: c('foreground'),
        card: { DEFAULT: c('card'), foreground: c('card-foreground') },
        primary: { DEFAULT: c('primary'), foreground: c('primary-foreground') },
        secondary: { DEFAULT: c('secondary'), foreground: c('secondary-foreground') },
        muted: { DEFAULT: c('muted'), foreground: c('muted-foreground') },
        accent: { DEFAULT: c('accent'), foreground: c('accent-foreground') },
        border: c('border'), input: c('input'), ring: c('ring'),
      },
      fontFamily: { heading: ['var(--font-heading)'], body: ['var(--font-body)'] },
    },
  },
  plugins: [],
};
