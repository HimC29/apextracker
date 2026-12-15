// Date/time formatters pinned to en-GB so output stays consistent across device locales.
export const formatLocalDate = (d) =>
    d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export const formatLocalTime = (d) =>
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const formatLocalDay = (d) =>
    d.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
    });

export const formatLocalDayLong = (d) =>
    d.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

export const getTimezoneLabel = () => {
    const part = new Date()
        .toLocaleTimeString("en-GB", { timeZoneName: "short" })
        .split(" ")
        .pop();
    return /^(GMT|UTC)/.test(part) ? part : "";
};

export const localDateString = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
