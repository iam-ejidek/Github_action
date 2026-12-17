import { mkdir, copyFile } from "node:fs/promises";

const outputDirectory = new URL("../dist/", import.meta.url);
const sourceDirectory = new URL("../src/", import.meta.url);

await mkdir(outputDirectory, { recursive: true });

for (const file of ["index.html", "styles.css", "tasks.js", "app.js"]) {
  await copyFile(new URL(file, sourceDirectory), new URL(file, outputDirectory));
}

console.log("Built static site in dist/");
