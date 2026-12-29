# Status

**Live since 2026-12-29:** version 2 on Cloudflare at pasteresume.com. Resume answers, saved answers, address-based state and longer job search periods.

**Decided**
- Rules only, no model. Reasons are in `research/resume-parsing-in-browser-2026-12-29.md`.
- Resume text and answers stay out of the address, because addresses are sent to the server and kept in history.
- The old Netlify build is still there as a fallback. `netlify.toml` stops it from building again.

**Not checked:** a real iPhone, and accuracy on a public benchmark. ResumeBench needs a Hugging Face account that has accepted its terms.

**Next**
1. Try it on a real iPhone with a real resume.
2. Score the parser on ResumeBench.
3. Handle PDFs with three columns.
