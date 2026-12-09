// Small helpers for showing a home. Addresses in homes.json are already
// block-level ("2400 block of Warren Ave N"), so we never show more than that.

const trimZeros = (n) => String(Number(n.toFixed(2)))

export function factsLine(home) {
  const parts = []
  if (home.beds) parts.push(`${home.beds} bd`)
  if (home.baths) parts.push(`${trimZeros(home.baths)} ba`)
  if (home.sqft) parts.push(`${home.sqft.toLocaleString('en-US')} sq ft`)
  if (home.yearBuilt) parts.push(`built ${home.yearBuilt}`)
  return parts.join(' · ')
}

// "Fremont · Duplex · Craftsman era", used as the small label under the address.
export function typeLine(home) {
  const kind = home.type === 'Single-family' ? home.style : `${home.type} · ${home.style}`
  return home.neighborhood ? `${home.neighborhood} · ${kind}` : kind
}

// "★ 4.3 · 7 ratings" for a home's stats, or a nudge when nobody has rated it.
// What made a home Hot, for the Top screen: "2 ratings this week", "1 rating and 1 comment this
// week", "2 comments this week". The numbers add up to `stat.activity`, the number the Hot rule
// counts (2 or more ratings or comments in the last 7 days), so a Hot row never looks like it
// breaks the rule even when the home has only 1 rating in total. Replies count as comments.
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
export function activityText(stat) {
  const parts = []
  if (stat.recentRatings) parts.push(plural(stat.recentRatings, 'rating'))
  if (stat.recentComments) parts.push(plural(stat.recentComments, 'comment'))
  return parts.length ? `${parts.join(' and ')} this week` : ''
}

export const ratingText = (stat) =>
  stat.count ? `★ ${stat.avg.toFixed(1)} · ${stat.count} rating${stat.count === 1 ? '' : 's'}` : 'Not rated yet · be first'
