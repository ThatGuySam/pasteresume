# 🧑‍💻 Paste Resume

Paste your resume once and copy the answers into any job form. [pasteresume.com](https://pasteresume.com)

- **Answers** (`/`): paste text or choose a PDF or .docx. Each detail gets a copy button. Add your own answers to questions forms repeat.
- **Find jobs** (`/jobs`): Google searches of company hiring sites, split into weeks, months or longer stretches. Your answers sit beside them with copy buttons, or behind a switch on phones.

Everything runs in the browser. The page's security policy only lets it talk to its own site, so a resume cannot be sent elsewhere.

## How it fits together

| Part | File |
| --- | --- |
| PDF and Word text | `src/lib/resume/extract.ts` |
| Resume text to fields | `src/lib/resume/parse.ts` |
| Fields to labelled answers | `src/lib/resume/answers.ts` |
| Job searches and date windows | `src/lib/jobs.ts` |
| What is in the address | `src/lib/url-state.ts` |
| What is saved in the browser | `src/lib/store.ts` |

The address holds the view (`group`, `find`, `edit`, `add`, `resume`) and the job search (`terms`, `salary`, `min`, `max`, `perks`, `period`, `show`, `panel`). Resume text and answers never go there, because addresses are sent to the server and kept in history. A plain visit to `/jobs` fills the address from the last search in local storage.

## Work on it

```sh
bun install
bun run dev                              # local site
bun run test                             # parser and search rules
bash test/browser/run.sh [shots-folder]  # build, serve and drive it in Chromium
bun run deploy                           # test, build and publish to Cloudflare
```

Pushing does not publish. `bun run deploy` does.

To undo a release, run `bunx wrangler rollback`. To return to the old Netlify site, remove both `pasteresume.com` routes from the Worker.

Research behind the parser: `docs/research/`.
