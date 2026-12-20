# Type sizes

Every size is defined once, in `src/styles/tokens.css` (`--type-<role>-*`), and worn through its class in `src/styles/base.css`. Sizes run fluidly from a 360px phone to a 1440px laptop. Serif is Literata, sans is Plus Jakarta Sans.

| What | Role (class) | Face | Phone → laptop | Line height | Used for |
| --- | --- | --- | --- | --- | --- |
| H1, hero title | `t-display` | serif 400 | 40 → 72px | 1.1 | the page hero's title |
| H2, section heading | `t-title` | serif 400 | 28 → 42px | 1.15 | every section's title |
| H3, long section heading | `t-title-s` | serif 400 | 28 → 32px | 1.2 | a section title that is a long line on a laptop (`titleSize: 'small'` in the content): "The grace pours on the Great Night…", "MahaShivRatri / the Night of Grace" |
| Quote, large | `t-statement-l` | serif 400 | 22.4 → 28.8px | 1.3 | large quotes |
| Quote, medium | `t-statement-m` | serif 400 | 20.8 → 26px | 1.35 | quotes, the hero byline |
| Quote, small | `t-statement-s` (`-xs`) | serif 400 | 17px | 1.4 | small quotes, the hero's fact values |
| Card / step heading | `t-heading` | serif 400 | 19.2 → 24px | 1.3 | dates and process titles ("Initiation", "The daily sadhana"), FAQ questions |
| Large card heading | `t-heading-l` | serif 400 | 22.4 → 26px | 1.25 | the six gifts' names |
| Paragraph highlight | `t-highlight` | serif 400 | 20px | 1.45 | "Om, the Pranava…", the gifts' closing line, a syllable's reading |
| Paragraph | `t-lede`, `t-body` | sans 400 | 17 → 18px | 1.5 | paragraphs, FAQ answers |
| Card description | `t-body-l` | sans 400 | 20px | 1.45 | what each of the six gifts says, the hero lede, the Great Night band's words |
| Small text | `t-body-s`, `t-meta` | sans 400 | 15px | 1.55 | sub text ("Registration is open until…"), notes |
| Eyebrow, labels | `t-label` | sans 600, caps | 12px | 1.3 | eyebrows above titles, "Day 1" labels, the syllable chips (tracking 0.16em) |
| Author name | `t-author` | sans 600, caps | 14px | 1.3 | the name under a quote (tracking 0.14em) |
| Signature | `t-signature` | script | 40px | | a quote signed in the script |

To change a size, change its `--type-<role>-size` token; nothing else carries a size.
