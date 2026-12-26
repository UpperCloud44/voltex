import { randomInt } from 'node:crypto';

// Human-readable request number, e.g. VX-20261224-7K3Q.
export function generateReference(date = new Date()) {
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = randomInt(0, 36 ** 4).toString(36).toUpperCase().padStart(4, '0');
  return `VX-${ymd}-${suffix}`;
}
