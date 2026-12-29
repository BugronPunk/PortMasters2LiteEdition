# PortMasters 2 Lite Edition

PortMasters 2 Lite Edition is a maritime trade and fleet management game set across five Silk Road ports: Quanzhou, Guangzhou, Ningbo, Yangzhou, and Hangzhou. Over eight rounds, you chart Sea Lanes, draft Fortunes, stock Raw and Crafted goods, hire Artisans, fill Port Orders, pay Upkeep at Dock, and upgrade your Flagship while building Renown.

The project is organized into a modular Python WebSocket and HTTP backend (`server.py` and `backend/`) backed by SQLite, paired with a modular browser frontend (`frontend/`) with embedded fonts, live switching between English and Chinese, and 63 original hand coded illustrations.

## Running the Game

You need Python 3.10 or newer and `websockets==16.0.0` (listed in `requirements.txt`). No other third party packages or build steps are required.

```bash
pip install -r requirements.txt
python3 server.py
```

Open `http://localhost:8765` in your browser. The server serves the `frontend/` application over HTTP on `/`, `/index.html`, and `/main.html`, handles live WebSocket traffic on `/ws`, and creates `portmasters.db` automatically on first launch.

Optional environment variables let you change where the server binds or stores its database:

```bash
HOST=127.0.0.1 PORT=9000 PM_DB_PATH=my_harbor.db python3 server.py
```

## Accounts and Match Record

Every player signs up and signs in with a captain name (3 to 20 letters, numbers, underscores, or dashes) and a password (6 to 128 characters). Passwords are stored as salted scrypt hashes in SQLite, and session tokens keep you signed in across reloads for 30 days. Each account plays in one place at a time: signing in from another tab or device signs out the earlier one. While you are signed in, the game quietly syncs with the server every 5 seconds and reconnects by itself if the connection drops, without reloading the page or interrupting what you are doing.

Your account stores Captain Rank, total XP, best Renown, unlocked Trophies, and a complete match record covering both solo voyages and co-op matches. Solo voyages finished while offline, along with any XP and Trophies earned, are recorded as soon as the connection returns. From the Record tab, you can filter by Solo or Co-op, delete a single record, or delete all records at once.

## Bilingual English and Chinese Support

Switch seamlessly between English and Chinese at any time from the sign in screen or the game menu. Every term, port, good, Captain, Flagship, Sea Lane, Fortune, Ship Module, Relic, Maritime Bane, Maritime Encounter, Game Manual section, glossary entry, dialog, server notice, and Captain's Log entry translates back and forth on the spot using native English punctuation in English mode and full width Chinese punctuation in Chinese mode. Co-op matches sync canonical internal state so captains can play together in different languages without conflict.

## Game Modes

### Solo Voyages and First Mate Guide

Choose any unlocked Captain and Flagship, then sail through eight rounds at your own pace. New accounts start with the **First Mate Guide** turned on, which highlights each of the eight steps through one guided round (switch it on or off beside the Set sail button or in the game menu). Solo progress saves in your browser automatically, or on demand with Save voyage in the game menu or `Ctrl+S`, and resumes from the Solo tab. To end a voyage early, choose Abandon voyage in the game menu, which clears it and returns you to the harbor. To pause instead, close the page or sign out, and the voyage continues where you left it when you return. Setting sail again while a voyage is saved asks before replacing it.

### Co-op

Co-op runs over the same WebSocket connection in two formats using the Captain and Flagship you selected on the Solo tab:

- **2P Duels:** Invite any idle captain listed under Captains in port. When they accept, both players enter a duel lobby and ready up to launch.
- **Public rooms (2 to 5 players):** Host a room with an optional name and a cap of up to 5 captains. Anyone in the lobby can see open rooms and join or leave freely. The host can invite idle captains into open berths, remove captains from the room, and start the match once at least two captains are seated. If the host leaves, the next captain takes over.

Declining a direct duel invite or a room invite places a 20 second cooldown on the sender for that specific captain. Invites expire automatically after 45 seconds.

During an active co-op match, all captains sail through eight rounds and seven synchronized phases together. Every captain's live **Gold**, **Renown**, **Flagship Level**, and **Ready** status updates in real time at the top of every stage and in Fleet Standings. Captains still sailing at the end rank above bankrupt captains, who rank above captains who left. Within each group the highest Renown wins, with Gold breaking ties. The match ends after Round 8, or as soon as only one captain is still sailing. A captain who goes bankrupt can stay to watch a live status board of every fleet, or leave the match with their record saved. If a captain disconnects, their seat is held for 60 seconds so they can rejoin right where they left off.

