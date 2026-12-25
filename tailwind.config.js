/** @type {import('tailwindcss').Config} */

// Every colour resolves to a CSS variable declared in src/index.css, so the light and
// dark themes are defined in one place and views never hard-code a palette.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (family, steps) => Object.fromEntries(steps.map((s) => [s, token(`${family}-${s}`)]));

const NEUTRAL_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950];
const HUE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const neutral = scale('n', NEUTRAL_STEPS);
const accent = { ...scale('a', HUE_STEPS), 450: token('a-400') };
const success = scale('ok', HUE_STEPS);
const warning = scale('wa', HUE_STEPS);
const high = scale('hi', HUE_STEPS);
const danger = scale('da', HUE_STEPS);

// Gradients are intentionally flat: they paint their first colour only.
const flat = 'linear-gradient(var(--tw-gradient-from), var(--tw-gradient-from))';

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        slate: neutral,
        gray: neutral,
        ink: token('ink'),
        // Decorative hues all resolve to the single accent.
        cyan: accent, sky: accent, blue: accent, indigo: accent, violet: accent,
        purple: accent, fuchsia: accent, pink: accent, teal: accent,
        // Hues that carry meaning.
        emerald: success, green: success,
        amber: warning, yellow: warning,
        orange: high,
        red: danger, rose: danger,
      },
      textColor: { white: token('ink') },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.75rem', { lineHeight: '1.125rem' }],
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
        sm: ['0.9375rem', { lineHeight: '1.5rem' }],
      },
      fontWeight: { bold: '600', extrabold: '600', black: '600' },
      borderRadius: { lg: '4px', xl: '4px', '2xl': '6px', '3xl': '6px' },
      boxShadow: {
        sm: 'none', md: 'none', lg: 'none', inner: 'none',
        xl: '0 8px 24px rgb(var(--shadow) / 0.12)',
        '2xl': '0 16px 48px rgb(var(--shadow) / 0.2)',
      },
      backgroundImage: {
        'gradient-to-r': flat, 'gradient-to-l': flat, 'gradient-to-b': flat,
        'gradient-to-t': flat, 'gradient-to-br': flat, 'gradient-to-tr': flat,
      },
      backdropBlur: { sm: '0', DEFAULT: '0', md: '0', lg: '0', xl: '0', '2xl': '0' },
    },
  },
  plugins: [],
}
