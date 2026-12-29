# PortMasters 2 Lite Edition

PortMasters 2 Lite Edition is a maritime trade and fleet management game set across five Silk Road ports: Quanzhou, Guangzhou, Ningbo, Yangzhou, and Hangzhou. Over eight rounds, you chart Sea Lanes, gather Fortunes, stock Raw and Crafted goods, hire workshop Artisans, fill Port Orders, pay Dock Upkeep, and upgrade your Flagship while building Renown.

The project is organized into a modular Python WebSocket and HTTP backend (`server.py` and `backend/`) backed by SQLite, paired with a modular browser frontend (`frontend/`) with embedded fonts, full live English and Chinese bilingual support, and 65 original hand coded flat illustrations.

## Running the Game

You need Python 3.10 or newer and `websockets==16.0.0` (listed in `requirements.txt`). No other third party packages or build steps are required.

```bash
pip install websockets==16.0.0
python3 server.py
```

Open `http://localhost:8765` in your browser. The server serves the `frontend/` application over HTTP on `/`, `/index.html`, and `/main.html`, handles live WebSocket traffic on `/ws`, and creates `portmasters.db` automatically on first launch.

Optional environment variables let you change where the server binds or stores its database:

```bash
HOST=127.0.0.1 PORT=9000 PM_DB_PATH=my_harbor.db python3 server.py
```

## Accounts and Match Record

Every player signs up and signs in with a username (3 to 20 characters) and password (at least 6 characters). Passwords are stored as salted scrypt hashes in SQLite, and session tokens keep you signed in across reloads. While you are signed in, the game quietly syncs with the server every 5 seconds and reconnects by itself if the connection drops, without reloading the page or interrupting what you are doing.

Your account stores Captain Rank, total XP, best Renown, unlocked Trophies, and a complete Match record covering both solo voyages and co-op matches. From the Record tab, you can filter records by Solo or Co-op, delete any individual match record, or delete all match records at once.

## Bilingual English and Chinese Support

Switch seamlessly between English and Chinese at any time from the sign in screen or the game menu. Every term, port, good, Captain, Flagship, Sea Lane, Fortune, Ship Module, Relic, Maritime Bane, Maritime Encounter, Game Manual section, A to Z terminology dictionary entry, modal, validation notice, backend error code, and live Captain's Log entry translates back and forth on the spot using native English punctuation in English mode and full width Chinese punctuation in Chinese mode. Co-op matches sync canonical internal state so captains can play together in different languages without conflict.

## Game Modes

### Solo Voyages and First Mate Guide

Choose any unlocked Captain and Flagship, then sail through eight rounds at your own pace. Brand new accounts start with **First Mate Guide** enabled automatically, giving step by step First Mate highlights through all eight steps of one guided round (toggleable anytime beside the Set sail button or in the game menu). Solo progress saves locally in your browser with Save voyage in the game menu or `Ctrl+S` and resumes from the Solo tab.

### Co-op

Co-op runs over the same WebSocket connection in two formats using the Captain and Flagship you selected on the Solo tab:

- **2P Duels:** Invite any available captain listed under Captains in port. When they accept, both players enter a duel lobby and ready up to launch.
- **Public rooms (2 to 5 players):** Host a room with a custom name and player cap up to 5. Anyone in the lobby can see open rooms, join, or leave freely. Hosts can invite idle players into open berths, remove players from the room, and start the match once at least two captains are seated.

Declining a direct duel invite or a room invite places a 20 second cooldown on the sender for that specific player. Invites expire automatically after 45 seconds.

During an active co-op match, all captains sail through eight rounds and seven synchronized phases together. Every captain's live **Gold**, **Renown**, **Flagship Level**, and **Ready** status broadcast in real time in the Flagship ledger, bottom Action Dock, and live Fleet Standings dialog. Highest Renown wins, with Gold breaking ties. A captain who goes bankrupt can stay to watch a live status board of every fleet, or leave the match with their record saved. If a player disconnects unexpectedly, their seat is held for 60 seconds so they can rejoin right where they left off.

#### Captain's Aid

When a captain is short of Gold for a payment, an ask button appears in the bottom bar. It posts an interactive message to every captain in the match, and any one of them can choose from a dropdown:

- **Pay (default):** A gift that never needs to be repaid.
- **Lend:** A loan with no interest. The borrower can repay it at any time from Fleet Standings.

Any loan still open when the match ends is collected automatically after Income tax. A captain who cannot cover it goes bankrupt. A loan is cancelled if either captain goes bankrupt or leaves before then. Aid does not count toward round profit, Income tax, or Renown, and a captain cannot give away Gold needed for their own costs.

#### Fleet Chat and Quick Messages

Four quick messages share live details with the other captains: Raw goods in hold, Crafted goods in hold, Artisans (including whether each is Skilled), and one card from your Cargo Market or Port Orders. Each captain reads them in their own language.

## How a Round Works

Each run spans eight rounds, and every round follows four stages:

