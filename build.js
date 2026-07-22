import { cp, glob, mkdir, rm, writeFile } from "node:fs/promises";

import nunjucks from "@11ty/nunjucks";
import dataConventions from "./src/conventions.js";
import dataMeets from "./src/meets.js";

// Stuff to remember
const sourceDir = "./src";
const outputDir = "./_site";

try {
  // Delete output directory so we start afresh each time
  await rm(outputDir, { recursive: true, force: true });

  // Make output directory if it doesn't exist
  await mkdir(outputDir, { recursive: true });

  // Copy images without changing anything
  await cp(`${sourceDir}/images/`, `${outputDir}/images/`, {
    recursive: true,
  });

  // Copy stylesheet
  await cp(`${sourceDir}/styles.css`, `${outputDir}/styles.css`);

  // Configure Nunjucks
  const nunjEnv = nunjucks.configure(sourceDir);

  // Add custom function to determine what kind of link it is
  nunjEnv.addGlobal("linkLabel", (url) => {
    const host = new URL(url).host;

    if (host === "discord.com" || host === "discord.gg") {
      return "Discord";
    } else if (host === "bsky.app") {
      return "Bluesky";
    }

    return "Website";
  });

  // Compile template
  const rendered = nunjucks.render("index.njk", {
    conventions: dataConventions,
    meets: dataMeets,
  });

  // Write it out
  await writeFile(`${outputDir}/index.html`, rendered);
} catch (err) {
  throw new Error(err);
}
