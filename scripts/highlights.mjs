// Home highlights: facts about the house and lot, read from two King County Assessor files
// and saved in homes.json under short keys. The app turns them into chips and a one-line
// description in src/lib/highlights.js (thresholds live there, so they can change without
// re-running the data script).
//
//   EXTR_ResBldg.csv (the building):  Stories, SqFtOpenPorch, SqFtEnclosedPorch, SqFtDeck,
//     FpSingleStory + FpMultiStory + FpFreestanding + FpAdditional (fireplaces), SqFtFinBasement,
//     DaylightBasement, SqFtGarageAttached, SqFtGarageBasement, YrRenovated, BrickStone
//   EXTR_Parcel.csv (the lot):        SqFtLot, SeattleSkyline, PugetSound, Olympics, MtRainier,
//     LakeWashington, Cascades, SmallLakeRiverCreek
//
// Left out on purpose: BldgGrade, Condition (Ryan's call), Territorial and OtherView (vague),
// LakeSammamish (not in Seattle). There is NO Lake Union column: the county puts Lake Union
// under SmallLakeRiverCreek, so we can say "lake or creek view" but not "Lake Union view".
//
// Only facts that are present are written (no zeros, no empty fields), to keep the file small.
// No names, no prices, no coordinates.

const num = (v) => Number(String(v ?? '').trim()) || 0

// Assessor view codes: 0 none, 1 fair, 2 average, 3 good, 4 excellent.
// We keep average or better (2 to 4); a "fair" view is not worth a chip.
const VIEW_COLUMNS = [
  ['sky', 'SeattleSkyline'],
  ['snd', 'PugetSound'],
  ['oly', 'Olympics'],
  ['rai', 'MtRainier'],
  ['lkw', 'LakeWashington'],
  ['cas', 'Cascades'],
  ['wtr', 'SmallLakeRiverCreek'],
]

export function highlightFacts(b, p = {}) {
  const out = {}
  const views = {}
  for (const [key, col] of VIEW_COLUMNS) {
    const level = num(p[col])
    if (level >= 2 && level <= 4) views[key] = level
  }
  if (Object.keys(views).length) out.v = views

  const set = (key, value) => { if (value > 0) out[key] = value }
  set('st', num(b.Stories))
  set('lot', num(p.SqFtLot))
  set('porch', num(b.SqFtOpenPorch) + num(b.SqFtEnclosedPorch))
  set('deck', num(b.SqFtDeck))
  // A handful of rows have typos like 9 fireplaces; more than 5 is capped.
  set('fp', Math.min(5, num(b.FpSingleStory) + num(b.FpMultiStory) + num(b.FpFreestanding) + num(b.FpAdditional)))
  set('bsmt', num(b.SqFtFinBasement))
  if (String(b.DaylightBasement ?? '').trim() === 'Y') out.dl = 1
  set('gar', num(b.SqFtGarageAttached))
  set('bgar', num(b.SqFtGarageBasement))
  set('reno', num(b.YrRenovated))
  if (num(b.BrickStone) >= 50) out.brick = 1 // BrickStone is the percent of the outside covered
  return out
}
