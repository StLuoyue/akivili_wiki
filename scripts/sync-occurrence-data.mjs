import { mkdir, readdir, rm, copyFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const sourceRoot = path.join(projectRoot, "src", "data");
const sourceOccurrenceList = path.join(sourceRoot, "occurrenceList.json");
const sourceOccurrencesDir = path.join(sourceRoot, "occurrences");

const publicDataRoot = path.join(projectRoot, "public", "data");
const publicOccurrenceList = path.join(publicDataRoot, "occurrenceList.json");
const publicOccurrencesDir = path.join(publicDataRoot, "occurrences");

async function syncOccurrenceData() {
  await mkdir(publicDataRoot, { recursive: true });
  await rm(publicOccurrencesDir, { recursive: true, force: true });
  await mkdir(publicOccurrencesDir, { recursive: true });

  await copyFile(sourceOccurrenceList, publicOccurrenceList);

  const entries = await readdir(sourceOccurrencesDir, { withFileTypes: true });

  await Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".json"))
      .map((entry) =>
        copyFile(
          path.join(sourceOccurrencesDir, entry.name),
          path.join(publicOccurrencesDir, entry.name),
        ),
      ),
  );

  console.log(
    `Synced occurrence data to ${path.relative(projectRoot, publicDataRoot)}`,
  );
}

syncOccurrenceData().catch((error) => {
  console.error("Failed to sync occurrence data.", error);
  process.exitCode = 1;
});
