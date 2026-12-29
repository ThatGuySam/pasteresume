# Parsing a resume in the browser

How Paste Resume should turn a pasted, PDF or DOCX resume into answers people can copy, without sending anything off the device.

**Date:** 2026-12-29
**Scope:** text extraction, rule-based parsing, in-browser models, and what application forms ask. Not covered: scoring, resume writing, auto-applying or server APIs, except as a baseline. This was a reading study. No parser or model was run.

## Short answer

Ship rules, with no model. Read PDFs with pdf.js, rebuild the reading order from positions, find sections and fields with rules, and let people fix every value. The current build already works this way.

Next:

1. Score the parser on the 20 public [ResumeBench](https://github.com/careerflow/ResumeBench) resumes.
2. Make saved answers as prominent as parsed ones. Most Greenhouse forms never ask for work history.

Don't add ONNX or a browser LLM yet. The small resume models I found do poorly on long, varied resumes, and iPhones can close the tab when a model uses too much memory.

Main uncertainty: nobody has published a score for rules like ours on the same resumes as those models.

## What the repo already has

Read on 2026-12-29, at commit `78528d4` plus uncommitted work:

- `src/lib/resume/extract.ts` uses pdf.js 5.4.296 (legacy build) and rebuilds two-column pages from positions. It reads DOCX files with fflate and the browser's XML parser.
- `src/lib/resume/parse.ts` finds sections, jobs, schools and contact details with rules, and leaves a field empty when unsure.
- `src/lib/resume/answers.ts` turns that into copyable answers and lists common questions a resume can't answer.

The findings below support that design. The gaps are listed under Recommendation.

## What the evidence says

### Getting text out (Q1)

**Reading order is the main PDF problem.** The words usually survive. Their order may not.

- Enhancv ran 357 tests. The worst method kept sections whole [35% of the time with two columns, against 60% with one](https://enhancv.com/blog/two-column-resume-ats-test/). Another method almost closed the gap. Enhancv sells a resume builder, so treat this as vendor evidence.
- A smaller [six-layout test](https://atsverification.com/blog/ats-parsing-benchmark-2026/) using pdf.js found the same thing. It also found that a repeated page header duplicates the email address.
- In ResumeBench, [35% of resumes](https://resumebench.ai) have two or three columns or a table grid.

| Tool | Download | Verdict |
| --- | --- | --- |
| pdf.js 5.4.296, legacy | about 361 KB | Use |
| mammoth (DOCX) | about 87 KB | Fine, not needed |
| MuPDF WASM | about 3.6 MB | Avoid, [AGPL](https://registry.npmjs.org/mupdf) |

Sizes are compressed and were measured for this study.

**Stay on pdf.js 5.4.296 for now.** Its legacy build targets [Safari 16.4 and Chrome 110](https://github.com/mozilla/pdf.js/blob/v5.4.296/gulpfile.mjs#L80-L87). Version 6 raises that to [Safari 18 and Chrome 125](https://github.com/mozilla/pdf.js/blob/v6.5.438/gulpfile.mjs#L89-L105). Version 6.0.227 also reads text [with a loop](https://github.com/mozilla/pdf.js/blob/v6.0.227/src/display/api.js) that [Safari only gained in version 27](https://github.com/mdn/browser-compat-data/blob/main/api/ReadableStream.json). Version 6.5.438 [no longer does](https://github.com/mozilla/pdf.js/blob/v6.5.438/src/display/api.js#L1752-L1806).

**Reading DOCX without mammoth is reasonable.** Mammoth [still has an open issue](https://github.com/mwilliamson/mammoth.js/issues/9) for headers and footers, where some people put contact details. FormPilot, a shipped form-filling extension, also uses [fflate and the browser's XML parser](https://github.com/rockbenben/form-pilot/blob/6fee0e5b24178c166eaf0adcc138b1894f310ca6/lib/import/word-parser.ts).

**Scans need OCR.** [Tesseract.js](https://github.com/naptha/tesseract.js) runs in the browser but takes images, not PDFs. The current message asking people to paste text is enough for a first version.

### Parsing with rules (Q2)

**OpenResume** is the best-known example, with three limits:

- It is [AGPL-3.0](https://github.com/xitanggg/open-resume/blob/4f8255a2c763479837f69f1dccf2a3338730cd79/LICENSE). Don't copy its code into this MIT project.
- Its authors say it is [designed for single-column English resumes](https://www.open-resume.com/resume-parser).
- Its open issues include [LinkedIn exports](https://github.com/xitanggg/open-resume/issues/115), [sections that cross a page](https://github.com/xitanggg/open-resume/issues/174) and [non-US phone numbers](https://github.com/xitanggg/open-resume/issues/146).

**OfflineCV** (Apache-2.0) is the closest match to this product, and its parser [works without a model](https://github.com/116-Labs/OfflineCV/blob/e0a8e7405d219f53c3bbe191c7d4deb36f3648d9/docs/ai-usage.md). These ideas are worth borrowing:

- [Merge sections with the same name across pages](https://github.com/116-Labs/OfflineCV/blob/e0a8e7405d219f53c3bbe191c7d4deb36f3648d9/src/lib/heuristics/openresume.ts#L1-L90).
- [Join a first and last name stacked on two lines](https://github.com/116-Labs/OfflineCV/blob/e0a8e7405d219f53c3bbe191c7d4deb36f3648d9/src/lib/heuristics/extract/name.ts).
- [Tell a scan from a PDF whose fonts can't be decoded](https://github.com/116-Labs/OfflineCV/blob/e0a8e7405d219f53c3bbe191c7d4deb36f3648d9/src/lib/heuristics/pdf-extract.ts).

**ATS Engine** (MIT) is a possible ready-made parser at [115 KB](https://unpkg.com/@veriworkly/ats-engine@0.22.0/dist/sizes.json). Its output has [no location, summary or job bullets](https://github.com/VeriWorkly/ats-engine/blob/af7bdf9c624286293383f663672e290cc19061c2/src/types/parsed.ts), so it would not replace ours. Its accuracy test covers [only its own fixtures and 30 generated resumes](https://github.com/VeriWorkly/ats-engine/blob/af7bdf9c624286293383f663672e290cc19061c2/bench/run.ts).

**Even the best systems make mistakes.** ResumeBench compares every field word for word on 300 resumes. The top server system scored [87.16, and only 15.3% of its resumes were perfect](https://resumebench.ai). People need to be able to check and edit the results, whatever does the parsing.

### Models in the browser (Q3)

**Small resume models.** These label words as name, company, title and so on.

| Model | Size | Score on 93 long resumes |
| --- | --- | --- |
| [AuraATS MiniLM](https://huggingface.co/sanaullah7964/AuraATS-Resume-Parser-MiniLM-V3) | 32 MB | 50.4 lenient, 35.2 exact |
| [oksomu/resume-ner](https://huggingface.co/oksomu/resume-ner) | 62 MB | 56.4 lenient, 46.0 exact |

- Both scores are F1 (0 to 100) from the AuraATS model card. The second may be too high, because that model lists the same 93 resumes among its data.
- AuraATS scores 97% on resumes like its training data and 18.8% on the long set by its strictest measure. Its card says accuracy drops sharply on long or varied resumes.
- Both models are Apache-2.0. The AuraATS card says some of its training sources state no licence and should be checked before commercial use.
- A model still needs rules around it. The code published with resume-ner uses rules to [find sections](https://github.com/somus/resume-extract/blob/ce83da8d738d77d04f5b9fe70fc9861f6101fac2/src/section-detection.ts) and to [group titles, companies and dates into jobs](https://github.com/somus/resume-extract/blob/ce83da8d738d77d04f5b9fe70fc9861f6101fac2/src/grouping.ts).

**GLiNER.** It finds whatever labels you name.

- The older small version is [174 MB](https://huggingface.co/onnx-community/gliner_small-v2.1).
- I found no resume accuracy figures for any version.
- It is easy to wire up wrongly. One browser project saw scores fall from [about 0.94 to 0.6](https://github.com/nacmonad/presidio-web/blob/b66ca6383bb14a18a00c1b30f1346dda22387d07/packages/presidio-web/src/nlp/gliner.ts) because words were split differently.

**Small LLMs.**

- Qwen3-0.6B is a [543 MB](https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX) download.
- One paper scored it [0.641 untuned and 0.964 after tuning](https://arxiv.org/html/2510.09722v1) on 100 private resumes. I did not establish that the tuned weights are public.
- On ResumeBench, Gemma 4 26B, far larger than a phone browser could hold, scored [62.82](https://resumebench.ai).

**Chrome's built-in model.**

- The [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) can return data in [a set JSON shape](https://developer.chrome.com/docs/ai/structured-output-for-prompt-api), with no model for us to host.
- It is [desktop only](https://developer.chrome.com/docs/ai/get-started). It needs 22 GB of free disk space, plus either more than 4 GB of video memory or 16 GB of RAM.
- I found no resume accuracy figures for it.

**iPhones are the hard limit.**

- Device logs show Safari closing a tab at [2,048 MB](https://github.com/microsoft/onnxruntime/issues/33793), including graphics memory.
- A [36 MB model used 5.6 to 6 GB](https://github.com/microsoft/onnxruntime/issues/33516) in WebKit with ONNX Runtime's default bundle, and about 1 GB with the plain WASM bundle. That test used WebKit on Linux, not an iPhone. The issue was closed as fixed in November.
- A prompt of about 900 tokens [crashed Safari's graphics process](https://github.com/microsoft/onnxruntime/issues/33753) on iOS 27. A full resume could be that long.

**Hosting is a smaller limit.** Cloudflare caps each static file at [25 MiB](https://developers.cloudflare.com/workers/platform/limits/), so even the 32 MB model would need splitting or separate storage.

### What forms ask (Q4)

I sampled one job from each of 38 Greenhouse boards on 2026-12-29. All asked for first name, last name, email, phone and resume. The other counts come from matching question labels, so they are approximate:

| Question | Boards of 38 |
| --- | --- |
| LinkedIn | 35 |
| Cover letter | 32 |
| Visa sponsorship | 31 |
| Work authorization | 27 |
| How did you hear about us | 21 |
| Website or portfolio | 20 |
| Worked here before | 19 |
| Preferred name | 16 |
| Current employer | about 12 |
| Pronouns | 11 |
| Relocation | 10 |
| Start date or notice | 8 |

A larger study of [3,116 Greenhouse forms](https://www.remotejobassistant.com/blog/greenhouse-ats-resume-guide) found that 91% have no work-history section and 97% have at least one pick-from-a-list question. It comes from a job-search vendor and covers 46 employers.

Other systems:

- **Ashby:** usually one full-name field, then [questions the employer defines](https://developers.ashbyhq.com/docs/creating-a-custom-careers-page).
- **Lever:** full name, email, phone, [current company and links](https://github.com/lever/postings-api).
- **Workable:** the form I read had [repeated education and experience groups](https://apply.workable.com/api/v1/jobs/8BAF068A58/form).
- **Workday:** contact details and [work history, which a resume can prefill](https://www.csupueblo.edu/human-resources/_doc/applying-for-a-position-in-workday.pdf), plus extra questions.

Greenhouse now [fills its own forms](https://support.greenhouse.io/hc/en-us/articles/35746094035099) from a saved profile. My inference is that Paste Resume helps most across different systems and with saved answers.

## What works

- Position-based reading order, with column detection.
- Leaving a field empty when unsure. [Resume Autofill](https://github.com/LewisSwan24/resume-autofill) does this when two answers fit equally well.
- A review step before saving, as in [FormPilot](https://github.com/rockbenben/form-pilot).
- Hidden link addresses. "LinkedIn" is often a link with no visible address.

## What to avoid

- Copying OpenResume code.
- Loading any model on page load, or on a phone.
- ONNX Runtime's default bundle for CPU-only work. Use `onnxruntime-web/wasm`.
- Quoting a model's headline score without checking which resumes it was tested on.

## Recommendation (Q5)

**Now: rules only.** Gaps I saw by reading the code, not by testing it:

1. **Three columns.** `findColumn` finds one split per page. In ResumeBench, 20 of 300 resumes have three columns.
2. **Unusual headings.** "Where I've made an impact" won't match the heading list. Showing the original text beside the answers would help people recover.
3. **Split fields.** Greenhouse takes [month and year separately](https://developers.greenhouse.io/job-board.html), and address forms often split city, state and postal code. Offer those as separate copies.
4. **Missing common questions.** Add "Have you worked here before?" and "Notice period".

**Protect saved answers.** Safari [deletes a site's saved data](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) after seven days of Safari use without a visit. The app already asks the browser to keep its data and offers a backup file. I did not find proof that the request prevents this deletion, so remind people to download the backup once they have saved a few answers.

**Next: measure.** ResumeBench's scorer is Apache-2.0 and 20 of its resumes are public. Record exact and lenient scores for each field. Check the dataset's own terms before copying any resume into this public repo.

**Later, only if the scores call for it:** a desktop-only "Try to improve this" button.

- Try Chrome's built-in model first where it is available, since we would host nothing.
- Otherwise test a 32 to 62 MB model with the plain WASM bundle.
- Load it only after a click, state the size, and show results as suggestions beside the rule-based ones.

**What would change this advice:**

- A model beats our rules by a clear margin on titles, companies and dates, on the same resumes.
- It also runs on a real iPhone without the tab closing.
- Or our rules fail on many real resumes in ways that new rules can't fix.

## Source links

The main sources are linked beside each claim. Every page and file opened, with its status, is in the [reading log](resume-parsing-in-browser-2026-12-29-sources.md).

## Research receipt

- **Links read:** 102 (goal 100)
- **Code files read:** 59 (goal 50), some only in part, as the log says
- **Sources cited:** 42 counted, plus 6 marked thin or over the per-repository limit
- **Different sites:** 53. The largest supplied 6% of the links.
- **Run ID:** `rpb-20261229-zwek`
- **Skill file hash:** `14a1b078fcb5e0f3f3c9677c7e712b090e636158b964c85cf6c0516c91a797e7`
- **Question category:** technical, choosing an approach
- **Research date:** 2026-12-29
- **Access gaps:** Lever's parsing help page loaded without its text. Two Lever boards returned no posting. No live Workday form was read. The Greenhouse sample is one job per board.
- **Unresolved checks:** our parser's accuracy on labelled resumes, memory use on a real iPhone, whether persistent storage stops Safari's seven-day deletion, and the ResumeBench dataset's terms.

This memo is committed to `main`.
