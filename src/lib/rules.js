// The numbers and rules behind the map's filter chips, pin looks, badges and the Top screen,
// in one place. Every screen asks these functions; none of them re-implements a rule.
//
// A CHIP IS DEFINED BY ITS RULE, NOT BY HOW THE PIN LOOKS. A home shows under every chip whose
// rule it meets (so the Home of the week home, if it is also 4.5+ from 3+ ratings, shows under
// Gold, Hot and Home of the week). The pin picture is a separate thing: one shape per home,
// chosen by priority (crown, then gold, then the rest) in `pinKind` (homeStats / statsCore.js).
//
//   Chip              Key      A home meets it when                                   Same as on Top
//   ----------------  -------  -----------------------------------------------------  ---------------------
//   Unrated           unrated  it has no ratings at all (yours count)                  -
//   Under 3.5         low      average is under 3.5                                    -
//   3.5 and up        mid      average is 3.5 or more AND it is not Gold yet           -
//                              (Gold needs 3 ratings, so 4.8 from 2 ratings is here)
//   Gold              high     average is 4.5 or more from at least 3 ratings          Top rated list
//   Hot               hot      2 or more ratings or comments in the last 7 days        Hot this week list
//   Home of the week  week     the ONE hot home with the best average (3+ ratings;     Home of the week card
//                              a tie goes to more ratings)
//   Mine              mine     you have rated it                                       -
//
// Unrated, Under 3.5, 3.5 and up and Gold never overlap and together cover every home. Hot, Home
// of the week and Mine can overlap with those and with each other. A home passes the map's chips
// when it meets ANY chip that is switched on.
export const HOT_DAYS = 7
export const HOT_MIN_ACTIVITY = 2
export const GREEN_MIN = 3.5
export const GOLD_MIN = 4.5
export const GOLD_MIN_RATINGS = 3

// `stat` is one home's stats: { avg (number or null), count, hot, week }.
export const isUnrated = (stat) => stat.count === 0
export const isUnder = (stat) => stat.count > 0 && stat.avg < GREEN_MIN
export const isGold = (stat) => stat.count >= GOLD_MIN_RATINGS && stat.avg >= GOLD_MIN
export const isMidUp = (stat) => stat.count > 0 && stat.avg >= GREEN_MIN && !isGold(stat)
export const isHot = (stat) => !!stat.hot
export const isWeek = (stat) => !!stat.week

// Chip key -> its rule. `mine` (second argument) is true when the visitor has rated the home.
export const CHIP_RULES = {
  unrated: (stat) => isUnrated(stat),
  low: (stat) => isUnder(stat),
  mid: (stat) => isMidUp(stat),
  high: (stat) => isGold(stat),
  hot: (stat) => isHot(stat),
  week: (stat) => isWeek(stat),
  mine: (stat, mine) => !!mine,
}

export const meetsChip = (key, stat, mine = false) => (CHIP_RULES[key] ? CHIP_RULES[key](stat, mine) : false)

// Every chip key a home meets, in chip order.
export const chipsMet = (stat, mine = false) => Object.keys(CHIP_RULES).filter((key) => CHIP_RULES[key](stat, mine))
