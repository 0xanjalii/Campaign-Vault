# Campaign Vault — 3-Minute Demo Video Script & Guide

This is a step-by-step presentation script and outline for your 3-minute hackathon demo video. It showcases the problem, how the prompt is structured, a live recall demo, and on-chain proof.

---

## Video Outline & Spoken Script

### 🎬 Part 1: Intro & The Problem (0:00 - 0:45)
**Visual**: Show your IDE with `dnd-dm-assistant.md` open, or show the project banner.
**What to Say**:
> "Hi everyone, I'm presenting **Campaign Vault**, a decentralized D&D Dungeon Master Assistant powered by Walrus Memory. 
> 
> When running long RPG campaigns, Dungeon Masters struggle to track hundreds of NPC choices, quest lifecycles, and item locations. Standard AI agents forget these details once the chat history exceeds the context window. Traditional databases solve this, but they are centralized and represent single points of failure. 
> 
> Campaign Vault solves this by giving the DM assistant a permanent, search-indexed, and private memory layer running entirely on Sui Mainnet."

---

### ⚙️ Part 2: The Core Prompt & Architecture (0:45 - 1:30)
**Visual**: Scroll through the `dnd-dm-assistant.md` prompt guidelines and show `src/seed.ts` namespace.
**What to Say**:
> "Here is our setup. We configure the agent with a custom system prompt that targets the `dnd-campaign-vault` namespace. 
> 
> The prompt establishes strict guidelines for structured memory logging: every time a major plot point or interaction happens, the agent extracts a clean, search-ready log containing session numbers, entity names, severity status, and descriptions, writing it directly to Walrus Memory. 
> 
> We are using the official `@mysten-incubation/memwal` SDK configured with our dedicated account address on Sui Mainnet."

---

### 🔍 Part 3: Live Query Demo (1:30 - 2:30)
**Visual**: Open a terminal in `e:\project\agent` and run the queries:
1. `node scratch/query.js "spared goblin Grog"`
2. `node scratch/query.js "Elora shadow curse alchemist"`
Show the console output displaying the semantic distance matching scores and correct retrieved narrative summaries.
**What to Say**:
> "Let's see this in action. I will run a semantic query looking for information on a goblin NPC we encountered named Grog. 
> 
> *[Run query 1]*
> 
> As you can see, Walrus Memory returns three matching logs. In Session 1, we spared Grog. Because the agent recalls this, when we run into him in Session 5, the agent knows Grog is friendly and orders his warband to stand down, modifying the story dynamically.
> 
> Let's try searching for how we cured Elora's curse.
> 
> *[Run query 2]*
> 
> The agent pulls our interaction with Alistair the alchemist, confirming the quest was completed. This proves the assistant never forgets campaign details across chat sessions."

---

### 🛡️ Part 4: Mainnet Verification & Outro (2:30 - 3:00)
**Visual**: Show your Account Dashboard on `memory.walrus.xyz` displaying the 10+ blobs, or display the successful seed log outputs.
**What to Say**:
> "To verify our deployment, we ran our seeding script on Sui Mainnet. Our dedicated agent account has successfully written 10 sequential story blobs on-chain. 
> 
> *[Highlight the Account ID: 0x10cbf48cf230d975e2a105fcc4a0a628f07def2089bd228780cc451b777c9b3d]*
> 
> With Campaign Vault, we've brought persistent, decentralized memory to LLM agents, ensuring gaming lore is preserved permanently and securely on the Walrus Protocol. Thank you!"
