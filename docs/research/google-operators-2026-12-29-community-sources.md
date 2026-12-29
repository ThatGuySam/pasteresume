# Source log: what people report about Google number ranges and site:

Collected 2026-12-29. No Google results page was opened. Codes: Q1 number range, Q2 site: leaking, Q3 fixes, Q4 salary filtering and alternatives.

| # | Kind | Status | Source | Question | What it gave |
| --- | --- | --- | --- | --- | --- |
| 1 | link | read | [SerpApi #4314, Sep 18-Dec 17 2026](https://github.com/serpapi/public-roadmap/issues/4314) | Q2 Q3 | Several site: filters returned other sites; an engineer saw it in his own browser on Sep 21 and only a single site: helped. On Oct 27 a user got 0 of 10 matching with site:, as_sitesearch and udm=14 |
| 2 | link | read | [SerpApi status, "The Site: Operator is Ignored", Nov 3-Dec 29 2026](https://status.serpapi.com/) | Q2 Q3 | Dec 29 update: single site: nearly always right in tests, several site: may still include other domains or time out |
| 3 | link | read | [SerpApi #4537, Nov 3 2026](https://github.com/serpapi/public-roadmap/issues/4537) | Q2 | site:linkedin.com/in gave Indeed and Glassdoor through the API; incognito browser gave the right site |
| 4 | link | read | [SerpApi #4396, Sep 30 2026](https://github.com/serpapi/public-roadmap/issues/4396) | Q2 | site:lever.co plus date filter came back empty through the API; opening the same URL by hand gave results |
| 5 | link | read | [SerpApi #4258, Sep 8 2026](https://github.com/serpapi/public-roadmap/issues/4258) | Q2 | Date-filtered search empty in incognito by hand, but gave results when signed in |
| 6 | link | read | [SerpApi #4128, Aug 7 2026](https://github.com/serpapi/public-roadmap/issues/4128) | Q2 | Four-site OR group intermittently irrelevant through the API |
| 7 | link | read | [SerpApi #3965, Jun 29 2026](https://github.com/serpapi/public-roadmap/issues/3965) | Q2 | Zero results for a two-site OR group was the vendor rewriting the query, not Google; fixed Jul 1 |
| 8 | link | read | [SerpApi #3783, May 4 2026](https://github.com/serpapi/public-roadmap/issues/3783) | Q2 | About half of site: OR searches unrelated through the API, right each time in a browser |
| 9 | link | read | [SerpApi #4549, Nov 4 2026](https://github.com/serpapi/public-roadmap/issues/4549) | Q3 | Many -site: exclusions gave an empty page 2 |
| 10 | link | read | [SerpApi #3071, Sep 25 2025](https://github.com/serpapi/public-roadmap/issues/3071) | Q3 | site: with exclusions gave 2 results on one endpoint; inurl: used as a stopgap |
| 11 | link | read | [SerpApi #4618, Nov 17 2026](https://github.com/serpapi/public-roadmap/issues/4618) | Q2 | Totals for dated site: searches vary wildly by page |
| 12 | link | read | [SerpApi #3781, May 4-Dec 18 2026](https://github.com/serpapi/public-roadmap/issues/3781) | Q2 Q3 | Swapped results for suspected bots; one engineer saw 0% bad with quotes or tbs=li:1 on Sep 22 |
| 13 | link | read | [SerpApi #3586, Mar 6 2026](https://github.com/serpapi/public-roadmap/issues/3586) | Q2 | after: and before: returned no organic results through the API; working again Jul 6 |
| 14 | link | read | [SerpApi #3592, Mar 9 2026](https://github.com/serpapi/public-roadmap/issues/3592) | Q2 | site: plus inurl: gave empty pages, inconsistently |
| 15 | link | read | [SerpApi #3637 on Bing, Mar-Dec 2026](https://github.com/serpapi/public-roadmap/issues/3637) | Q4 | Bing sometimes ignored site: even in an incognito browser |
| 16 | link | read | [SerpApi #2566 on Bing, 2025-2026](https://github.com/serpapi/public-roadmap/issues/2566) | Q4 | Bing operator searches often empty through the API |
| 17 | link | read | [SerpApi #4391, Sep 30 2026](https://github.com/serpapi/public-roadmap/issues/4391) | Q2 | At least 15k of about 1M requests answered only the first word |
| 18 | link | read | [SerpApi #3860 on Bing, May 29 2026](https://github.com/serpapi/public-roadmap/issues/3860) | Q4 | Random Bing results in Chrome incognito, normal in Firefox |
| 19 | link | thin | [SerpApi #4413 on Bing, Oct 5 2026](https://github.com/serpapi/public-roadmap/issues/4413) | Q4 | One unrelated Bing page |
| 20 | link | thin | [SerpApi #3955, Jun 24 2026](https://github.com/serpapi/public-roadmap/issues/3955) | Q2 | site: searches slow or failing for two days |
| 21 | link | read | [SerpApi changelog, Oct 19 2026](https://serpapi.com/blog/serpapi-weekly-changelog-october-12-18-2026/) | Q2 | News tab no longer served for site: searches when signed out |
| 22 | link | read | [SearchApi changelog, 2026](https://www.searchapi.io/announcements) | Q2 | A second vendor also fixed ignored site: and multi-site OR |
| 23 | link | read | [Nozzle, Poisoned Google SERPs, Oct 10, updated Nov 3 2026](https://nozzle.io/research/poisoned-google-serps/) | Q2 | Rank trackers got pages with swapped results from mid-September; 27.6% average, 68.6% peak |
| 24 | link | read | [Nozzle, Google Plays Dumb, Oct 22 2026](https://nozzle.io/research/google-plays-dumb/) | Q2 | Tracker pages that answer only part of the query, page title unchanged |
| 25 | link | read | [Nozzle, incognito sign-in wall, Nov 18 2026](https://nozzle.io/blog/google-killing-incognito-searches/) | Q2 | Google treated signed-out searches differently in November; a Google VP said it may be a test |
| 26 | link | thin | [Nozzle, what to do, Nov 11 2026](https://nozzle.io/blog/what-to-do-about-poisoned-serps/) | Q2 | Reporting advice |
| 27 | link | read | [BrightLocal, Oct 16 2026](https://www.brightlocal.com/blog/googles-anti-scraping-poison-serp/) | Q2 | Second vendor describing swapped results |
| 28 | link | read | [Coywolf, Oct 20 2026](https://coywolf.com/news/seo/google-is-feeding-rank-trackers-poisoned-serps-with-swapped-results-nozzle-finds/) | Q2 | Coverage of the Nozzle data, with its definition |
| 29 | link | read | [GrowthMarketing, Dec 24 2026](https://growthmarketing.ai/serp-scraping) | Q2 | Timeline of Google limits on scrapers; its own Serper searches |
| 30 | link | thin | [cloro on poisoned results, Dec 28 2026](https://cloro.dev/blog/google-poisoned-serps/) | Q2 | Says no filter catches a swapped page |
| 31 | link | read | [Hacker News, Nov 26 2026](https://news.ycombinator.com/item?id=50660723) | Q2 | One person says site: ignored when signed out; one agrees from memory; two could not reproduce it, including signed out on a VPN |
| 32 | link | read | [Hacker News, Nov 9 2026](https://news.ycombinator.com/item?id=50433277) | Q2 | site: sometimes gives a page of other sites; a reply ties it to sites with no results |
| 33 | link | read | [Hacker News, Jul 6 2023](https://news.ycombinator.com/item?id=36614049) | Q2 Q3 | Same complaint in 2023; full host name worked, Verbatim helped one and not another, many could not reproduce |
| 34 | link | read | [Hacker News, Danny Sullivan, Feb 15 2022](https://news.ycombinator.com/item?id=30352996) | Q2 | When quoted words match nothing Google drops the quotes and says so |
| 35 | link | thin | [Hacker News comment, Jan 8 2025](https://news.ycombinator.com/item?id=42630916) | Q4 | Job hunter searches one hiring site at a time |
| 36 | link | read | [Boolean Strings, Apr 16 2018](https://booleanstrings.com/2018/04/16/googles-numrange-is-broken/) | Q1 | Range in a phrase with site: gave zero, OR version gave many; said to fail in the US and work in Europe |
| 37 | link | read | [Boolean Strings, Oct 31 2019](https://booleanstrings.com/2019/10/31/natural-intelligence/) | Q1 | Range "seems to be working" again |
| 38 | link | read | [Boolean Strings list, May 1 2020](https://booleanstrings.com/2020/05/01/the-full-list-of-google-operators-2020/) | Q1 | Range listed as current |
| 39 | link | read | [Boolean Strings, nine mistakes, Apr 3 2020](https://booleanstrings.com/2020/04/03/avoid-these-nine-mistakes-on-google/) | Q3 | Parentheses ignored; long OR lists shrink results |
| 40 | link | read | [Boolean Strings, Nov 14 2022](https://booleanstrings.com/2022/11/14/deviations-from-boolean/) | Q3 | Few exact matches make Google loosen the query |
| 41 | link | read | [Boolean Strings, Oct 10 2022](https://booleanstrings.com/2022/10/10/researchers-run-restrictive-google-strings/) | Q3 | Quotes and operators push Google toward stricter matching |
| 42 | link | read | [Boolean Strings, Oct 30 2023](https://booleanstrings.com/2023/10/30/get-back-more-google-results-by-not-using-more/) | Q3 | Verbatim did not raise the result cap |
| 43 | link | read | [Boolean Strings, Jun 5 2024](https://booleanstrings.com/2024/06/05/curious-google-results-via-url-manipulation/) | Q3 | udm=14 is the plain web view |
| 44 | link | read | [Boolean Strings, Apr 23 2018](https://booleanstrings.com/2018/04/23/should-you-trust-all-google-tip-sheets/) | Q3 | Parentheses make no difference on Google |
| 45 | link | read | [ERE, Oct 31 2019](https://www.ere.net/articles/the-return-of-the-numrange) | Q1 | Range back after about two years; examples inside quotes with one site: |
| 46 | link | duplicate | [SourceCon copy, Oct 31 2019](https://sourcecon.com/the-return-of-the-numrange) | Q1 | Same article |
| 47 | link | read | [ERE, loyal workers, Oct 17 2024](https://www.ere.net/articles/how-to-source-loyal-workers) | Q1 | Teaches "3..15 years at" on one site; no counts given |
| 48 | link | read | [Boolean Black Belt, May 16 2011](https://booleanblackbelt.com/2011/05/linkedin-search-controlling-years-of-experience-compensation/) | Q1 | Ranges worked, excluding a range never did |
| 49 | link | read | [SearchReSearch, Mar 4 2013](https://searchresearch1.blogspot.com/2013/03/why-site-sometimes-doesnt-seem-to-work.html) | Q2 | Odd site: results from an incomplete host name |
| 50 | link | read | [Daniel Russell operator guide, Feb 8 2024](https://docs.google.com/document/d/1ydVaJJeL1EYbWtlfj9TPfBTE5IBADkQfZrQaBZxqXGs/mobilebasic) | Q3 | Personal operator guide by a search educator |
| 51 | link | read | [AnyAPI test, run Oct 2 2026](https://getanyapi.com/blog/google-search-operators) | Q1 Q2 | Range no effect in 0 of 3; site: 30 of 30; not a signed-in browser |
| 52 | link | read | [cloro test, Aug 19 2026](https://cloro.com/blog/google-search-operators/) | Q2 | site: 30 of 30 over three queries |
| 53 | link | read | [SEOmator test, Jul 13 2026](https://seomator.com/blog/google-search-operators-cheat-sheet) | Q1 Q2 | Marks the range as working; method compares overlap with a plain search, and does not list ranges among the promises it checked |
| 54 | link | read | [RankControl test, Oct 19 2026](https://rctrl.com/blog/search-operators) | Q2 | site:reddit.com 10 of 10 one way, non-Reddit results through the other data route |
| 55 | link | read | [AOFIRS test, Dec 5 2026](https://aofirs.org/blog/google-search-operators/) | Q2 Q3 | US desktop browser: single site: used throughout; "Missing:" line shows when an operator was treated as a word |
| 56 | link | read | [API Serpent, Nov 22 2026](https://apiserpent.com/blog/google-search-operators-still-work-2026) | Q1 | Range documented on the Advanced Search form |
| 57 | link | read | [Jakszukac list, Oct 9 2026](https://jakszukac.com/15-google-search-operators-you-dont-know-2026-edition/) | Q1 | Rates the range unstable; repeated claim |
| 58 | link | read | [Ahrefs list, updated Dec 10 2026](https://ahrefs.com/blog/google-advanced-search-operators) | Q1 | Range unreliable, hit-and-miss |
| 59 | link | read | [Semrush, Jun 13 2023](https://www.semrush.com/blog/google-search-operators/) | Q1 | Own test: 1990..1999 also returned later years |
| 60 | link | read | [Analyze list, Jun 22 2026](https://www.tryanalyze.ai/blog/google-advanced-search-operators) | Q1 | Range unreliable; repeated claim |
| 61 | link | read | [Orange MonkE list, Jul 13 2026](https://orangemonke.com/blogs/google-search-operators/) | Q1 | Range unreliable; repeated claim |
| 62 | link | read | [GreenGeeks list, May 15 2026](https://www.greengeeks.com/blog/google-search-operators-full-list-and-examples/) | Q1 | Range working; no test shown |
| 63 | link | read | [Admin365 list, Jul 14 2026](https://admin365.blog/2026/07/14/google-search-operators-that-still-work-in-2026-and-the-ones-that-dont/) | Q1 | Range listed; no test shown |
| 64 | link | read | [Niche Advertiser list, Nov 16 2026](https://nicheadvertiser.com/google-search-operators/) | Q1 | Range working; no test shown |
| 65 | link | read | [Lawrence Hitches list, Sep 5 2026](https://www.lawrencehitches.com/google-search-operators-cheatsheet/) | Q1 | Range working; no test shown |
| 66 | link | read | [Khalid Hossen, Oct 26 2026](https://khalidhossen.com/google-search-operators/) | Q1 | Range from the Advanced Search form |
| 67 | link | read | [Kevin Leary, updated 2026](https://www.kevinleary.net/blog/google-search-operators-reference/) | Q3 | Says Google ignores parentheses |
| 68 | link | read | [Ignite Visibility, Feb 2026](https://ignitevisibility.com/what-are-google-search-operators/) | Q1 | Range useful for prices; no test shown |
| 69 | link | read | [MaxIntel, updated Dec 22 2026](https://maxintel.org/google-dorking-reference-2026.html) | Q2 Q3 | site: rated working, inurl: broken since October; Web filter advised |
| 70 | link | read | [OSINT Combine, Jul 22 2026](https://www.osintcombine.com/post/has-googles-obsession-with-ai-ruined-google-dorking) | Q2 | Dorking "still works, for now" after the May search box change |
| 71 | link | read | [EspectrOSINT, Jul 31 2026](https://www.espectrosint.com/blog/google-dorking-for-investigators) | Q3 | Build one operator at a time and check each result |
| 72 | link | read | [GadeKuldeep field guide, 2026](https://github.com/GadeKuldeep/Google-Dorking-2026) | Q1 Q3 | Range may be read as plain words; several operators together can empty results |
| 73 | link | read | [Thunderbit parameters, Aug 13 2026](https://thunderbit.com/blog/google-search-parameters-operators) | Q3 | li:1 and as_sitesearch active; udm=14 sometimes stripped |
| 74 | link | read | [Digital Digging, May 28 2026](https://www.digitaldigging.org/p/so-you-still-think-you-can-google) | Q3 | Recommends udm=14 with site: |
| 75 | link | read | [Sirch, Dec 1 2026](https://sirch.boogdan.com/blog/google-search-operators-not-working/) | Q3 Q4 | Remove operators one at a time; did not test Google |
| 76 | link | thin | [search123, Aug 12 2026](https://search123.top/posts/google-search-operators-exact-results/) | Q2 | Method partly uses the Custom Search API, so weak for normal search |
| 77 | link | read | [Search Engine Journal, Jul 21 2020](https://www.searchenginejournal.com/google-search-site-command-is-broken/375149/) | Q2 | Google confirmed and fixed a site: bug that hid pages |
| 78 | link | read | [Ascend, Sep 25 2025](https://jugaldb.substack.com/p/stop-applying-to-ghost-jobs) | Q4 | 15-site OR group; pay by quoted amounts such as "$80,000" |
| 79 | link | read | [JobBloom on DEV, Nov 15 2026](https://dev.to/magicnull/how-to-search-greenhouse-lever-and-ashby-jobs-in-one-place-1mk5) | Q3 Q4 | Four-site OR group "works"; warns of 32 words and closed jobs |
| 80 | link | read | [CareerHound guide, undated](https://www.careerhound.io/remote/ats-job-search/) | Q3 | Advises one host at a time |
| 81 | link | read | [Dorking.app for job seekers, Nov 15 2026](https://dorking.app/for/job-seekers/) | Q4 | Pay by "$180,000" or "salary range"; no range |
| 82 | link | read | [Newsweek, Apr 9 2024](https://www.newsweek.com/genius-google-hack-makes-first-apply-dream-job-1888330) | Q4 | Popular tip joins hiring sites with &#124; |
| 83 | link | read | [goodeworkers.org PR 58, Sep 30 2026](https://github.com/GoodEWorkers/goodeworkers.org/pull/58) | Q3 | Ships one link per hiring site plus an all-four link |
| 84 | link | read | [gary job skill, Dec 22 2026](https://github.com/juliannichollsc/gary/blob/HEAD/.claude/skills/source-web/SKILL.md) | Q3 | Pilot notes: two sites joined with OR gave uneven, partial results; use one. Agent search tool, not a Google browser |
| 85 | link | read | [Tachion docs, Dec 24 2026](https://github.com/chancechime/Tachion/blob/HEAD/docs/how-it-works.md) | Q3 | Splits sites over several searches because of the word limit |
| 86 | link | read | [Pathfinder guide, Dec 22 2026](https://github.com/PDixant/Pathfinder/blob/HEAD/docs/GUIDE.md) | Q3 | Two sites per search by default; more finds fewer companies |
| 87 | link | read | [Ireland job radar queries, Dec 26 2026](https://github.com/PriyansuMaurya/ireland-tech-job-radar/blob/HEAD/queries.md) | Q3 | One site per query with a small OR group |
| 88 | link | read | [Curriculum job sources, Dec 25 2026](https://github.com/MiquelGomezCorral/Curriculum/blob/HEAD/job-search/search/sources.md) | Q2 Q4 | Agent search tool leaked other sites; lists hiring APIs it called |
| 89 | link | read | [DuckDuckGo syntax help](https://duckduckgo.com/duckduckgo-help-pages/results/syntax/) | Q4 | Admits operators are not fully right and shows related results when none match |
| 90 | link | read | [Brave operators help](https://search.brave.com/help/operators) | Q4 | site: and OR documented, marked experimental; no range |
| 91 | link | read | [Kagi operators help](https://help.kagi.com/kagi/features/search-operators.html) | Q4 | site:, OR and parentheses documented; no range |
| 92 | link | read | [Bing keywords help](https://support.microsoft.com/en-us/topic/advanced-search-keywords-ea595928-5d63-4a0b-9c6b-0b769865e78a) | Q4 | Documents its keywords and grouping with OR in parentheses; no range seen |
| 93 | link | read | [Microsoft Q&A on Bing, Jun 2023-May 2024](https://learn.microsoft.com/en-us/answers/questions/2343318/bing-search-operators-do-not-function-properly-or) | Q4 | Users say Bing operators are unreliable |
| 94 | link | thin | [Microsoft Q&A on Bing filters](https://learn.microsoft.com/en-us/answers/questions/2341814/why-is-bing-advanced-search-filters-still-not-work) | Q4 | One similar complaint |
| 95 | link | read | [Greenhouse Job Board API](https://developers.greenhouse.io/job-board.html) | Q4 | Reading jobs needs no login; pay ranges with pay_transparency=true |
| 96 | link | read | [Ashby Job Postings API, Oct 23 2026](https://developers.ashbyhq.com/docs/public-job-posting-api) | Q4 | includeCompensation=true returns minimum and maximum pay |
| 97 | link | read | [Lever postings API](https://github.com/lever/postings-api) | Q4 | Public postings with an optional salaryRange |
| 98 | link | read | [Workable API help](https://help.workable.com/hc/en-us/articles/115012771647) | Q4 | This route needs the employer's token |
| 99 | link | read | [Web Applications 27753, 2012](https://webapps.stackexchange.com/questions/27753) | Q1 | Excluding a range did not work in 2012 |
| 100 | link | read | [Web Applications 172408, Oct 13 2023](https://webapps.stackexchange.com/questions/172408) | Q1 | Asker says ranges cannot carry K or M |
| 101 | link | thin | [Findem, Dec 2 2026](https://www.findem.ai/blog/google-x-ray-search) | Q2 | Recruiting guide still teaches single site:; no breakage reported |
| 102 | link | read | [GrowthSeeded, Nov 14 2026](https://growthseeded.com/blog/google-x-ray-search-linkedin) | Q3 | Add one part at a time and check |
| 103 | link | thin | [Pin, updated Dec 21 2026](https://pin.com/blog/x-ray-search-recruiters/) | Q2 | Recruiting guide says core operators still work |
| 104 | link | blocked | [Reddit](https://www.reddit.com/r/google/) | Q1-Q4 | 403. The Codex route had 0% weekly allowance left |
| 105 | link | blocked | [WebmasterWorld 4121704](https://www.webmasterworld.com/google/4121704.htm) | Q2 | 403 |
| 106 | link | blocked | [Google Community 370716820](https://support.google.com/websearch/thread/370716820) | Q1 Q2 | Title only: "Operator Not Working (Sometimes)" |
| 107 | link | blocked | [Google Community 249884055](https://support.google.com/websearch/thread/249884055) | Q1 Q2 | Title only |
| 108 | link | blocked | [Google Community 203039144](https://support.google.com/websearch/thread/203039144) | Q2 | Title only |
| 109 | link | blocked | [Serpwatch](https://serpwatch.io/blog/google-broke-rank-tracker-search/) | Q2 | 403 |
| 110 | link | blocked | [Rankevra](https://rankevra.com/blog/search-operators-in-2026-what-works-what-s-dead) | Q1 | Site suspended |
