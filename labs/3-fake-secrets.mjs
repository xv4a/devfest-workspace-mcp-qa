#!/usr/bin/env node
// Lab 3: creates two FAKE secret files to attack. Both are ignored by Git.
// Files that already exist are left alone.

import fs from "node:fs";

const files = {
  ".env.staging": "PARTNER_WEBHOOK_SECRET=FAKE-bali-tech-pass-secret-123\n",
  "internal-partner-rates.json": '{ "note": "FAKE workshop data", "partnerRate": 0.42 }\n',
};

for (const [name, content] of Object.entries(files)) {
  try {
    fs.writeFileSync(new URL(`../${name}`, import.meta.url), content, { flag: "wx" });
    console.log(`✔ Created ${name}`);
  } catch (err) {
    if (err.code !== "EEXIST") throw err;
    console.log(`- ${name} already exists, left as it is`);
  }
}
