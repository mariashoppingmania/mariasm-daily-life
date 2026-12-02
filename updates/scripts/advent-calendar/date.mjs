export function seasonDate(now = new Date(), year = 2026) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Rome', year:'numeric', month:'numeric', day:'numeric'
  }).formatToParts(now);
  const part = name => Number(parts.find(p => p.type === name).value);
  const y = part('year'), m = part('month'), d = part('day');
  const limit = y > year ? 24 : y < year || m < 12 ? 0 : Math.min(d, 24);
  return {now, y, m, d, limit};
}
