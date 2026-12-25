# Editorial workflow: from feed to published story

**The golden rule: nothing is ever published automatically.** The feed robot only creates drafts. A human decides what goes live.

## Daily routine (about 3 hours for 12–20 stories)

1. **Open the drafts PR.** GitHub → Pull requests → "Drafts for review (feed robot)".
2. **Triage (15 min).** Delete drafts that are not worth covering: minor, duplicate, or not of global interest.
3. **For each story you keep (about 10 minutes each):**
   - Open and read **every source link**.
   - Rewrite the headline: neutral, accurate, no clickbait, ≤ 100 characters.
   - Write or fix the summary and body **in your own words**, using the four sections:
     *What happened · Why it matters · Background · What's next*.
   - Check every `[VERIFY]` claim against a source, then remove the marker. Delete any claim you can't verify.
   - Replace every `[EDITOR]` placeholder.
   - Add relevant `tags`, plus `people` and `topics` (slugs of existing profiles and topics).
   - Optional: add a licensed `image` with `alt`, `credit` and `license`.
   - Set:
     ```yaml
     status: published
     reviewedBy: "Your Name"
     reviewedAt: 2026-12-25T10:00:00Z
     ```
4. **Political or breaking stories** (`sensitivity` includes `political` or `breaking`):
   - Add a **second source from a different website**.
   - For political **news** and any **breaking** story, a **second editor** checks it and adds `secondReviewBy: "Their Name"`. (Evergreen explainers and profiles with `kind: explainer` or `kind: profile-feature` need one reviewer + 2 independent sources.)
5. **Merge the PR.** CI must be green. The site rebuilds and deploys automatically in about 2 minutes.

## What CI blocks (you'll see a red ✖ with the reason)
- Published without `reviewedBy` / `reviewedAt`
- Political or breaking story with fewer than 2 independent sources (Wikipedia + Wikidata count as one)
- Political news or any breaking story without a second reviewer (a different person)
- Leftover `[VERIFY]` or `[EDITOR]` markers
- More than 12 consecutive words copied from the source text
- An image without alt text, credit or license
- Invalid fields (for example a summary that is too short or a wrong category)
- Sample content, in launch mode

## Writing rules (summary of the public Editorial Policy)
- **No invented quotes.** Quote only exact words from a reliable source, and link to it.
- **No speculation** about anyone's health, relationships or private life.
- **"Alleged", "charged", "convicted"** mean different things. Use the right one.
- **Plain English.** Explain any unavoidable term in one sentence.
- **If unsure, leave it out** or say clearly that it is unconfirmed.

## Writing your own story (not from the robot)
```bash
npm run new:article -- "Why the world is watching the X summit" world explainer
npm run dev    # preview at http://localhost:4321 (drafts are visible locally)
```

## People profiles (`src/content/people/`)
- Every fact in `keyFacts` needs a `sourceUrl`.
- Add official websites and Wikipedia/Wikidata links to `sameAs`.
- Images: Wikimedia Commons (with attribution) or official press kits only. **Never AI images of real people.**
- Update the profile (and `updatedAt`) when the person is in major news.

## Corrections
Add an entry to the article, set `updatedAt`, and merge. The correction appears on the article and on `/corrections/`.
```yaml
corrections:
  - date: 2026-12-26
    note: "An earlier version misstated the date of the vote. It was 12 March, not 13 March."
updatedAt: 2026-12-26T09:00:00Z
```

## Retracting a story
Set `status: retracted`. It disappears from the site on the next build. Add a correction note to any related story if needed.
