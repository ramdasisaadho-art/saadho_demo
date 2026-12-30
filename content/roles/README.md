# The open roles

Each file here is one role on the Seva page (`/seva`). The page follows by itself: the role, the departments and their numbers. Nothing else needs to be changed.

- **Add one:** make a new file here, its name in small letters and dashes and ending in `.yaml` (`kitchen-seva.yaml`), and write the role in it: copy the form
  below, or another role's file. The name is the role's own address, `/seva#kitchen-seva`: leave it as it is once the role has been shared.
- **Change one:** change its words.
- **Take one away:** delete its file. When there is none left, the page says so in one sentence: `none` in `content/site/roles.yaml`.

If something is missing or misspelt, you see it at once: a message stands over the page, which names the file and says what to write. As soon as that is
mended, the page is back. The finished site isn't built until then.

## The form

```yaml
order: 100
title: 
department: 
line: 
stipend: false
time: 
where: ashram
place: 
intro: 
does:
  - 
  - 
requirements:
  - 
  - 
```

| Line | What it says |
| --- | --- |
| `order` | where it stands among the others: 10 comes before 20. Left out, it stands last |
| `title` | what the role is called |
| `department` | the group it is in. A new department appears by itself; write one that is there already exactly as the others do |
| `line` | one line on what one will do. The page as it is now doesn't show it; the designs being tried (`/study/seva`) do. It may be left out |
| `stipend` | `true`: with a stipend. `false`: offered freely. Left out: it isn't known, and nothing is said |
| `time` | hours a week, or a set period: `5 hours a week`, `10 days in March 2027` |
| `where` | `ashram`, `city` or `home` |
| `place` | the town, or `Online, from anywhere` |
| `intro` | one or two warm sentences that open the role |
| `does` | what it is about, as points |
| `requirements` | what one needs, as points |
| `sample` | `true`: made up to try the page with, not a real role. A real one doesn't have this line |

Words with a colon and a space in them stand in quotes.

**Eight of these are samples.** Before the page is shown to people, take them away or write real roles in them; then take the line `draft: true` out of
`content/pages/seva.mdx`, so that search engines find the page.