1. **Route (Sea Lane and Fortune):** Pick a Sea Lane to set Shipping rates, order bonuses, Imperial Tariffs, and Maritime Encounter frequency for one round, then draft a free Fortune with no downside (optional 5 Gold rerolls are available, and the first Fortune reroll each round is free with Ivory Dice).
2. **Cargo (Cargo Market and Artisan Workshop):** Visit the Cargo Market to buy up to five lots, **Keep** one unbought offer for the next round, **Reroll** the market for 6 Gold (free once per round with Ivory Dice), or buy **Broker's Whispers** (5 Gold, or 2 Gold with Harbor Oracle or Broker's Network) that reveal upcoming Port Orders. Afterward, you can optionally hire Weavers, Master Weavers, or Sachet Makers to turn Raw goods into Crafted goods delivered at Dock Settlement for the next round. Materials leave your hold as soon as you assign a task, and hired Artisans collect wages at Dock even if left idle.
3. **Orders (Maritime Encounter and Port Orders):** Depending on your Sea Lane, a Maritime Encounter may interrupt the crossing with colored Cost, Gain, Risk, and Safe tags followed by an Outcome summary. Once in port, fill ready Port Orders for Net Gold and Renown. Surge orders pay 25% more Gold, and Elite Orders appear on Rounds 3, 5, 7, and 8 requiring 2 to 3 units of one Raw good and 1 Crafted good for 25 bonus Renown and a Relic (or 35 bonus Renown if all Relics are owned). Standard crafted orders carry 5% VAT on estimated profit, while raw orders and Elite Orders do not.
4. **Dock (Dock Settlement and Shipyard):** Artisan deliveries enter your hold and Artisan wages are settled automatically. Confirm Ship upkeep to enter the Shipyard, where you can upgrade your Flagship up to Flagship Level 3 (each level cuts Shipping by 5 Gold down to a 4 Gold floor and opens one module slot), draft or swap permanent Ship Modules for free (0 Gold), or cleanse Maritime Banes for 20 Gold each. Leaving the Shipyard settles 10% Income tax on net positive round profit and begins the next round. Clearing Round 4 awards a free Milestone Relic (or 35 bonus Renown if all Relics are owned).

Running short of Gold for Upkeep (Artisan wages plus Ship upkeep) ends your fleet in bankruptcy, while keeping earned XP and Captain Rank progress. Income tax never causes bankruptcy.

## Goods and Workshop Recipes

- **Raw goods:** Hemp Cloth, Silk, and Tea Leaves.
- **Hemp Garb (Weaver or Master Weaver):** 2 Hemp Cloth.
- **Cloth Tunic (Weaver or Master Weaver):** 2 Hemp Cloth and 1 Silk.
- **Fine Brocade (Master Weaver):** 3 Silk.
- **Scented Sachet (Sachet Maker):** 1 Silk and 2 Tea Leaves.

Artisans promote to **Skilled** (double base output) after crafting 2 goods, or 1 good with Loom of Suzhou. Dismissing an idle Artisan pays 1 round of wages as severance.

## Captains

Captains unlock permanently as your Captain Rank grows:

- **Fleet Commander (Rank 1):** Starts with a Level 1 Flagship, 110 Gold, and the Brass Sextant for 15% extra base order Renown.
- **Silk Guildmaster (Rank 1):** Starts with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou.
- **Shadow Corsair (Rank 2):** Starts with 135 Gold and the Shadow Ledger for 10% extra order Gold and a 25% chance to waive VAT.
- **Harbor Oracle (Rank 3):** Starts with 95 Gold, Broker's Whispers that cost 2 Gold, 1 free Broker's Whisper each round, and the Jade Abacus.
- **Imperial Envoy (Rank 5):** Starts with 105 Gold, 10% bonus base order Renown, and the Porcelain Teapot.
- **Grand Navigator (Rank 7):** Starts with a Level 1 Flagship, 120 Gold, Ivory Dice for a free Cargo Market reroll and Fortune reroll every round, plus the Storm Lantern.

## Flagships

- **Merchant Junk (Rank 1):** Dependable wooden Flagship with standard 15 Gold Ship upkeep and balanced cargo handling.
- **Swift Clipper (Rank 2):** Adds 3 Gold to your Shipping discount on every order (4 Gold minimum before modules and lanes).
- **Treasure Carrack (Rank 4):** Grants 1 extra module slot at every Flagship Level and 10% bonus Gold on all orders.
- **Dragon Warship (Rank 6):** Blocks storm cargo loss and adds 12 Renown when riding out a Tempest, grants 15% extra base order Renown, always runs pirate blockades safely, and adds 3 Gold to Ship upkeep.

## Sea Lanes, Fortunes, Modules, Relics, Banes, and Encounters

