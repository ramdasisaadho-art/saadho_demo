# The open roles

Each file here is one role on the Seva page (`/seva`). The page follows by itself: the card, the departments over the cards and their numbers.

- **Add one:** copy a file, give it a new name in small letters and dashes (`kitchen-seva.yaml`), and write the role in it. The file's name is the
  role's own address, `/seva#kitchen-seva`: leave it as it is once the role has been shared.
- **Change one:** change its words.
- **Take one away:** delete its file.

If something is missing or misspelt, the site isn't built, and the message names the file and says what to write.

| Line | What it says |
| --- | --- |
| `order` | where it stands among the others: 10 comes before 20. Left out, it stands last |
| `title` | what the role is called |
| `department` | the group it is in. A new department appears by itself; write one that is there already exactly as the others do |
| `line` | one line on what one will do. This design of the page doesn't show it |
| `stipend` | `true`: with a stipend. `false`: offered freely. Left out: it isn't known, and nothing is said |
| `time` | hours a week, or a set period: `5 hours a week`, `10 days in March 2027` |
| `where` | `ashram`, `city` or `home` |
| `place` | the town, or `Online, from anywhere` |
| `intro` | one or two warm sentences that open the role |
| `does` | what it is about, as points |
| `requirements` | what one needs, as points |
| `sample` | `true`: made up to try the page with, not a real role |

Words with a colon and a space in them stand in quotes.

**Eight of these are samples.** Before the page is shown to people, take them away or write real roles in them; then take the line `draft: true` out of
`content/pages/seva.mdx`, so that search engines find the page.
