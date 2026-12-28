import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

/*
  An article's words, before anything is made of them: what MDX would stop at in the words of a
  compiler, said as an editor can follow it: "content/articles/<slug>.mdx, line 14: …".
  The article's Markdown may hold two tags: <Quote>…</Quote>, with a name="…" where the words are someone else's, and
  <Photo name="…" caption="…" />.
*/

/** What each tag may be given: its attributes, whether it has words inside it. */
const TAGS = {
  Quote: { attrs: ['name'], holds: true },
  Photo: { attrs: ['name', 'caption'], holds: false },
};

const ATTRIBUTE = /\s+([\w-]+)(?:=("[^"]*"|'[^']*'))?/y;
const TAG = /<(\/?)([A-Za-z]\w*)/y;
const END = /\s*(\/?)>/y;

const next = (pattern, text, at) => {
  pattern.lastIndex = at;
  return pattern.exec(text);
};

/** The names in assets/images.yaml, read once. */
let imageNames;
const images = () => (imageNames ??= new Set(Object.keys(parse(readFileSync('./assets/images.yaml', 'utf8')) ?? {})));

/**
 * Throws at the first mistake in an article's file, naming the file and the line.
 * article: the article's name, its file in content/articles without .mdx
 * file:    what the file says, front matter and all
 */
export function checkBody(article, file) {
  // The front matter is the schema's; blanked, so that the lines still count from the top of the file
  const words = file.replace(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/, (front) => front.replace(/[^\n]/g, ' '));
  const open = [];
  const fail = (what, at) => {
    throw new Error(`content/articles/${article}.mdx, line ${words.slice(0, at).split('\n').length}: ${what}`);
  };

  let at = 0;
  while (at < words.length) {
    const c = words[at];
    if (c === '\\') {
      at += 2;
    } else if (words.startsWith('{/*', at)) {
      const end = words.indexOf('*/}', at);
      if (end < 0) fail('a comment is never closed: it ends with */}', at);
      at = end + 3;
    } else if (c === '{') {
      fail('a curly bracket would be read as code. Write \\{ for the bracket itself', at);
    } else if (c === '<') {
      const [start, closing, tag] = next(TAG, words, at) ?? fail('a < would be read as a tag. Write \\< for the sign itself, and a link as [its words](its address)', at);
      const from = at;
      at += start.length;
      const attrs = {};
      for (let a; (a = next(ATTRIBUTE, words, at)); at += a[0].length) attrs[a[1]] = a[2]?.slice(1, -1) ?? true;
      const end = next(END, words, at);
      if (!end) {
        const line = words.slice(from).split('\n', 1)[0];
        if (/[“”„‘’]/.test(line)) fail(`<${tag}> has curly quotes. In a tag they are straight: "…"`, from);
        fail(`<${tag}> isn't written as a tag is: <Quote>…</Quote> or <Photo name="words" />`, from);
      }
      at += end[0].length;

      if (closing) {
        const last = open.pop();
        if (!last) fail(`</${tag}> closes nothing: there is no <${tag}> open before it`, from);
        if (last.tag !== tag) {
          open.push(last);
          fail(`<${last.tag}> is closed by </${tag}>. It needs </${last.tag}>`, from);
        }
        continue;
      }
      if (!(tag in TAGS)) fail(`there is no <${tag}>. An article may hold ${Object.keys(TAGS).map((t) => `<${t}>`).join(' and ')}. If the < is only a sign, write \\<`, from);
      for (const name of Object.keys(attrs)) {
        if (!TAGS[tag].attrs.includes(name)) fail(`<${tag}> doesn't know "${name}". It has ${TAGS[tag].attrs.map((a) => `"${a}"`).join(' and ') || 'nothing to set'}`, from);
      }
      const alone = end[1] === '/';
      if (tag === 'Photo') {
        if (!alone) fail('<Photo> has nothing inside it: write <Photo name="words" /> with the / before the >', from);
        if (typeof attrs.name !== 'string' || !attrs.name) fail('<Photo> needs the name of its picture: <Photo name="words" />', from);
        if (!images().has(attrs.name)) fail(`there is no picture named "${attrs.name}" in assets/images.yaml`, from);
      } else if (alone) {
        fail(`<${tag} /> has no words inside it. Write <${tag}>the words</${tag}>`, from);
      } else {
        if ('name' in attrs && !attrs.name.trim?.()) fail(`<${tag}> has a name that says nobody. Write <${tag} name="Swami Vivekananda">, or leave the name out`, from);
        if (open.length) fail(`<${tag}> starts before <${open.at(-1).tag}> has ended. Put </${open.at(-1).tag}> before it`, from);
        open.push({ tag, at: from });
      }
    } else {
      const text = words.slice(at).match(/^[^\\{<]+/)[0];
      if (text.includes('![')) fail('a picture written as ![…](…) can\'t be shown. Give it a name in assets/images.yaml, and write <Photo name="…" />', at + text.indexOf('!['));
      at += text.length;
    }
  }
  const last = open.at(-1);
  if (last) fail(`<${last.tag}> is never closed. It needs </${last.tag}> after its last line`, last.at);
}
