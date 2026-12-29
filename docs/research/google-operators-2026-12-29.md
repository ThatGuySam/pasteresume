# Why Google job searches come up empty or show the wrong sites

Checked 2026-12-29. This replaces the recommendation in [the earlier number range memo](google-number-range-2026-12-29.md).

Scope: how `/jobs` should write its Google links. No Google results page was opened by a script, because Google's [robots.txt](https://www.google.com/robots.txt) disallows it.

## Short answer

Search one hiring site at a time and drop the number range. Google announced no change to either. In practice the range returned nothing in our test, and searches that list several sites let other sites in. Next, open a few single-site searches by hand. The main uncertainty is whether single-site searches stay clean in an ordinary signed-in browser.

## What we saw

In a signed-in desktop browser on 2026-12-29:

- `frontend Remote $70000..$250000` with six `site:` terms joined by `OR` matched nothing. `70000..250000` did the same.
- Without the range there were results, but Indeed, remotefrontendjobs.com and remoteonly.io came above Greenhouse. None of them were on the list.

So adding the range empties this search. Whether a range fails in every search is not known.

## Number range

- **Google:** the [Advanced Search form](https://www.google.com/advanced_search?hl=en) still offers it: "Put 2 periods between the numbers and add a unit of measure: 10..35 lb, $300..$500, 2010..2011". The [help page](https://support.google.com/websearch/answer/2466433?hl=en) showed `camera $50..$100` in a March 2023 copy and no longer did by February 2024. No retirement notice was found.
- **Others:** [zero results in April 2018](https://booleanstrings.com/2018/04/16/googles-numrange-is-broken/), [working again in October 2019](https://www.ere.net/articles/the-return-of-the-numrange), [partly wrong in 2023](https://www.semrush.com/blog/google-search-operators/), and [no effect in October 2026](https://getanyapi.com/blog/google-search-operators). One [July 2026 test](https://seomator.com/blog/google-search-operators-cheat-sheet) says it works, without showing that it checked prices.

## Site limits

- **Google:** `site:` is described as showing [results only from that domain](https://developers.google.com/search/docs/monitor-debug/search-operators/all-search-site). Extra sites contradict that, so this looks like a fault or an unannounced change.
- **Search data companies:** SerpApi customers reported leaks from May 2026, worse in September and October. Its [status page](https://status.serpapi.com/) said on 2026-12-29 that nearly all single-site searches were clean, while combined ones "may still include results from other domains".
- **By hand:** a SerpApi engineer [opened a multi-site search](https://github.com/serpapi/public-roadmap/issues/4314) and saw other sites. Brackets, quotes and moving `site:` did not help. One site per search did. The same thread also has single-site failures through the API.
- **Against a new change:** a [2023 thread](https://news.ycombinator.com/item?id=36614049) has the same complaint, and [people in November 2026](https://news.ycombinator.com/item?id=50660723) disagreed about whether they could reproduce it.

## What to avoid

- Claiming a salary filter. Pay words find posts that mention pay and do not check the amount.
- Relying on parentheses, Verbatim or the Web filter to enforce `site:`. Nothing we found shows that they do.

## Recommendation

Use `frontend Remote salary OR "pay range" site:jobs.lever.co before:… after:…`, with one link per site. In [our earlier sample](google-number-range-2026-12-29.md), 864 of 867 posts with a salary from $70,000 to $250,000 used a pay phrase.

If single-site searches also leak, try Google's [Programmable Search Engine](https://support.google.com/programmable-search/answer/9069107?hl=en). The free version has ads and can be limited to these six sites. It is untested here, and its results differ from google.com. For real pay filtering, [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api), [Greenhouse](https://developers.greenhouse.io/job-board.html) and [Lever](https://github.com/lever/postings-api) publish job feeds with pay when the employer gives it, but only one company at a time.

**This would change the advice:** a single-site search showing other sites, or a range working on a single site.

## Research receipt

- Links read: 144, across 73 sites. Logs: [official sources](google-operators-2026-12-29-official-sources.md) and [community sources](google-operators-2026-12-29-community-sources.md).
- Code files read: none. The question is about a search service's behavior.
- Skill file hash: 14a1b078fcb5. Run ID: unavailable. Category: product behavior.
- Reopened for this memo: Advanced Search, SerpApi status, SerpApi issue 4314. Other claims rest on the logs.
- Reddit, second try: a Gemini agent in Antigravity opened no threads. It only got search summaries with no links, dates or quotes, so nothing from it is used here.
- Gaps: Reddit refused access, Google's Help Community loaded only in part, and the Wayback Machine refused, so Common Crawl copies were used.
- Unresolved: single-site searches in a signed-in browser, and whether dates also cause empty results.
