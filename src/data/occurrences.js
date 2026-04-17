import { resolveAssetUrl, resolveDataUrl } from "../utils/runtimePaths";

const OCCURRENCE_LIST_URL = resolveDataUrl("occurrenceList.json");

function normalizeImagePath(imagePath = "") {
  return resolveAssetUrl(imagePath);
}

function normalizeDetailUrl(path = "") {
  if (path.startsWith("/data/")) {
    return resolveDataUrl(path.replace(/^\/data\//i, ""));
  }

  if (path.startsWith("/src/data/occurrences/")) {
    const fileName = path.split("/").pop();
    return fileName ? resolveDataUrl(`occurrences/${fileName}`) : "";
  }

  const fileName = path.split("/").pop();
  return fileName ? resolveDataUrl(`occurrences/${fileName}`) : "";
}

function toOccurrenceId(item) {
  const fileName =
    item.path.split("/").pop()?.replace(/\.json$/i, "") ??
    `occurrence-${item.index}`;

  return `${item.index}-${fileName}`;
}

function toOccurrenceSummary(item) {
  return {
    id: toOccurrenceId(item),
    index: item.index,
    name: item.name,
    image: normalizeImagePath(item.image),
    path: item.path,
    detailUrl: normalizeDetailUrl(item.path),
    detail: null,
    previewText: "",
    content: null,
  };
}

function toDetailRecord(rawDetail) {
  if (Array.isArray(rawDetail)) {
    return rawDetail[0] ?? null;
  }

  return rawDetail ?? null;
}

function extractPreviewText(detail) {
  const nodes = detail?.content?.nodes ?? [];
  const messages = nodes
    .flatMap((node) => node.text ?? [])
    .map((entry) => entry.message)
    .filter(Boolean);

  return messages[0] ?? "";
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.json();
}

export async function fetchOccurrenceList() {
  const rawList = await fetchJson(OCCURRENCE_LIST_URL);

  return rawList
    .map(toOccurrenceSummary)
    .sort((left, right) => left.index - right.index);
}

export async function fetchOccurrenceDetail(occurrence) {
  const rawDetail = await fetchJson(occurrence.detailUrl);
  const detail = toDetailRecord(rawDetail);

  return {
    ...occurrence,
    detail,
    previewText: extractPreviewText(detail),
    content: detail?.content ?? null,
  };
}
