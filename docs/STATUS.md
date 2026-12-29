# Status

**Live since 2026-12-29:** version 2 on Cloudflare at pasteresume.com. Resume answers, saved answers, address-based state and longer job search periods.

**Added the same day:** answers beside the job searches, and parser fixes for layouts that put the title, company and place on one line or in columns.

**Decided**
- Rules only, no model. Reasons are in `research/resume-parsing-in-browser-2026-12-29.md`.
- Resume text and answers stay out of the address, because addresses are sent to the server and kept in history.
- The old Netlify build is still there as a fallback. `netlify.toml` stops it from building again.

**Tested on:** made-up resumes in `test/`, plus 13 real PDF resumes and one Markdown draft from one person, kept outside this repo. Every job in them was read correctly. All 14 share similar layouts, so other people's resumes are still mostly unproven.

**Not checked:** a real iPhone, and accuracy on a public benchmark. ResumeBench needs a Hugging Face account that has accepted its terms.

**Salary range in Google searches:** on by default, with a switch. It now uses `$70000..$250000`, the form Google's Advanced Search page shows. Whether Google returns results for it is not confirmed. Google does not allow automated checks, so it needs trying by hand. If it still finds nothing, the fallback is to look for postings that mention pay. See `research/google-number-range-2026-12-29.md`.

**Next**
1. Try it on a real iPhone with a real resume.
2. Score the parser on ResumeBench.
3. Handle PDFs with three columns.
