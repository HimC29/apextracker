// Seasons offered by the year selector dropdowns, newest first.
// The first world championship was 1950, so 1949 is the exclusive lower bound.
export const CURRENT_YEAR = new Date().getFullYear();

export const YEAR_OPTIONS = Array.from(
    { length: CURRENT_YEAR - 1949 },
    (_, i) => {
        const year = String(CURRENT_YEAR - i);
        return { value: year, label: year };
    },
);