#### Captain's Aid

When a captain is short of Gold for a payment, an ask button appears in the bottom bar. It posts an interactive message to every captain in the match, and any one of them can choose how to help:

- **Pay (default):** A gift that never needs to be repaid.
- **Lend:** A loan with no interest. The borrower can repay it at any time from Fleet Standings.

Any loan still open when the match ends is collected automatically after Income tax. A captain who cannot cover it goes bankrupt. A loan is cancelled if either captain goes bankrupt or leaves before then. Aid does not count toward round profit, Income tax, or Renown, and a captain cannot give away Gold needed for their own costs.

#### Fleet Chat and Quick Messages

Four quick messages share live details with the other captains: Raw goods in hold, Crafted goods in hold, Artisans (including whether each is Skilled), and one card from your Cargo Market or Port Orders. Each captain reads them in their own language.

## How a Round Works

Each voyage spans eight rounds, and every round follows four stages:

1. **Route (Sea Lane and Fortune):** Pick a Sea Lane to set Shipping rates, order bonuses, Imperial Tariffs, and Maritime Encounter frequency for one round, then draft a free Fortune with no downside (each reroll costs 5 Gold, and the first each round is free with Ivory Dice).
2. **Cargo (Cargo Market and Artisan Workshop):** Visit the Cargo Market to buy up to five lots, **Keep** one unbought offer for the next round, **Reroll** the market for 6 Gold (free once per round with Ivory Dice), or buy **Broker's Whispers** (5 Gold, or 2 Gold with Harbor Oracle or Broker's Network) that reveal upcoming Port Orders. Afterward, you can optionally hire Weavers, Master Weavers, or Sachet Makers to turn Raw goods into Crafted goods delivered at Dock Settlement for the next round. Materials leave your hold as soon as you assign a task, and hired Artisans collect wages at Dock even if left idle.
3. **Orders (Maritime Encounter and Port Orders):** Depending on your Sea Lane, a Maritime Encounter may interrupt the crossing with colored Cost, Gain, Risk, and Safe tags followed by an Outcome summary. Once in port, fill ready Port Orders for Net Gold and Renown. Surge orders pay 25% more Gold, and Elite Orders appear on Rounds 3, 5, 7, and 8 requiring 2 to 3 units of one Raw good and 1 Crafted good for 25 bonus Renown and a Relic (or 35 bonus Renown if all Relics are owned). Standard crafted orders carry 5% VAT on estimated profit, while raw orders and Elite Orders do not. An order's base Renown equals its Reward minus Shipping and VAT, with a minimum of 5.
4. **Dock (Dock Settlement and Shipyard):** Artisan deliveries enter your hold and Artisan wages are settled automatically. Confirm Ship upkeep to enter the Shipyard, where you can upgrade your Flagship up to Flagship Level 3 (each level cuts Shipping by up to 5 Gold per order, 4 Gold minimum, and opens one module slot), draft or swap permanent Ship Modules for free (0 Gold), or cleanse Maritime Banes for 20 Gold each. Leaving the Shipyard settles 10% Income tax on net positive round profit and begins the next round. Clearing Round 4 awards a free Milestone Relic (or 35 bonus Renown if all Relics are owned).

Running short of Gold for Upkeep (Artisan wages plus Ship upkeep) ends your fleet in bankruptcy, but you keep the XP and Captain Rank you earned. Income tax never causes bankruptcy.

## Goods and Workshop Recipes

- **Raw goods:** Hemp Cloth, Silk, and Tea Leaves.
- **Hemp Garb (Weaver or Master Weaver):** 2 Hemp Cloth.
- **Cloth Tunic (Weaver or Master Weaver):** 2 Hemp Cloth and 1 Silk.
- **Fine Brocade (Master Weaver):** 3 Silk.
- **Scented Sachet (Sachet Maker):** 1 Silk and 2 Tea Leaves.

Artisans promote to **Skilled** (double base output) after crafting 2 goods, or 1 good with Loom of Suzhou. Dismissing an idle Artisan costs 1 round of wages as severance.

## Captains

Captains unlock permanently as your Captain Rank grows:

