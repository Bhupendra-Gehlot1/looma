/**
 * Tailwind, configured for shadcn/ui with CRED's palette.
 *
 * shadcn components are written against *semantic* tokens (`bg-background`,
 * `text-muted-foreground`, `border-input`…) that resolve to CSS variables. That
 * indirection is the point: the variables live in one place (styles.css), so
 * the whole app is re-themed from there rather than by editing components.
 *
 * The variable *values* are CRED's, carried over from `@cred/rhythm-tokens`,
 * which this replaces. That plugin overwrote Tailwind's palette and type scale
 * wholesale, which shadcn cannot work with — its components need the default
 * scale plus the semantic names. So the tokens are transcribed by hand instead,
 * and the result still reads as CRED while being ours to change.
 */
import tailwindcssAnimate from 'tailwindcss-animate';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Status colours, still rhythm's. Named by meaning so a status pill
        // never hardcodes a hex.
        /** Links and inline actions — NeoPOP's `info`. Primary is pop black now. */
        info: 'hsl(var(--info))',
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))',
        },
        /** The dark rail. CRED's palette is dark-first; this is its `black`. */
        rail: {
          DEFAULT: 'hsl(var(--rail))',
          foreground: 'hsl(var(--rail-foreground))',
          muted: 'hsl(var(--rail-muted))',
          accent: 'hsl(var(--rail-accent))',
          raised: 'hsl(var(--rail-raised))',
        },
      },
      /*
       * NeoPOP is square. Every named radius resolves to the one variable, so
       * the components keep their `rounded-lg` intent and the theme decides.
       * `rounded-full` is left alone: status dots and icon discs stay round.
       */
      borderRadius: {
        DEFAULT: 'var(--radius)',
        sm: 'var(--radius)',
        md: 'var(--radius)',
        lg: 'var(--radius)',
        xl: 'var(--radius)',
        '2xl': 'var(--radius)',
      },
      fontFamily: {
        // CRED's faces, still loaded from @cred/rhythm-fonts.
        sans: ['Inter', 'gilroy', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // One family throughout: Gilroy at heavier weights does the display work.
        display: ['Inter', 'gilroy', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Only for typing identifiers and code; names on screen stay in Gilroy.
        mono: ['"SF Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: 'none',
        lift: '0 16px 40px -16px hsl(var(--foreground) / 0.25)',
        rail: 'inset -1px 0 0 rgba(255, 255, 255, 0.08)',
        /*
         * NeoPOP's "plunk": a solid extrusion down and to the right. Stacked
         * one-pixel steps rather than one 3px offset, so the corners chamfer
         * diagonally and the face reads as a raised block, not a drop shadow.
         * The colour is `--edge`, set per variant.
         */
        plunk: '1px 1px 0 0 var(--edge), 2px 2px 0 0 var(--edge), 3px 3px 0 0 var(--edge)',
        'plunk-lg':
          '1px 1px 0 0 var(--edge), 2px 2px 0 0 var(--edge), 3px 3px 0 0 var(--edge), 4px 4px 0 0 var(--edge), 5px 5px 0 0 var(--edge)',
      },
      letterSpacing: {
        pop: '0.2px',
        label: '2px',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'rise-in': 'rise-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1) both',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
