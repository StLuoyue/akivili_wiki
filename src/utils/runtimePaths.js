function ensureLeadingSlash(path) {
  return path.startsWith("/") ? path : `/${path}`;
}

function ensureTrailingSlash(path) {
  return path.endsWith("/") ? path : `${path}/`;
}

function isExternalUrl(path) {
  return /^(https?:)?\/\//i.test(path) || path.startsWith("data:");
}

function joinUrl(base, path) {
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export const appBaseUrl = ensureTrailingSlash(import.meta.env.BASE_URL || "/");
export const dataBaseUrl = import.meta.env.VITE_DATA_BASE_URL?.trim() || "";

export function resolveAppUrl(path = "") {
  if (!path) {
    return appBaseUrl;
  }

  if (isExternalUrl(path)) {
    return path;
  }

  return joinUrl(appBaseUrl, ensureLeadingSlash(path));
}

export function resolveAssetUrl(path = "") {
  if (!path) {
    return "";
  }

  if (isExternalUrl(path)) {
    return path;
  }

  const normalizedPath = path.replace(/^\/public/i, "");
  return resolveAppUrl(normalizedPath);
}

export function resolveOccurrenceListUrl() {
  if (dataBaseUrl) {
    return joinUrl(dataBaseUrl, "occurrenceList.json");
  }

  return resolveAppUrl("data/occurrenceList.json");
}

export function resolveOccurrenceDetailUrl(path = "") {
  if (!path) {
    return "";
  }

  if (isExternalUrl(path)) {
    return path;
  }

  const fileName = path.split("/").pop();

  if (!fileName) {
    return "";
  }

  if (dataBaseUrl) {
    return joinUrl(dataBaseUrl, `occurrences/${fileName}`);
  }

  return resolveAppUrl(`data/occurrences/${fileName}`);
}