- **Fleet Commander (Rank 1):** Starts with a Level 1 Flagship, 110 Gold, and the Brass Sextant for 15% extra base order Renown.
- **Silk Guildmaster (Rank 1):** Starts with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou.
- **Shadow Corsair (Rank 2):** Starts with 135 Gold and the Shadow Ledger for 10% extra order Gold and a 25% chance to waive VAT.
- **Harbor Oracle (Rank 3):** Starts with 95 Gold, Broker's Whispers that cost 2 Gold, 1 free Broker's Whisper each round, and the Jade Abacus.
- **Imperial Envoy (Rank 5):** Starts with 105 Gold, 10% bonus base order Renown, and the Porcelain Teapot.
- **Grand Navigator (Rank 7):** Starts with a Level 1 Flagship, 120 Gold, Ivory Dice for a free Cargo Market reroll and Fortune reroll every round, plus the Storm Lantern.

## Flagships

- **Merchant Junk (Rank 1):** Dependable wooden ship with standard 15 Gold Ship upkeep and balanced cargo handling.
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
- **Trophies (6):** Sea Master (complete all 8 rounds), Silk Road Legend (complete all 8 rounds with 300 or more Renown), Golden Fleet (hold 250 Gold at once), Relic Hunter (own 3 Relics in one voyage), Master Shipwright (reach Flagship Level 3), and Guild Magnate (employ 3 Artisans at once).

## Interface, Manual, and Controls

The interface is a flat, colorful tabletop where each stage has its own background color. Text, portraits, cards, and buttons scale with the screen, and desktops, laptops, tablets, landscape phones, and portrait phones each get their own layout. Every stage offers the **Manual** from the header or the game menu (and the `F1` shortcut), opening the **Game Manual** with five tabs: How to Play, All Terms, Recipes, Modifiers, and Fleet. Numbers in the header and the Flagship ledger open their glossary entry, and **Tips** cover the current step.

Keyboard shortcuts:

- `Ctrl+S`: Save the current solo voyage.
- `Ctrl+N`: Continue to the next step from the Cargo Market, Artisan Workshop, Encounter Outcome, Port Orders, Dock Settlement, and Shipyard. Some browsers reserve this shortcut for a new window.
- `Ctrl+R`: Abandon a solo voyage or leave a co-op match, after a confirmation.
- `F1`: Open the Game Manual.
- `Esc`: Close any open dialog, drawer, or menu.
- Arrow keys: Move between cards, menu items, and guide pages.

## Project Structure

- `server.py`: Server entrypoint that launches the async HTTP and WebSocket service.
- `backend/`: Python backend using only the standard library and `websockets`:
  - `config.py`: Environment variables, timers, limits, and the game data the server checks against.
  - `security.py`: Password hashing, Captain Rank calculation, and input validation helpers.
  - `models.py`: Dataclasses for sessions, seats, invites, rooms, and matches.
  - `database.py`: SQLite schema and persistence for accounts, sessions, and match records.
  - `http_static.py`: Serves `frontend/` over HTTP and answers `/health` checks.
  - `lobby.py`: Lobby presence, rooms, duels, invites, and invite cooldowns.
  - `aid.py`: Captain's Aid requests, gifts, loans, final loan collection, and quick message validation.
  - `match_engine.py`: Co-op phase synchronization, live standings, reconnecting, and final placements.
  - `hub.py`: WebSocket routing, accounts, chat, and match records.
- `frontend/`: Modular browser client served directly with no build step:
  - `index.html`: Application shell and shared SVG definitions.
  - `styles/`: Modular stylesheets (`fonts.css`, `tokens.css`, `layout.css`, `components.css`, `screens.css`, `responsive.css`).
  - `js/data/`: Game catalogs and glossary (`catalogs.js`), English and Chinese text (`i18n.js`), interface icons (`icons.js`), and 29 inline SVG illustrations (`avatars.js`).
  - `art/`: 34 standalone SVG files for the six captains, seven trade goods, four Sea Lanes, nine Fortunes, and eight Ship Modules.
  - `js/engine/`: Core state (`state.js`), economy and generators (`economy.js`), round loop (`voyage.js`), dock and shipyard (`dock.js`), and local saves (`storage.js`).
  - `js/ui/`: First Mate Guide, Tips, and Game Manual (`coaching.js`), shell, action dock, and sound (`shell.js`), stage views (`phases.js`), and harbor lobby plus live co-op standings (`lobby.js`).
  - `js/net/`: WebSocket client (`client.js`), co-op matches and chat (`co-op.js`), Captain's Aid and quick messages (`aid.js`), and keyboard plus startup wiring (`boot.js`).
- `requirements.txt`: Python dependency pin (`websockets==16.0.0`).
- `portmasters.db`: Local SQLite database created on first launch (ignored by git).
