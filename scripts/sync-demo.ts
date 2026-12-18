// Publishes the sample-business facts for the voice demo AI (server reads https://www.visionaryaiautomations.com/demo-industries.json).
// Run: node scripts/sync-demo.ts   (tests fail if public/demo-industries.json is out of date)
import { writeFileSync } from "node:fs";
import { demoJson } from "../src/lib/demo/demoJson.ts";
writeFileSync(new URL("../public/demo-industries.json", import.meta.url), demoJson());
console.log("public/demo-industries.json updated");
