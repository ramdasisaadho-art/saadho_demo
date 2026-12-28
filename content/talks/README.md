# Talks: adding one, changing one, relating them

For whoever looks after the talks. You do not need to be a programmer; you do need a terminal open in
the project's folder. (How the scripts work inside: `scripts/talks/README.md`.)

A talk is three things, all named for the talk (its **slug**, the name of its file, which is also its
address: `/talks/<slug>`):

* `content/talks/<slug>.yaml`: what the talk is. This folder. The only file you write by hand.
* `content/transcripts/<slug>.yaml`: what is said in it, made from YouTube's captions.
* `assets/talks/<slug>.avif` and `<slug>-square.avif`: its two pictures, taken from the film. Where his face is in
  them stands in `assets/talks/faces.json`, its colour in `tints.json`; the script that makes the pictures writes both.

## Adding a video

    make talk URL="https://youtu.be/AbCdEfGhIjK"

or, where `make` does not work on your Mac (it wants Xcode's licence: `sudo xcodebuild -license`):

    node scripts/talks/add.js "https://youtu.be/AbCdEfGhIjK"

Any address does, as the browser shows it, as Share gives it, or just the 11 letters. Several at once:
`make talk URL="address address"`; they are taken one after the other, slowly, so as not to trouble YouTube.
It needs `yt-dlp` (`brew install yt-dlp`) and takes about ten seconds for a film.

It asks YouTube once, and makes the talk's file, its two pictures and its transcript, and then says in
plain words what it made, which subjects it guessed and why, and what is left for you. The talk begins
as `draft: true`: it is in no list and not on the built site. While you work (`make dev`) its page is
there, at the address it tells you, so that you can read it.

What is left for you, always:

1. **Read its page.** The title is YouTube's, with the usual tails ("| Gurudev Sri Anish") taken off. The
   summary is the first sentences of YouTube's description, if it has any; write your own. The questions
   are those the description lists under "Question:", if any.
2. **Look over the subjects.** They are only a suggestion, from a count of words in the title, the description
   and the talk. It also lists the subjects that came near. Change them in the file (see "The file").
3. **Take the line `draft: true` out** of the file. That puts the talk on the site.
4. **Say what it leads on to** (see "Relating videos"), if it does.

If a step fails (YouTube has no captions yet, no picture could be made), the others are done and it says
how to do that one later. For a film that already has its file it changes nothing and says which file; to
make only what is missing (pictures, transcript) add `--finish`:

    node scripts/talks/add.js "https://youtu.be/AbCdEfGhIjK" --finish

`--dry` shows what would be made and writes nothing. A file is never written over.

## The file

`youtube`, `title`, `published`, `length`, `language`, `topics` and `tags` are needed; the rest may be left out.
This one has every field:

```yaml
youtube: AbCdEfGhIjK
title: Why Do I Still Feel Lonely When I Have Everything?
subtitle: Mustard Seeds
published: 2026-05-15
length: "26:44"
language: en
topics: [suffering-loss, purpose-fulfilment]
tags: [loneliness, emptiness, purpose]
related: [how-to-get-rid-of-ego, what-is-mind]
fullTalk: { talk: guru-purnima-satsang-at-saadho-ashram, from: "39:26", to: "44:28" }
copyOf: why-do-i-still-feel-lonely
summary: Gurudev explains that loneliness comes from living for the ego, and that purpose is made by living from the heart.
questions:
  - How to deal with loneliness and emptiness?
  - How do I find a purpose to live?
still: 2
draft: true
```

* `youtube`: the 11 letters of the film, the ones after `v=` (or after `youtu.be/`). Not the whole address.
* `title`: as the page shows it. If it has a colon (`:`) in it, put the whole title in quotes.
* `subtitle`: what the YouTube title said after the title itself ("Part 2", "Mustard Seeds").
* `published`: the day it was put up, year first: `2026-05-15`. Not a day to come.
* `length`: minutes and seconds, in quotes: `"26:44"`; over an hour `"1:02:03"`.
* `language`: the language spoken: `hi` or `en`.
* `topics`: one or two; `tags`: one to three. Their **keys**, not their names: `heart-love`, not "Heart & Love".
  All of them, with the everyday words that lead to each, are in `content/site/taxonomy.yaml`. A tag may belong
  to another topic than the talk's.
* `related`, `fullTalk`, `copyOf`: other talks; see the next part.
* `summary`: a sentence or two. `questions`: those the talk answers, each a whole sentence. A text with a
  colon and a space in it (`: `) goes in quotes.
* `still`: 1, 2 or 3, which of YouTube's three frames of the film is the picture, where the chosen one is poor.
  Then run `node scripts/talks/stills.js <slug> --again`.
* `draft`: `true` while it is not ready; take the line out when it is.

The slug (the file's name) is made from the title: small letters, numbers and dashes. **Once a talk is on the
site, do not rename its file**: the address changes, and every link to it breaks.

## Relating videos

All three name other talks by the **name of their files**, without `.yaml`: `how-to-get-rid-of-ego`.

* `related: [slug, slug]`: the talks to go on to from this one, one to three, shown first and in that order.
  The site fills up what is left of the three by itself.
* `fullTalk: slug`: this one is a part cut from a longer talk that is here too; its page then offers a link to
  that one. With the place of the part in the full talk: `fullTalk: { talk: slug, from: "25:23", to: "35:53" }`
  (both times, or neither). With the places, a part leads on to the part that comes after it.
* `copyOf: slug`: the same film is on the site twice under different titles. Both stay; they are never
  offered beside each other. Write it in one of the two files only.

To lead a part on to another, give each part the next in `related`; to lead them all to the whole, give each a `fullTalk`.

## Leaving one out, taking one off

* **Not yet:** `draft: true` (above).
* **Take one off the site:** put `draft: true` back. Nothing is lost, and it comes back by taking the line out.
* **Remove it for good:** delete its three things: `content/talks/<slug>.yaml`, `content/transcripts/<slug>*.yaml`
  (also `<slug>.en.yaml`, `<slug>.hi.yaml`), `assets/talks/<slug>*.avif`. If another talk names it in `related`,
  `fullTalk` or `copyOf` the build says so; take the name out there.

## When the build says something is wrong

Run `npx astro sync` (three seconds; it checks every file here and says what is wrong), or `make dev`
and `make logs`. A mistake begins with the file and says what to write instead:

| It says | What it is |
| --- | --- |
| `content/talks/x.yaml, tags: "Heart & Love" is not a tag. Write its key, "heart-love"…` | A subject written by its name. Write its key. |
| `… "mind" is a topic: it goes under topics.` | A topic in `tags`, or a tag in `topics`. |
| `… "angr" is not a tag. Did you mean "anger"?` | A word that is not a subject; the nearest are offered. |
| `…, published: is "15-05-2026", which is not a day. … Did you mean "2026-05-15"?` | The date the wrong way round. |
| `…, youtube: is the whole address. Write only the 11 letters: …` | The address in `youtube`. |
| `…, line 2: a text has a colon followed by a space (": ") in it…` | A title or a question with a colon and no quotes. |
| `…, line 9: a line starts with a Tab…` | A Tab where spaces belong. Indent with two spaces. |
| `…, line 2: a quote was opened and not closed.` | A `"` with no partner. |
| `…, length: is read as a number…` | `length: 4.03`; write `length: "4:03"`. |
| `…, related: there is no talk "x". Did you mean "y"?` | A name that is not a file in this folder (or has `.yaml`, or is an address). |
| `…, doesn't know "tag". Did you mean "tags"?` | A field name misspelled; it lists the ones there are. |
| `…, has the film … and so has content/talks/y.yaml` | The same film in two files. |
| `… its name is its address: small letters, numbers and dashes` | A file named with capitals or spaces. |

Mistakes in the shape of a file stop at the first file; those between files (a subject, a related talk,
a film twice) are all said at once.
