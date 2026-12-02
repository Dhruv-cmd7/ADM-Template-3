const DAY = 86400000;

export const localDay = (time) => new Date(time).toISOString().slice(0, 10);
const midnight = (day) => +new Date(`${day}T00:00:00Z`);

export function buildRevenueTimeline(
  purchases,
  { range = 'all', grouping = 'auto', pass = 'all', from = '', to = '', now = Date.now() } = {}
) {
  const valid = purchases.filter(
    (p) => Number.isFinite(+new Date(p.purchasedAt)) && Number(p.amount) > 0 && +new Date(p.purchasedAt) <= now
  );
  const today = localDay(now);
  const end = range === 'custom' && to ? Math.min(midnight(to) + DAY, now + 1) : now + 1;
  const earliest = valid.reduce((min, p) => Math.min(min, +new Date(p.purchasedAt)), now);
  const start =
    range === 'today'
      ? midnight(today)
      : range === 'year'
      ? midnight(`${today.slice(0, 4)}-01-01`)
      : range === 'custom'
      ? from
        ? midnight(from)
        : midnight(localDay(earliest))
      : range === 'all'
      ? midnight(localDay(earliest))
      : midnight(today) - (Number(range) - 1) * DAY;

  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
    return { error: 'Choose a valid start and end date.', buckets: [], payments: [] };
  }

  const days = (end - start) / DAY;
  const automatic = days <= 1 ? 'hour' : days <= 100 ? 'day' : days <= 730 ? 'week' : 'month';
  const interval = grouping === 'auto' ? automatic : grouping;

  const floor = (time) => {
    const shifted = new Date(time);
    if (interval === 'month') return Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), 1);
    if (interval === 'hour') return Math.floor(time / 3600000) * 3600000;
    const day = midnight(localDay(time));
    return interval === 'week' ? day - ((shifted.getUTCDay() + 6) % 7) * DAY : day;
  };

  const next = (time) => {
    if (interval !== 'month') return time + (interval === 'hour' ? 3600000 : interval === 'week' ? 7 * DAY : DAY);
    const date = new Date(time);
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
  };

  const buckets = [];
  for (let time = floor(start); time < end; time = next(time)) {
    if (buckets.length >= 1500) {
      return { error: 'This range has too many points.', buckets: [], payments: [] };
    }
    buckets.push({
      key: time,
      start: Math.max(time, start),
      end: Math.min(next(time), end),
      cents: 0,
      transactions: 0,
      buyers: new Set(),
      payments: [],
    });
  }

  const byKey = new Map(buckets.map((b) => [b.key, b]));
  const payments = valid.filter(
    (p) => +new Date(p.purchasedAt) >= start && +new Date(p.purchasedAt) < end && (pass === 'all' || p.pass === pass)
  );
  payments.forEach((p) => {
    const bucket = byKey.get(floor(+new Date(p.purchasedAt)));
    if (bucket) {
      bucket.cents += Math.round(Number(p.amount) * 100);
      bucket.transactions++;
      if (p.userId) bucket.buyers.add(p.userId);
      bucket.payments.push(p);
    }
  });

  return {
    interval,
    start,
    end,
    payments,
    buckets: buckets.map((b) => ({
      ...b,
      revenue: b.cents / 100,
      average: b.transactions ? b.cents / 100 / b.transactions : 0,
      buyers: b.buyers.size,
    })),
  };
}