- **Sea Lanes (4):** Calm Tradewinds (balanced, 45% encounter chance), Monsoon Shortcut (halved Shipping, 5% extra order Gold, 85% encounter chance), Imperial Escort (20% extra base Renown, 3 Gold Imperial Tariff per cargo purchase, 55% encounter chance), and Smuggler Cove (20% higher order Gold, more Crafted lots, 80% encounter chance).
- **Fortunes (9):** Free temporary one round bonuses: Silk Road Tailwind, Favorable Tides, Merchant's Charm, Artisan's Inspiration, Emergency Loan, Tax Relief, Hemp Monopoly, Apprentice Legacy, and Golden Manifest.
- **Ship Modules (8):** Free permanent Shipyard refits occupying 1 module slot: Smuggler's Hold, Bulk Rigging, Artisan's Workshop, Hidden Ledger, Silk Monopoly, Broker's Network, Salvage Crane, and Overdrive Engine.
- **Relics (8):** Permanent passive treasures with no downside: Brass Sextant, Loom of Suzhou, Shadow Ledger, Jade Abacus, Golden Anchor, Porcelain Teapot, Ivory Dice, and Storm Lantern.
- **Maritime Banes (2):** Barnacle Hull (adds 3 Gold Shipping per order, though Silk Monopoly still waives Shipping on silk orders) and Customs Scrutiny (adds 5 percentage points to your Income tax rate), risked in encounters and cleansed at the Shipyard for 20 Gold.
- **Maritime Encounters (5):** Drifting Merchant Wreck, Wandering Antiquarian, Corsair Blockade, Tempest on the Horizon, and Secret Guild Auction.
- **Trophies (6):** Sea Master (complete all 8 rounds), Silk Road Legend (finish with 300 or more Renown), Golden Fleet (hold 250 Gold at once), Relic Hunter (own 3 Relics in one run), Master Shipwright (reach Flagship Level 3), and Guild Magnate (employ 3 Artisans at once).

## Interface, Manual, and Controls

The interface is a flat, colorful tabletop where each stage has its own background color. Text, portraits, cards, and buttons scale with the screen, so desktops, laptops, tablets, landscape phones, and portrait phones each get their own layout. Every stage offers the **Manual** from the header or the game menu (and the `F1` shortcut), opening the five tab **Game Manual** covering How to Play, All Terms (the complete A to Z Terminology Dictionary), Recipes, Modifiers, and Fleet roster, alongside clickable glossary metrics in the Flagship ledger and contextual **Tips** for the active step.

Keyboard shortcuts:

- `Ctrl+S`: Save the current solo voyage.
- `Ctrl+N`: Advance to the next step on Cargo, Artisans, Encounter Outcome, Orders, Settlement, and Shipyard screens.
- `Ctrl+R`: Restart a solo run or leave an active co-op match.
- `F1`: Open the full Game Manual and A to Z Terminology Dictionary.
- `Esc`: Close any open dialog, drawer, or menu.
- Arrow keys: Navigate radio selections and menu items.

## Project Structure

- `server.py`: Server entrypoint that launches the async HTTP and WebSocket service.
- `backend/`: Modular Python backend using only the standard library and `websockets==16.0.0`:
  - `config.py`: Constants, environment variables, Captain starting loadouts, rank thresholds, unlock maps, and phase order.
  - `security.py`: Salted scrypt password hashing, verification, and input validation helpers.
  - `models.py`: Dataclasses for sessions, invites, rooms, and synchronized matches.
  - `database.py`: SQLite schema and persistence for accounts, sessions, and match records.
  - `http_static.py`: Static asset server for `frontend/` with MIME detection, path traversal protection, and mtime caching.
  - `lobby.py`: Lobby presence, public rooms, direct invites, removal permissions, and 20 second rejection cooldowns.
  - `aid.py`: Captain's Aid requests, gifts, loans, final loan collection, and quick message validation.
  - `match_engine.py`: Synchronized co-op barriers, live Gold and Renown standings, disconnect grace windows, and final placements.
  - `hub.py`: WebSocket router, authentication lifecycle, solo records, and match record handlers.
- `frontend/`: Modular browser client served directly with no build step:
  - `index.html`: Semantic application shell and SVG definitions.
  - `styles/`: Modular stylesheets (`fonts.css`, `tokens.css`, `layout.css`, `components.css`, `screens.css`, `responsive.css`).
  - `js/data/`: Game catalogs and A to Z glossary (`catalogs.js`), complete English and Chinese localization engine (`i18n.js`), interface icons (`icons.js`), and 52 inline SVG illustrations for ships, events, modules, relics, and trophies (`avatars.js`).
  - `art/`: 13 standalone SVG files for the six captains and seven trade goods.
  - `js/engine/`: Core state (`state.js`), economy and generators (`economy.js`), round loop (`voyage.js`), dock and shipyard (`dock.js`), and local persistence plus Web Audio (`storage.js`).
  - `js/ui/`: First Mate Guide, Stage Tips, and five tab Game Manual (`coaching.js`), shell and action dock (`shell.js`), stage views (`phases.js`), and harbor lobby plus live co-op standings (`lobby.js`).
  - `js/net/`: WebSocket client (`client.js`), synchronized co-op runner (`co-op.js`), Captain's Aid and quick messages (`aid.js`), and keyboard plus startup wiring (`boot.js`).
- `requirements.txt`: Python dependency pin (`websockets==16.0.0`).
- `portmasters.db`: Local SQLite database created automatically at runtime (ignored by git).
