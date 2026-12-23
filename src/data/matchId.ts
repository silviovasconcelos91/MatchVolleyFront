const randomPart = (): string => Math.random().toString(36).slice(2, 12);

// Unique across devices: two coaches may start a match at the same time.
export const newMatchId = (): string => `${Date.now()}-${randomPart()}${randomPart()}`;
