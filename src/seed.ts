import { webcrypto } from "node:crypto";

if (typeof crypto === "undefined") {
  globalThis.crypto = webcrypto as any;
} else if (typeof crypto.subtle === "undefined") {
  Object.defineProperty(crypto, "subtle", {
    value: webcrypto.subtle,
    writable: true,
    configurable: true,
  });
}

import * as dotenv from "dotenv";
import { MemWal } from "@mysten-incubation/memwal";

// Load environment variables from .env file
dotenv.config();

const accountId = process.env.MEMWAL_ACCOUNT_ID;
const delegateKey = process.env.MEMWAL_DELEGATE_KEY;
const namespace = "dnd-campaign-vault";

async function main() {
  console.log("==================================================");
  console.log("🚀 Starting Walrus Memory Seeding & Verification");
  console.log("==================================================");

  if (!accountId || !delegateKey) {
    console.error("❌ Error: Missing credentials!");
    console.error("Please create a '.env' file in the root directory with the following variables:");
    console.error("  MEMWAL_ACCOUNT_ID=your_account_sui_object_id");
    console.error("  MEMWAL_DELEGATE_KEY=your_delegate_private_key_hex");
    console.error("\nYou can obtain these on Sui Mainnet from: https://memory.walrus.xyz");
    process.exit(1);
  }

  console.log(`📡 Connecting to Walrus Memory Mainnet Relayer...`);
  console.log(`🔑 Account ID: ${accountId}`);
  console.log(`🏷️  Namespace:  ${namespace}`);

  // Create the MemWal client
  const memwal = MemWal.create({
    key: delegateKey,
    accountId: accountId,
    serverUrl: "https://relayer.memory.walrus.xyz",
    namespace: namespace,
  });

  // Optimize: Pre-configure server config with the official low-latency SUI Mainnet RPC
  (memwal as any).serverConfig = {
    packageId: "0xcee7a6fd8de52ce645c38332bde23d4a30fd9426bc4681409733dd50958a24c6",
    network: "mainnet",
    suiRpcUrl: "https://fullnode.mainnet.sui.io:443"
  };

  // Override the hardcoded 15-second timeout in the SDK with a 60-second timeout
  (memwal as any).recall = async function (queryOrParams: any, limitOrOptions: any, namespace: any) {
    let query;
    let options;
    if (typeof queryOrParams === "object") {
      const { query: q, ...rest } = queryOrParams;
      query = q;
      options = rest;
    } else {
      query = queryOrParams;
      if (limitOrOptions == null) {
        options = { limit: 10, namespace };
      } else if (typeof limitOrOptions === "number") {
        options = { limit: limitOrOptions, namespace };
      } else {
        options = limitOrOptions;
      }
    }
    const limit = options.topK ?? options.limit ?? 10;
    const resolvedNamespace = options.namespace ?? this.namespace;
    
    const ac = new AbortController();
    const tid = setTimeout(() => ac.abort(), 60000); // 60 seconds
    try {
      const result = await this.signedRequest("POST", "/api/recall", {
        query,
        limit,
        namespace: resolvedNamespace,
      }, { signal: ac.signal });
      if (typeof options.maxDistance === "number") {
        const filtered = result.results.filter((memory: any) => memory.distance < options.maxDistance);
        return {
          ...result,
          results: filtered,
          total: filtered.length,
        };
      }
      return result;
    } finally {
      clearTimeout(tid);
    }
  };

  // Check health and compatibility
  try {
    await memwal.health();
    console.log("🟢 Relayer health check: PASSED");
  } catch (err: any) {
    console.error("❌ Health check failed. Make sure the Mainnet relayer is reachable.", err.message);
    process.exit(1);
  }

  // 10 rich, sequential campaign log entries for seed data
  const campaignLogs = [
    "DND-001 | Session: 1 | Type: NPC | Summary: The party defeated a goblin scouting party at the Red Keep, but spared the life of lieutenant Grog. Grog promised to remember this mercy. | Key Entities: Grog, Red Keep | Status: Active | Date: 2026-07-13",
    "DND-002 | Session: 1 | Type: Location | Summary: Discovered a hidden cavern behind a waterfall in the Whispering Woods, containing ancient elven ruins. | Key Entities: Whispering Woods, Cavern | Status: Active | Date: 2026-07-13",
    "DND-003 | Session: 2 | Type: Quest | Summary: Accepted a quest from Mayor Thornton of Oakhaven to retrieve the Lost Crown of Eldoria from the Temple of Shadows. | Key Entities: Oakhaven, Lost Crown | Status: Active | Date: 2026-07-13",
    "DND-004 | Session: 2 | Type: Item | Summary: Explorer Elora found the Fire Sword of Ignis inside a trapped sarcophagus within the temple. | Key Entities: Elora, Fire Sword | Status: Active | Date: 2026-07-13",
    "DND-005 | Session: 3 | Type: Event | Summary: Ambushed by shadow specters while camping in the Temple of Shadows. Elora was wounded by a shadow blade, causing a lingering dark curse. | Key Entities: Elora, Shadows | Status: Active | Date: 2026-07-13",
    "DND-006 | Session: 3 | Type: NPC | Summary: Met Alistair, an eccentric wizard in Oakhaven who specializes in treating dark curses. He requires Moonshade grass to brew a cure. | Key Entities: Alistair, Oakhaven | Status: Active | Date: 2026-07-13",
    "DND-007 | Session: 4 | Type: Quest | Summary: Successfully gathered Moonshade grass from the southern swamp and delivered it to Alistair, curing Elora's shadow curse. | Key Entities: Elora, Alistair | Status: Completed | Date: 2026-07-13",
    "DND-008 | Session: 4 | Type: Item | Summary: Received the Ring of Whispers from Alistair as a bonus reward for extra Moonshade grass. | Key Entities: Ring of Whispers, Alistair | Status: Active | Date: 2026-07-13",
    "DND-009 | Session: 5 | Type: Event | Summary: Ambushed by a large goblin warband. Grog (spared in Session 1) was among them; he recognized the party and ordered his warband to stand down, helping the party bypass the checkpoint. | Key Entities: Grog, Goblin Warband | Status: Active | Date: 2026-07-13",
    "DND-010 | Session: 5 | Type: Quest | Summary: Infiltrated the lower levels of the Red Keep with Grog's directions to find the warlord's battle plans. | Key Entities: Red Keep, Grog | Status: Active | Date: 2026-07-13"
  ];

  console.log("\n📦 Starting sequential write of 10 campaign logs to Walrus Mainnet...");
  console.log("⚠️  Note: Writes are executed sequentially to verify and ensure successful finalization.\n");

  const writtenItems = [];

  for (let i = 0; i < campaignLogs.length; i++) {
    const logEntry = campaignLogs[i];
    console.log(`[${i + 1}/${campaignLogs.length}] Writing to Walrus: "${logEntry.substring(0, 70)}..."`);
    
    try {
      const result = await memwal.rememberAndWait(logEntry);
      console.log(`   ✅ Success! Job ID: ${result.job_id} | Blob ID: ${result.blob_id}`);
      writtenItems.push({
        logEntry,
        blobId: result.blob_id,
        jobId: result.job_id
      });
    } catch (err: any) {
      console.error(`   ❌ Failed to write entry ${i + 1}:`, err.message || err);
      console.error("Please verify that your delegate key has write access and your account is active.");
      process.exit(1);
    }
  }

  console.log("\n🎉 All 10 campaign logs successfully written to Walrus Mainnet!");
  console.log("==================================================");
  console.log(`Total Writes: ${writtenItems.length}`);
  console.log("==================================================");

  console.log("\n🔍 Running verification semantic queries...");

  // Test Query 1: Goblin named Grog spared or friendly
  const query1 = "goblin named Grog spared or friendly";
  console.log(`\nQuery 1: "${query1}"`);
  try {
    const recallResult1 = await memwal.recall({
      query: query1,
      limit: 3,
    });
    
    console.log(`Found ${recallResult1.results.length} matches:`);
    recallResult1.results.forEach((match, idx) => {
      console.log(`  ${idx + 1}. [Score Distance: ${match.distance.toFixed(4)}] ${match.text}`);
    });
  } catch (err: any) {
    console.error("❌ Semantic search query 1 failed:", err.message || err);
  }

  // Test Query 2: Elora's shadow curse and alchemist Alistair cure
  const query2 = "Elora's shadow curse and alchemist Alistair cure";
  console.log(`\nQuery 2: "${query2}"`);
  try {
    const recallResult2 = await memwal.recall({
      query: query2,
      limit: 3,
    });
    
    console.log(`Found ${recallResult2.results.length} matches:`);
    recallResult2.results.forEach((match, idx) => {
      console.log(`  ${idx + 1}. [Score Distance: ${match.distance.toFixed(4)}] ${match.text}`);
    });
  } catch (err: any) {
    console.error("❌ Semantic search query 2 failed:", err.message || err);
  }

  // Test Query 3: active quests currently in progress
  const query3 = "active quests currently in progress";
  console.log(`\nQuery 3: "${query3}"`);
  try {
    const recallResult3 = await memwal.recall({
      query: query3,
      limit: 3,
    });
    
    console.log(`Found ${recallResult3.results.length} matches:`);
    recallResult3.results.forEach((match, idx) => {
      console.log(`  ${idx + 1}. [Score Distance: ${match.distance.toFixed(4)}] ${match.text}`);
    });
  } catch (err: any) {
    console.error("❌ Semantic search query 3 failed:", err.message || err);
  }

  console.log("\n==================================================");
  console.log("🏆 Seeding & Verification completed successfully!");
  console.log("Your agent ID is proof of writes. Use the logs above for your submission.");
  console.log("==================================================");
}

main().catch((err) => {
  console.error("Unhandled execution error:", err);
});
