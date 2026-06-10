export const COLORS = ["#4f6df5", "#e8590c", "#0ca678", "#ae3ec9", "#f08c00", "#1098ad", "#d6336c", "#5c940d"];

export const STATUSES = [
  ["todo", "Otwarte"],
  ["in_progress", "W trakcie"],
  ["paused", "Spauzowane"],
  ["done", "Zakończone"],
];
export const STATUS_LABEL = Object.fromEntries(STATUSES);

export const PRIORITIES = [
  ["critical", "Krytyczny", "#e03131"],
  ["high", "Wysoki", "#f08c00"],
  ["normal", "Normalny", "#2f9e44"],
  ["low", "Niski", "#1c7ed6"],
];
export const PRIORITY_LABEL = Object.fromEntries(PRIORITIES.map(([v, l]) => [v, l]));
export const PRIORITY_COLOR = Object.fromEntries(PRIORITIES.map(([v, , c]) => [v, c]));
