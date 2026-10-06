// Business-day helpers. The shop runs on Lagos time, which is UTC+1 all year
// (no daylight saving), while the server clock is UTC.

export const BUSINESS_TZ = 'Africa/Lagos';

const OFFSET = '+01:00';
const OFFSET_MS = 60 * 60 * 1000;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export const isDateOnly = (value) => typeof value === 'string' && DATE_ONLY.test(value);

// YYYY-MM-DD of the business day that the given instant falls in
export const toBusinessDateStr = (date = new Date()) =>
    new Date(new Date(date).getTime() + OFFSET_MS).toISOString().split('T')[0];

// A date-only value means the whole business day; anything carrying a time is
// taken as the exact instant the caller asked for.
export const startOfBusinessDay = (value) => {
    if (value instanceof Date) return value;
    return isDateOnly(value) ? new Date(`${value}T00:00:00.000${OFFSET}`) : new Date(value);
};

export const endOfBusinessDay = (value) => {
    if (value instanceof Date) return value;
    return isDateOnly(value) ? new Date(`${value}T23:59:59.999${OFFSET}`) : new Date(value);
};

export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
