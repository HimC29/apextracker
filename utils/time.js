// Date/time formatters pinned to en-GB so output stays consistent across device locales.
export const formatLocalDate = (d) =>
    d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export const formatLocalTime = (d) =>
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const formatLocalDay = (d) =>
    d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

export const localDateString = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;