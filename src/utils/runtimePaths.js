function isExternalUrl(path) {
  return /^(https?:)?\/\//i.test(path) || path.startsWith("data:");
}

function stripLeadingSlash(path) {
  return path.replace(/^\/+/, "");
}

export function resolveAssetUrl(path = "") {
  if (!path || isExternalUrl(path)) {
    return path;
  }

  const normalizedPath = stripLeadingSlash(path.replace(/^\/public/i, ""));
  return `${import.meta.env.BASE_URL}${normalizedPath}`;
}

export function resolveDataUrl(path = "") {
  const normalizedPath = stripLeadingSlash(path);
  return `${import.meta.env.BASE_URL}data/${normalizedPath}`;
}
