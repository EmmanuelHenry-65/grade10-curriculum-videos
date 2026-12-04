#!/usr/bin/env node
// Verifies every video in src/data/curriculum-videos.json against YouTube.
//
// Checks, per video:
//   1. oEmbed (https://www.youtube.com/oembed)  -> 200 means the video exists
//      and is publicly embeddable.
//   2. youtube.com/embed/<id>                    -> 200
//   3. youtube-nocookie.com/embed/<id>           -> 200 (the endpoint we ship)
//
// Usage:
//   node scripts/verify-embeds.mjs            # verify only, exit 1 on failure
//   node scripts/verify-embeds.mjs --update   # also rewrite verifiedAt (today)
//                                              # and embeddable flags in the JSON

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, "..", "src", "data", "curriculum-videos.json");

const UPDATE = process.argv.includes("--update");

const today = new Date().toISOString().slice(0, 10);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function check(url) {
  try {
    const res = await fetch(url, { redirect: "follow" });
    // Consume body so the connection can be reused/closed cleanly.
    await res.text().catch(() => {});
    return res.status;
  } catch (err) {
    return `ERR ${err?.code || err?.message || err}`;
  }
}

async function verifyVideo(video) {
  const id = video.videoId;
  const [oembed, embed, nocookie] = await Promise.all([
    check(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`),
    check(`https://www.youtube.com/embed/${id}`),
    check(`https://www.youtube-nocookie.com/embed/${id}`),
  ]);
  const ok = oembed === 200 && embed === 200 && nocookie === 200;
  return { id, title: video.title, channel: video.channel, oembed, embed, nocookie, ok };
}

async function main() {
  const raw = await readFile(DATA_PATH, "utf8");
  const data = JSON.parse(raw);

  const tasks = [];
  for (const topic of data.topics) {
    for (const video of topic.videos) {
      tasks.push({ topic, video });
    }
  }

  console.log(`Verifying ${tasks.length} videos across ${data.topics.length} topics...\n`);

  const results = [];
  // Small concurrency to be polite to YouTube.
  const CONCURRENCY = 4;
  let i = 0;
  async function worker() {
    while (i < tasks.length) {
      const idx = i++;
      const { topic, video } = tasks[idx];
      const r = await verifyVideo(video);
      results.push({ ...r, topicId: topic.id, subject: topic.subject });
      const mark = r.ok ? "OK  " : "FAIL";
      console.log(
        `${mark}  ${r.id}  oembed=${r.oembed} embed=${r.embed} nocookie=${r.nocookie}  ${r.title} (${r.channel})`
      );
      // Gentle pacing.
      await sleep(150);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed.`);

  if (failed.length) {
    console.log("\nFailed videos:");
    for (const f of failed) {
      console.log(`  - ${f.id} (${f.subject} / ${f.topicId}): oembed=${f.oembed} embed=${f.embed} nocookie=${f.nocookie}`);
    }
  }

  if (UPDATE) {
    for (const topic of data.topics) {
      for (const video of topic.videos) {
        const r = results.find((x) => x.id === video.videoId);
        video.embeddable = r ? r.ok : video.embeddable;
        video.verifiedAt = today;
      }
    }
    data.generated = today;
    await writeFile(DATA_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
    console.log(`\nUpdated ${DATA_PATH} (verifiedAt=${today}).`);
  }

  process.exit(failed.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
