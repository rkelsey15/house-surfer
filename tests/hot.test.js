// Hot this week: every Hot home shows numbers that agree with the Hot rule (2 or more ratings or
// comments in the last 7 days). Found Dec 8: a visitor who rated an unrated home once and commented
// once made it Hot, and the Top row said only "1 rating". The seed was fine; the row showed the
// total rating count, not the activity the rule counts. Hot rows now show both.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sampleRating, sampleRecentRatings } from '../src/lib/sampleData.js'
import { computeStats, sampleStats } from '../src/lib/statsCore.js'
import { activityText, ratingText } from '../src/lib/format.js'
import { homeOfTheWeek, hotThisWeek } from '../src/lib/top.js'
import { GOLD_MIN_RATINGS, HOT_MIN_ACTIVITY } from '../src/lib/rules.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const homes = JSON.parse(read('../public/data/homes.json')).filter((h) => h.type !== 'Townhouse')
const sample = sampleStats(homes)
const NOW = Date.now()
const today = new Date(NOW).toISOString()
const daysAgo = (n) => new Date(NOW - n * 86400000).toISOString()
const unrated = homes.filter((h) => sample.get(h.id).count === 0)
const comment = (home_id, created_at = today, deleted_at = null) => ({ home_id, created_at, deleted_at })

// The numbers in "1 rating and 1 comment this week", added up.
const shownActivity = (text) => [...text.matchAll(/(\d+) (rating|comment)/g)].reduce((n, m) => n + Number(m[1]), 0)
const shownRatings = (text) => Number(text.match(/· (\d+) rating/)?.[1] ?? 0)

// Visitor histories that can make a home Hot, including the ones that found the bug.
const SCENARIOS = {
  'fresh visitor': { ratings: {}, comments: [] },
  'rated an unrated home once and commented once (the reported bug)': {
    ratings: { [unrated[0].id]: { stars: 4, at: today } },
    comments: [comment(unrated[0].id)],
  },
  'replied twice on an unrated home, no rating (replies need no rating)': {
    ratings: {},
    comments: [comment(unrated[1].id), comment(unrated[1].id)],
  },
  'old rating (10 days ago) plus 2 comments today': {
    ratings: { [unrated[2].id]: { stars: 5, at: daysAgo(10) } },
    comments: [comment(unrated[2].id), comment(unrated[2].id)],
  },
  'a deleted comment does not count': {
    ratings: { [unrated[3].id]: { stars: 3, at: today } },
    comments: [comment(unrated[3].id, today, today)],
  },
  'visitor rated 60 homes and commented on 5': (() => {
    const ratings = {}
    const comments = []
    for (let i = 0; i < 60; i++) ratings[homes[i * 37].id] = { stars: (i % 5) + 1, at: today }
    for (let i = 0; i < 5; i++) comments.push(comment(homes[i * 37].id))
    return { ratings, comments }
  })(),
}

test('seed: a home never has more recent sample ratings than sample ratings, and seeded-hot homes have 3 or more', () => {
  for (const h of homes) {
    const { count } = sampleRating(h.id)
    const recent = sampleRecentRatings(h.id)
    assert.ok(recent <= count, `${h.id}: recent ${recent} > total ${count}`)
    if (recent >= HOT_MIN_ACTIVITY) assert.ok(count >= 3, `${h.id}: seeded hot with ${count} ratings`)
  }
})

test('every Hot home, in every scenario: 2+ activity shown, numbers add up, rating count >= recent ratings', () => {
  for (const [name, { ratings, comments }] of Object.entries(SCENARIOS)) {
    const stats = computeStats(homes, sample, ratings, comments, NOW)
    const hot = hotThisWeek(homes, stats)
    assert.ok(hot.length > 0, name)
    for (const { home, stat } of hot) {
      const where = `${name}: ${home.address}`
      assert.equal(stat.recentRatings + stat.recentComments, stat.activity, where)
      assert.ok(stat.activity >= HOT_MIN_ACTIVITY, where)
      assert.ok(stat.recentRatings <= stat.count, `${where}: ${stat.recentRatings} recent ratings but ${stat.count} in total`)
      const text = activityText(stat)
      assert.equal(shownActivity(text), stat.activity, `${where}: "${text}"`)
      assert.ok(shownActivity(text) >= 2, `${where}: "${text}"`)
      assert.ok(shownRatings(ratingText(stat)) >= stat.recentRatings, `${where}: "${ratingText(stat)}"`)
    }
  }
})

test('the reported case now reads "1 rating and 1 comment this week" next to "1 rating"', () => {
  const { ratings, comments } = SCENARIOS['rated an unrated home once and commented once (the reported bug)']
  const stat = computeStats(homes, sample, ratings, comments, NOW).get(unrated[0].id)
  assert.ok(stat.hot)
  assert.equal(activityText(stat), '1 rating and 1 comment this week')
  assert.equal(ratingText(stat), '★ 4.0 · 1 rating')
  const replies = SCENARIOS['replied twice on an unrated home, no rating (replies need no rating)']
  const s2 = computeStats(homes, sample, replies.ratings, replies.comments, NOW).get(unrated[1].id)
  assert.ok(s2.hot)
  assert.equal(activityText(s2), '2 comments this week')
  const old = SCENARIOS['old rating (10 days ago) plus 2 comments today']
  assert.equal(activityText(computeStats(homes, sample, old.ratings, old.comments, NOW).get(unrated[2].id)), '2 comments this week')
  const del = SCENARIOS['a deleted comment does not count']
  const s4 = computeStats(homes, sample, del.ratings, del.comments, NOW).get(unrated[3].id)
  assert.ok(!s4.hot && s4.activity === 1)
})

test('fresh visitor: every Hot home has 2 or more ratings in total', () => {
  const stats = computeStats(homes, sample, {}, [], NOW)
  for (const { home, stat } of hotThisWeek(homes, stats)) assert.ok(stat.count >= 2, home.address)
})

test('the crown home has 3 or more ratings in every scenario', () => {
  for (const [name, { ratings, comments }] of Object.entries(SCENARIOS)) {
    const crown = homeOfTheWeek(homes, computeStats(homes, sample, ratings, comments, NOW))
    assert.ok(crown, name)
    assert.ok(crown.stat.count >= GOLD_MIN_RATINGS, `${name}: crown has ${crown.stat.count} ratings`)
  }
})

test('Top shows the activity line on Hot rows and the Home of the week card only', () => {
  const src = read('../src/screens/Top.jsx')
  assert.ok(/\{hot && <span className="top-hot">\{activityText\(stat\)\}<\/span>\}/.test(src), 'Hot rows')
  assert.ok(src.includes('<span className="top-hot">{activityText(row.stat)}</span>'), 'week card')
  assert.ok(/rows=\{hot\}\s*hot\s*seeAll/.test(src), 'the Hot section turns it on')
  assert.equal((src.match(/\bhot\s*\n\s*seeAll/g) ?? []).length, 1, 'Top rated does not')
})
