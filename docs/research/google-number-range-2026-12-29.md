# Does Google's number range still work for salaries?

**Update, same day:** the range matched nothing with or without dollar signs, and results appeared without it. See [the follow-up](google-operators-2026-12-29.md), which replaces the recommendation below.

Checked 2026-12-29. Light research. No Google results page was tested, because
[Google's robots.txt](https://www.google.com/robots.txt) disallows automated use of `/search`.

## Answer

Do not rely on `70000..250000` as the default salary filter. Google still documents the
operator, but the one 2026 test we found says it had no effect, and it has broken before.
Confidence that it is unreliable: high. Confidence that it caused the empty result seen on
2026-12-29: medium, until links A and B below are compared.

Recommended default, replacing the range:

```
frontend Remote (salary OR "pay range") (site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com) after:2025-12-31
```

This finds postings that mention pay. It does not check the amount, so the page should not
claim that it does. Keep the number range as an option that is off by default.

## Documented

- Google's [Advanced Search form](https://www.google.com/advanced_search?hl=en) still has "numbers
  ranging from". Its hint: "Put 2 periods between the numbers and add a unit of measure:
  10..35 lb, $300..$500, 2010..2011". Our query has no unit. No example has commas.
- Google's [Refine Google searches](https://support.google.com/websearch/answer/2466433?hl=en) help page
  lists quotes, `site:`, `-`, `before:`, `after:` and `filetype:`. It does not list number ranges.
  When or whether they were removed is unknown: the Wayback Machine refused our request.
- [Search Central](https://developers.google.com/search/docs/monitor-debug/search-operators) does not
  list number ranges either.
- `before:` and `after:` use the date Google thinks a page was last updated, not the posting date.
- A February 2024 [operator guide by Daniel Russell](https://docs.google.com/document/d/1ydVaJJeL1EYbWtlfj9TPfBTE5IBADkQfZrQaBZxqXGs/mobilebasic)
  lists the range, "with no spaces". It also says Google ignores parentheses and that `OR` joins
  only its neighbours. This is a personal guide, not Google documentation.

## Tested by others

| Date | Finding |
| --- | --- |
| Apr 2018 | [Boolean Strings](https://booleanstrings.com/2018/04/16/googles-numrange-is-broken/): broken. `"managed 10..12 people"` on one site gave zero results while the `OR` version gave many. |
| Oct 2019 | [ERE](https://www.ere.net/articles/the-return-of-the-numrange): fixed. Examples combine it with `site:` and several `OR` groups, and use `500000..700000` for home prices. |
| 2023 | [Semrush](https://www.semrush.com/blog/google-search-operators/): mixed results. [Ahrefs](https://ahrefs.com/blog/google-advanced-search-operators): "hit-and-miss", not officially deprecated. |
| Oct 2026 | [AnyAPI](https://getanyapi.com/blog/google-search-operators): no effect. No result for `olympics 1980..1990` showed a number in the range. `before:` and `after:` passed 3 of 3. This went through a paid search API, not a signed-in browser. |

"No effect" and "zero results" are different failures. The 2018 report matches ours. The 2026
one does not.

## Tested here

**Length.** The default "frontend, Remote, 1 year" query is 17 space-separated pieces, or 18 with
both dates. Without the lone parentheses it is 15 or 16. The 32-word limit
([Google Guide](https://googleguide.com/interpreting_queries.html), an old third-party source) is not the
cause. A three-word title with every perk ticked reaches 29 or 30, so a longer title could pass it.
Extra words are dropped from the end, which is where the dates are.

**How postings write pay.** 2,729 live postings from eight company boards on Greenhouse's public API
(Stripe, Airbnb, GitLab, Figma, Discord, Cloudflare, Reddit, Databricks):

- 977 had a comma amount such as `$120,000`. 2 had `$120k`. None had `$120000`.
- 867 had a comma amount between $70,000 and $250,000. Of those, 864 also said "salary",
  "pay range" or "compensation range".
- 317 postings used one of those phrases with no such amount, so the words let some extra jobs in.

These are large technology companies on one hiring system. Smaller employers may differ.

**Ordinary web search tool.** Two variants were tried. It ignored the `site:` filters, so it says nothing
about Google.

## Inferred

- If the range works, `$70000..$250000` is the best form to try, because it follows Google's hint.
- Whether a range matches `$120,000` or `120k` is not documented anywhere we found. `120k` is unlikely,
  and rare in postings anyway.
- The space after `(`, the six `OR` sites and `after:` are unlikely causes. No source reports them
  breaking a range, but nobody has tested our exact mix.

## Compare by hand

Open A and B first. If B has results and A has none, the range is the cause. If both are empty, it is
something else.

- **A. Today's query:** [open in Google](https://www.google.com/search?q=frontend+Remote+70000..250000+%28+site%3Agreenhouse.io+OR+site%3Abreezy.hr+OR+site%3Ajobs.lever.co+OR+site%3Aapply.workable.com+OR+site%3Abamboohr.com+OR+site%3Ajobs.ashbyhq.com+%29+after%3A2025-12-31)
  `frontend Remote 70000..250000 ( site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com ) after:2025-12-31`
- **B. No range (the key comparison):** [open in Google](https://www.google.com/search?q=frontend+Remote+%28+site%3Agreenhouse.io+OR+site%3Abreezy.hr+OR+site%3Ajobs.lever.co+OR+site%3Aapply.workable.com+OR+site%3Abamboohr.com+OR+site%3Ajobs.ashbyhq.com+%29+after%3A2025-12-31)
  `frontend Remote ( site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com ) after:2025-12-31`
- **C. Pay words instead of the range:** [open in Google](https://www.google.com/search?q=frontend+Remote+%28salary+OR+%22pay+range%22%29+%28site%3Agreenhouse.io+OR+site%3Abreezy.hr+OR+site%3Ajobs.lever.co+OR+site%3Aapply.workable.com+OR+site%3Abamboohr.com+OR+site%3Ajobs.ashbyhq.com%29+after%3A2025-12-31)
  `frontend Remote (salary OR "pay range") (site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com) after:2025-12-31`
- **D. Range with $:** [open in Google](https://www.google.com/search?q=frontend+Remote+%2470000..%24250000+%28site%3Agreenhouse.io+OR+site%3Abreezy.hr+OR+site%3Ajobs.lever.co+OR+site%3Aapply.workable.com+OR+site%3Abamboohr.com+OR+site%3Ajobs.ashbyhq.com%29+after%3A2025-12-31)
  `frontend Remote $70000..$250000 (site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com) after:2025-12-31`
- **E. Range with $ and commas:** [open in Google](https://www.google.com/search?q=frontend+Remote+%2470%2C000..%24250%2C000+%28site%3Agreenhouse.io+OR+site%3Abreezy.hr+OR+site%3Ajobs.lever.co+OR+site%3Aapply.workable.com+OR+site%3Abamboohr.com+OR+site%3Ajobs.ashbyhq.com%29+after%3A2025-12-31)
  `frontend Remote $70,000..$250,000 (site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com) after:2025-12-31`
- **F. Today's query, no space inside the parentheses:** [open in Google](https://www.google.com/search?q=frontend+Remote+70000..250000+%28site%3Agreenhouse.io+OR+site%3Abreezy.hr+OR+site%3Ajobs.lever.co+OR+site%3Aapply.workable.com+OR+site%3Abamboohr.com+OR+site%3Ajobs.ashbyhq.com%29+after%3A2025-12-31)
  `frontend Remote 70000..250000 (site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com) after:2025-12-31`
- **G. Range, one site, no date:** [open in Google](https://www.google.com/search?q=frontend+Remote+70000..250000+site%3Agreenhouse.io)
  `frontend Remote 70000..250000 site:greenhouse.io`
- **H. Range on its own terms, no sites or date:** [open in Google](https://www.google.com/search?q=frontend+salary+%2470000..%24250000)
  `frontend salary $70000..$250000`

## Still unknown

- Whether the range alone caused the empty page.
- Whether Google treats the range differently by country, account or experiment.
- How many results the recommended query returns in Google.
