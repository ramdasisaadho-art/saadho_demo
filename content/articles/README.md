# Articles: writing one

For whoever writes the articles. You do not need to be a programmer; you need a text editor and the
project's folder.

An article is **one file** in this folder, named for the article: `becoming-a-human-being-again.mdx`.
The name is its **slug**, small letters and dashes, and it is the article's address (`/articles/<slug>`),
so it is never changed once the article is out. The file has two parts: the lines about the article
between two lines of `---` (the front matter), then the article itself, written in plain Markdown.

## The lines about it (front matter)

| line | what it says |
| --- | --- |
| `title` | The title, as it is read. |
| `language` | `en` or `hi`: the language it is written in. |
| `published` | The day it first came out, `2023-06-05`. |
| `topics` | One or two subjects, in `[square brackets]`, from `content/site/taxonomy.yaml`. |
| `tags` | One to three narrower subjects, the same way, from the same file. |
| `opening` | Its first sentences, or what it is about: one to three sentences. |
| `line` | One sentence of Gurudev's from it, word for word, if there is one. Leave it out otherwise. |
| `summary` | In one or two sentences, as you would put it, what it is about: at most 25 words. Leave out if you haven't written it. |
| `short` | What its card says when it opens: one of three kinds, whichever suits it best (below). |
| `from` | Where it came out first, if it did: `FirstPost.com`. |
| `picture` | The name of its picture in `assets/images.yaml`. |

How long it takes to read is not written: it is counted from the words, at 200 words a minute.

`short` is one of these three (look at the articles that are here for how each reads):

    short:
      question: What do we owe our ancestors?
      begins: The two or three sentences, word for word, where the answer starts…

    short:
      quote: One sentence from the article, word for word.

    short:
      things:
        - What the first thing is
        - What the second is
        - What the third is

## The article itself

Write it as you would in any text editor. Between lines, leave an empty line.

* A paragraph is lines of words, with an empty line before and after it.
* `## A heading` makes a heading. (The title is the article's own.) `### A small heading` names one thing of several under it.
  A line that is a name is written so, never as a whole line in bold.
* `**bold**` and `*italic*`: for the few words that carry the thought, not for whole paragraphs. A list is lines that begin with `- ` (or `1. `, `2. ` for one that counts).
* `[the words](https://address)` makes a link.
* A line that ends with a `\` goes on at the next line without a new paragraph: for a verse.
* Lines that begin with `> ` are a verse, a mantra or a seeker's question: they stand in the middle, between two strokes of the brush.
* `---` on a line of its own is a stroke of the brush: a pause.
* `<Quote>` … `</Quote>` around a sentence that is set apart, as a quotation, on its own lines:

      <Quote>
      A rose flower is not trying to ‘become’ a jasmine flower.
      </Quote>

  Where they are someone else's words, say whose, and the name stands under them in small letters:

      <Quote name="Swami Vivekananda">
      “I am proud to belong to a religion which has taught the world both tolerance and universal acceptance.”
      </Quote>

  The name is in the article's own language, in straight quotes. Gurudev's own words have no name. If you aren't sure whose they
  are, leave it out.

  Two or three in an article are enough, each where one would pause.

* `<Photo name="article-ocean" caption="The sea at Gokarna" />` puts a picture here, in the
  middle of the text. The name is one in `assets/images.yaml`; the caption is optional. The article's own picture
  (`picture`) is at its head already, so it is not put again.

Two signs are written with a `\` before them, or the site stops and says so: `\{` for a curly bracket, and
`\<` for a "less than" that is not a tag (an address between `<` and `>` is written as a link instead).

The words are the writer's own: the site shows them as they are written. Only quotation marks are made alike: straight ones
(`"…"`, `'…'`) are shown as typographic ones (“…”, ‘…’), and those round all of a `<Quote>` are left out, for it is drawn with a mark of
its own.

The last lines may be a blessing and who gives it, `Om Tat Sat, Sri Anish`, or each on its own line. The page
ends with them, as a letter does. What comes after them, a `<Quote>` say, is
shown after them, and then they are a line like any other: put them last.

## If it does not build

The site stops at the first mistake and says where: the file and the line, in words, like

    content/articles/example.mdx, line 17: a curly bracket would be read as code. Write \{ for the bracket itself

or, for the lines about the article, which line wants what. Mend it and run it again.

## One whole article

Save this as `content/articles/the-sound-of-silence.mdx` (changing its words and its name) and it is an article:

    ---
    title: The sound of silence
    language: en
    published: 2026-12-20
    topics: [meditation-sadhana]
    tags: [meditation]
    opening: Silence is not the absence of sound. It is what is there when we stop adding to it.
    summary: Silence is something we hear when we stop adding to it. A few quiet minutes a day show it.
    short:
      quote: Silence is not the absence of sound.
    picture: inner-preparation
    ---

    Silence is not the absence of sound. It is what is there when we stop adding to it.

    ## Sitting with it

    Many of us fill every quiet moment with *something*: a phone, a thought, a song. Try this for a week:

    1. Sit down at the same time each day.
    2. Close your eyes, and listen to what is already there.
    3. Do nothing about it.

    <Quote>
    Silence is not empty. It is full of what we have no time to hear.
    </Quote>

    <Photo name="inner-preparation" caption="Before the day begins" />

    Om Tat Sat
