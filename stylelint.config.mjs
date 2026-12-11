/**
 * Principle 2 (CLAUDE.md §3): components never hold raw values.
 *
 * `declaration-strict-value` makes that mechanical: the properties below must be
 * fed by a custom property (or one of the few literals we agreed are fine —
 * `0`, `1px` hairlines, `inherit`, `currentColor`, percentages).
 *
 * `tokens.css` is where the raw values are allowed to exist. It is generated,
 * and ignored here.
 */

/**
 * Properties that must read a token, never a literal.
 *
 * Scoped to the properties that actually carry a design value. `transition-property`
 * and `animation-name` name other properties, and `border-collapse` is a mode, not a
 * measurement — putting those in scope only teaches people to silence the rule.
 */
const tokenOnly = [
  '/color$/',
  '/^background/',
  '/^border(-(block|inline))?(-(start|end))?(-(color|width|style))?$/',
  '/^border-radius$/',
  '/^outline(-(color|width|offset))?$/',
  '/^font(-(family|size|weight))?$/',
  '/^letter-spacing$/',
  '/^line-height$/',
  '/^gap$/',
  '/^row-gap$/',
  '/^column-gap$/',
  '/^margin/',
  '/^padding/',
  '/^inset/',
  '/^top$/',
  '/^right$/',
  '/^bottom$/',
  '/^left$/',
  '/^transition-(duration|delay|timing-function)$/',
  '/^animation-(duration|delay|timing-function)$/',
  '/^z-index$/',
  'fill',
  'stroke',
];

export default {
  extends: ['stylelint-config-standard'],
  plugins: ['stylelint-declaration-strict-value'],
  overrides: [
    {
      /*
       * A @font-face block names a literal family and a literal weight:
       * that is what the at-rule is for, and there is no token that could
       * stand in without making the declaration circular. The file holds
       * nothing else.
       */
      files: ['src/styles/fonts.css'],
      rules: {
        'scale-unlimited/declaration-strict-value': null,
        'font-family-name-quotes': null,
      },
    },
    {
      files: ['**/*.astro'],
      customSyntax: 'postcss-html',
    },
  ],
  ignoreFiles: ['dist/**', '.astro/**', 'node_modules/**', 'reference/**', 'src/styles/tokens.css'],
  rules: {
    /*
     * Astro's own escape hatch. Scoped styles cannot reach content injected
     * with `set:html` (a tool's SVG mark) or rendered from MDX, so `:global`
     * is the only way to style it — and the only way.
     */
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],

    'scale-unlimited/declaration-strict-value': [
      tokenOnly,
      {
        ignoreValues: [
          '0',
          'none',
          'auto',
          'inherit',
          'initial',
          'unset',
          'currentColor',
          'currentcolor',
          'transparent',
          'normal',
          // Line styles are a shape, not a measurement.
          'solid',
          'dashed',
          'dotted',
          // Hairlines, and the focus ring, are device pixels on purpose.
          '1px',
          '2px',
          // A percentage is relative to something that is itself tokenised.
          '/^-?\\d+(\\.\\d+)?%$/',
          '/^1px solid/',
          '/^2px solid/',
          /*
           * A calc() is only as raw as what goes into it. This accepts a value
           * that reads at least one custom property and contains no literal
           * length of its own, so `calc(var(--square-size) / -2)` and
           * `calc(var(--i) * var(--menu-stagger))` pass while
           * `calc(24px + var(--x))` still fails. Bare numbers are ratios, not
           * measurements, so they are not lengths. Percentages are already
           * allowed above.
           */
          '/^(?!.*\\d\\s*(px|rem|em|vw|vh|vmin|vmax|ch|ex|pt|cm|mm|in))(?=.*var\\(--).+$/',
        ],
        ignoreFunctions: false,
        disableFix: true,
      },
    ],

    // Corners are 0 everywhere (§3.8). The token is the only way to say it,
    // so changing the decision stays a one-line change in tokens/.
    'declaration-property-value-allowed-list': {
      'border-radius': ['0', 'var(--radius)'],
    },

    // No gradients, no shadows (§3.8).
    'declaration-property-value-disallowed-list': {
      '/^background/': ['/gradient/'],
      // The transition and animation shorthands open with a property name, so
      // they cannot be required to start with a var(). A raw time inside one is
      // still a raw value, and this is what catches it.
      '/^(transition|animation)$/': ['/[\\d.]+m?s/'],
      '/^box-shadow/': ['/.+/'],
      '/^text-shadow/': ['/.+/'],
      '/^backdrop-filter/': ['/.+/'],
    },

    // House style.
    'custom-property-pattern': null,

    // Safari still needs the prefixed form of text-size-adjust, and the reset
    // sets both. Everything else prefixed is a mistake.
    'property-no-vendor-prefix': [true, { ignoreProperties: ['-webkit-text-size-adjust'] }],

    'selector-class-pattern': ['^[a-z][a-z0-9]*(-[a-z0-9]+)*$', { resolveNestedSelectors: true }],
    'no-descending-specificity': null,
    'alpha-value-notation': 'number',
    'color-function-notation': 'modern',
    'media-feature-range-notation': 'context',
  },
};
