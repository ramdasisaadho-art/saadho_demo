# Paintings: prompts by page

The watercolour paintings set into the site's pages, with the prompt for each, ready to paste
into ChatGPT or another image generator. One folder per page, and in it one folder per
painting, holding its prompt and what it produced. (Icons have their own index:
[../icons/README.md](../icons/README.md).)

```
paintings/
  README.md                          this index
  references/                        photos to attach as references (below)
  mahashivratri/
    why-this-night-linga-violet/     (on the page)
    why-this-night-pillar-tripundra/
      prompt.md                      the prompt, its notes and its results
      results/                       every version generated from it
```

## The one rule

Each painting is laid straight onto its page's night, so its edges must fade into **exactly**
that page's night colour. If the edges are even slightly lighter, darker, bluer or more
textured, a visible box shows around the painting on the page. Every prompt names the colour;
check it before sending.

| Page | Night colour |
| --- | --- |
| Mahashivratri 2027 | **#1D1427** (deep violet; red 29, green 20, blue 39) |
| Panchakshari, and every page in the dusk theme | **#172024** (slate) |

## Trying versions, and sending the chosen one

1. Save every version in the `results/` folder beside its prompt, named after the generator's
   title in lower case with dashes: `golden-pillar-over-violet-mountain-wall.png`.
2. Note what worked under the prompt's **Results** heading, or tell the web team and we add it.
3. When one is chosen, the web team copies it to `assests/paintings/<page>/`, makes the web copy
   and puts it on the page.

Results generated so far measure about #1C0E27 at their edges (the Shivalinga on the page
measures #1D1122), a hair off Mahashivratri's #1D1427: the prompts may keep asking for #1D1427,
since the generator lands near these instead. On the page the painting dissolves into the night
before its edges, so the difference is not seen; correct it only if a box shows.

## References

Photos to attach for a place's look, in [references/](references/):

- [maxresdefault.jpg](references/maxresdefault.jpg): Dharamshala under the Dhauladhar, the
  broad wall of snow summits above forested slopes in mist: the mountains the pillar prompts
  ask for. It has "DHARAMSHALA HIMACHAL" lettered across it, so add "ignore the lettering in
  the reference" to the prompt.
- [mountains-_1779055112265.jpg](references/mountains-_1779055112265.jpg): Machapuchare (the
  Fishtail, in Nepal), in daylight. Its forested ridge in front is useful, but its single
  pyramid peak is not the Dhauladhar's wall: use it for the foreground only.

## Mahashivratri 2027

### Why this night (The Great Night of Shiva)

One painting, set between the section's title and Gurudev's words.

**The chosen direction: the pillar of light**, over the Himalaya as they are above Dharamshala
(the Dhauladhar, as in the painted footer), with one abstract symbol of Shiva: no face, no
figure.

| Prompt | What it shows | Status |
| --- | --- | --- |
| [The Shivalinga on the violet night](mahashivratri/why-this-night-linga-violet/prompt.md) | The stone linga with the tripundra and a vermilion mark, a fine gold ring and golden mist at its foot, on the page's violet night | **On the page now** (no prompt was kept; this one is written from the result) |
| [The pillar of light (Jyotirlinga)](mahashivratri/why-this-night-jyotirlinga/prompt.md) | An endless column of gold light rising from the Himalaya: the story of the night | 4 results; the first is the style reference for the variants |
| [The pillar wears the tripundra](mahashivratri/why-this-night-pillar-tripundra/prompt.md) | Three bands of light across the pillar, and a bindu | **1 result: the Dhauladhar and Shiva's mark, as asked**; the strongest so far |
| [Shiva's locks in the mist](mahashivratri/why-this-night-pillar-locks/prompt.md) | Mist flowing from the pillar like matted locks, the tripundra faint: result 2, refined | **3 results**: the locks kept abstract, the bands soft; version 3 the quietest |
| [The pillar opens into the third eye](mahashivratri/why-this-night-pillar-third-eye/prompt.md) | An almond of light where the pillar fades | Variant to try |
| [The pillar becomes the trishul](mahashivratri/why-this-night-pillar-trishul/prompt.md) | Three soft prongs of light at its top; the boldest | Variant to try |
| [The pillar rising from a linga of light](mahashivratri/why-this-night-pillar-linga/prompt.md) | The Jyotirlinga: a Shivalinga made only of light | Variant to try |

**Earlier ideas**, kept for the record:

| Prompt | What it shows |
| --- | --- |
| [Grace on the valley](mahashivratri/why-this-night-valley/prompt.md) | The ashram's valley by night, a soft light coming down onto it |
| [Nandi before the Shivalinga](mahashivratri/why-this-night-nandi/prompt.md) | Shiva's bull gazing at the glowing linga: darshan |
| [Ganga falling from the night](mahashivratri/why-this-night-ganga/prompt.md) | A thread of luminous water falling onto the snow peaks |
| [The Maha-abhishekam](mahashivratri/why-this-night-abhishekam/prompt.md) | The kalash pouring onto the Shivalinga (the hero photo's subject) |
| [The third eye](mahashivratri/why-this-night-third-eye/prompt.md) | The tripundra with the third eye awakening |

On the page now: the Shivalinga on the violet night (`prototypes/src/paintings/linga-glow-violet.png`,
from `assests/paintings/mahashivratri/`), while the pillar paintings are explored.

### The Sacred Flow of the Night

| Idea | What it shows | Status |
| --- | --- | --- |
| [Dawn over the Dhauladhar](mahashivratri/night-flow-dawn/prompt.md) | First light on the ridge, behind the night's culmination | Optional: the section already draws its dawn as a glow |

## Panchakshari Naad Sadhana

Painted before prompts were kept here; no prompts recorded. In use, in `prototypes/src/paintings/`:
`linga-glow-dusk.png` (the invitation's Shivalinga), `ardhanarishvara.png` (its chosen
alternative), `tripundra-mist-dusk.png` (the rhythm's last step) and `linga-halo.svg` (the
closing, on paper).

## Adding a prompt

Copy a prompt's folder in the page's folder (its `prompt.md`, with an empty `results/`), change
what it shows, and add a row to its table here. Keep the edge colour and the "Check before
sending" list.
