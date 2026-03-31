import occurrenceList from "./occurrenceList.json";

const occurrenceModules = import.meta.glob("./occurrences/*.json", {
  eager: true,
  import: "default",
});

function normalizeImagePath(imagePath) {
  return imagePath.replace(/^\/public/, "");
}

function toOccurrenceModulePath(path) {
  return `.${path.replace("/src/data", "")}`;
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

function toOccurrenceId(item, detail) {
  const normalizedPath = item.path
    .split("/")
    .pop()
    ?.replace(/\.json$/i, "") ?? `occurrence-${item.index}`;

  return `${item.index}-${detail?.key ?? normalizedPath}`;
}

export const occurrences = occurrenceList
  .map((item) => {
    const modulePath = toOccurrenceModulePath(item.path);
    const detail = toDetailRecord(occurrenceModules[modulePath]);

    return {
      id: toOccurrenceId(item, detail),
      index: item.index,
      name: item.name,
      image: normalizeImagePath(item.image),
      path: item.path,
      detail,
      previewText: extractPreviewText(detail),
      content: detail?.content ?? null,
    };
  })
  .sort((left, right) => left.index - right.index);
