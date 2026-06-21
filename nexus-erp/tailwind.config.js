/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        'brand-50':  '#eef2ff', 'brand-100': '#e0e7ff', 'brand-200': '#c7d2fe',
        'brand-300': '#a5b4fc', 'brand-400': '#818cf8', 'brand-500': '#6366f1',
        'brand-600': '#4f46e5', 'brand-700': '#4338ca', 'brand-800': '#3730a3', 'brand-900': '#312e81',

        // Semantic colours — all reference CSS variables so dark mode works automatically
        primary:                   'var(--color-primary)',
        'primary-container':       'var(--color-primary-container)',
        'on-primary':              'var(--color-on-primary)',
        'on-primary-container':    'var(--color-on-primary-container)',
        'on-primary-fixed-variant':'var(--color-on-primary-fixed-variant)',
        'primary-fixed':           'var(--color-primary-fixed)',
        'on-primary-fixed':        'var(--color-on-primary-fixed)',

        secondary:                 'var(--color-secondary)',
        'secondary-container':     'var(--color-secondary-container)',
        'on-secondary-container':  'var(--color-on-secondary-container)',
        'secondary-fixed':         'var(--color-secondary-fixed)',
        'secondary-fixed-dim':     'var(--color-secondary-fixed-dim)',
        'on-secondary-fixed':      'var(--color-on-secondary-fixed)',

        tertiary:                  'var(--color-tertiary)',
        'tertiary-fixed':          'var(--color-tertiary-fixed)',
        'on-tertiary-fixed':       'var(--color-on-tertiary-fixed)',
        'on-tertiary-fixed-variant':'var(--color-on-tertiary-fixed-variant)',

        error:                     'var(--color-error)',
        'error-container':         'var(--color-error-container)',
        'on-error':                'var(--color-on-error)',
        'on-error-container':      'var(--color-on-error-container)',

        background:                'var(--color-background)',
        'on-background':           'var(--color-on-background)',

        surface:                   'var(--color-surface)',
        'surface-raised':          'var(--color-surface-raised)',
        'surface-overlay':         'var(--color-surface-overlay)',
        'surface-dim':             'var(--color-surface-dim)',
        'surface-variant':         'var(--color-surface-variant)',
        'surface-container':       'var(--color-surface-container)',
        'surface-container-low':   'var(--color-surface-container-low)',
        'surface-container-lowest':'var(--color-surface-container-lowest)',
        'surface-container-high':  'var(--color-surface-container-high)',

        'on-surface':              'var(--color-on-surface)',
        'on-surface-variant':      'var(--color-on-surface-variant)',
        'on-surface-muted':        'var(--color-on-surface-muted)',
        'on-surface-subtle':       'var(--color-on-surface-subtle)',

        outline:                   'var(--color-outline)',
        'outline-variant':         'var(--color-outline-variant)',
        'inverse-surface':         'var(--color-inverse-surface)',

        // Sidebar tokens
        'sidebar-bg':              'var(--color-sidebar-bg)',
        'sidebar-active':          'var(--color-sidebar-active)',
        'sidebar-hover':           'var(--color-sidebar-hover)',
        'sidebar-text':            'var(--color-sidebar-text)',
        'sidebar-active-text':     'var(--color-sidebar-active-text)',
      },
      spacing: {
        xs: 'var(--spacing-xs)',
        sm: 'var(--spacing-sm)',
        md: 'var(--spacing-md)',
        lg: 'var(--spacing-lg)',
        xl: 'var(--spacing-xl)',
        'sidebar-width': 'var(--spacing-sidebar-width)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius-DEFAULT)',
        lg:      'var(--radius-lg)',
        xl:      'var(--radius-xl)',
        '2xl':   'var(--radius-2xl)',
        full:    'var(--radius-full)',
      },
      boxShadow: {
        card:       'var(--shadow-card)',
        'card-hover':'var(--shadow-card-hover)',
        glow:       'var(--shadow-glow)',
        sm:         'var(--shadow-sm)',
        DEFAULT:    'var(--shadow-DEFAULT)',
        md:         'var(--shadow-md)',
        lg:         'var(--shadow-lg)',
        xl:         'var(--shadow-xl)',
      },
      fontFamily: {
        // Generic aliases
        headline:     ['"Manrope"', '"Poppins"', 'sans-serif'],
        body:         ['"Inter"', 'sans-serif'],
        mono:         ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        // Design-system scale aliases → generates font-display-lg, font-headline-*, font-body-*, font-label-*
        'display-lg':  ['"Manrope"', '"Poppins"', 'sans-serif'],
        'headline-lg': ['"Manrope"', '"Poppins"', 'sans-serif'],
        'headline-md': ['"Manrope"', '"Poppins"', 'sans-serif'],
        'headline-sm': ['"Manrope"', '"Poppins"', 'sans-serif'],
        'body-lg':     ['"Inter"', 'sans-serif'],
        'body-md':     ['"Inter"', 'sans-serif'],
        'label-md':    ['"Inter"', 'sans-serif'],
        'label-sm':    ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        // Design-system type scale used as Tailwind utilities
        'display-lg':  ['2.25rem', { lineHeight: '1.2',  fontWeight: '800' }],
        'headline-lg': ['1.75rem', { lineHeight: '1.25', fontWeight: '700' }],
        'headline-md': ['1.375rem',{ lineHeight: '1.3',  fontWeight: '700' }],
        'headline-sm': ['1.125rem',{ lineHeight: '1.35', fontWeight: '700' }],
        'body-lg':     ['1rem',    { lineHeight: '1.65', fontWeight: '400' }],
        'body-md':     ['0.9375rem',{ lineHeight: '1.6', fontWeight: '400' }],
        'label-md':    ['0.8125rem',{ lineHeight: '1.4', fontWeight: '600' }],
        'label-sm':    ['0.75rem', { lineHeight: '1.4',  fontWeight: '600' }],
      },
    },
  },
  plugins: [],
}
