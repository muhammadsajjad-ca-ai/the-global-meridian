// Keyword-based sensitivity flags. Deliberately cautious: when in doubt, flag it.
// Flagged stories need a second human reviewer and 2+ independent sources (see scripts/lib/guards.ts).

const RULES: Record<string, RegExp> = {
  political:
    /\b(election|elect(ed|ion)s?|vote|voting|ballot|referendum|president|prime minister|premier|chancellor|minister|ministry|parliament|congress|senate|senator|lawmakers?|government|opposition|party|campaign|coalition|sanctions?|diplomat\w*|treaty|summit|war|military|troops|ceasefire|protest\w*|coup|regime|policy|legislation|bill|white house|kremlin|downing street|eu commission|nato|un security council|general assembly|secretary[- ]general|secretary|appoint\w*|deport\w*|refugees?|migrants?|asylum|border|human rights|rights chief|occupation|annex\w*|independence|separatis\w*|terror\w*|insurgen\w*|rebels?|militia)\b/i,
  breaking:
    /\b(breaking|just in|developing|live updates?|urgent|attack|explosion|blast|shooting|earthquake|tsunami|hurricane|cyclone|wildfire|crash|killed|dead|deaths?|casualties|hostages?|emergency|evacuat\w+)\b/i,
  legal: /\b(court|judge|ruling|lawsuit|sued|suing|charged|indicted|arrest(ed)?|trial|convicted|sentenced|alleg\w+|investigation|prosecutor|verdict|appeal)\b/i,
  health: /\b(vaccin\w*|virus|disease|outbreak|epidemic|pandemic|cancer|drug|medicine|treatment|hospital|patients?|mpox|cholera|measles|malaria|mental health)\b/i,
  minors: /\b(child(ren)?|kids?|teen(ager)?s?|minors?|schoolchildren|students?|boy|girl|infants?|babies)\b/i,
};

export function classifySensitivity(text: string, category: string): string[] {
  const flags = Object.entries(RULES)
    .filter(([, re]) => re.test(text))
    .map(([k]) => k);
  if (category === 'politics' && !flags.includes('political')) flags.push('political');
  return flags.length ? flags : ['none'];
}
