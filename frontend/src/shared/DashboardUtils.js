export function formatIST(value) {
  if (!value) return "Unavailable"
  return new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })
}

export function formatDuration(milliseconds) {
  if (!milliseconds || milliseconds < 0) return "Unavailable"
  const minutes = Math.round(milliseconds / 60000)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ${minutes % 60} min`
  return `${Math.floor(hours / 24)} d ${hours % 24} hr`
}

export function titleCase(value = "") { return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) }
