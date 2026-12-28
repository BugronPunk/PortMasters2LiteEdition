# PortMasters: Lords of the Silk Road (Lite Edition)

PortMasters is a maritime trade and fleet management game set across five Silk Road ports: Quanzhou, Guangzhou, Ningbo, Yangzhou, and Hangzhou. Over eight Voyages, you pick Sea Lanes, stock Raw and Crafted goods, hire workshop Artisans, complete Port Orders, pay Dock Upkeep, and upgrade your Ship while building Reputation.

The project is organized into a modular Python WebSocket and HTTP backend (`server.py` and `backend/`) backed by SQLite, paired with a modular browser frontend (`frontend/`) with embedded fonts and 64 original hand coded woodblock illustrations.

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

## Accounts and Match Archive

Every player signs up and signs in with a username (3 to 20 characters) and password (at least 6 characters). Passwords are stored as salted scrypt hashes in SQLite, and session tokens keep you signed in across reloads.

Your account stores Captain Rank, total XP, best Reputation, unlocked Trophies, and a complete Match archive covering both solo voyages and multiplayer matches. From the Archive tab, you can filter records by Solo or Multiplayer, delete any individual match record, or delete all match records at once.

## Game Modes

### Solo Voyages and Guided First Voyage

Choose any unlocked Captain and Ship, then sail through eight Voyages at your own pace. Brand new accounts start with **Guided First Voyage** enabled automatically, giving step by step First Mate highlights through all eight steps of Voyage 1 (toggleable anytime in the Solo Departure panel or game menu). Solo progress saves locally in your browser with the Save button or `Ctrl+S` and resumes from the Solo tab.

### Multiplayer

Multiplayer runs over the same WebSocket connection in two formats using the Captain and Ship you selected on the Solo tab:

- **Two player duels:** Invite any available captain listed under Captains in port. When they accept, both players enter a duel lobby and ready up to launch.
- **Public rooms (2 to 5 players):** Host a room with a custom name and player cap up to 5. Anyone in the lobby can see open rooms, join, or leave freely. Hosts can invite idle players into open berths, remove players from the room, and start the match once at least two captains are seated.

Declining a direct duel invite or a room invite places a 20 second cooldown on the sender for that specific player. Invites expire automatically after 45 seconds.

During an active multiplayer match, all captains sail through eight Voyages and seven synchronized phases together. Every captain's live **Gold**, **Reputation**, **Hull Level**, and **Ready** status broadcast in real time in the Ship ledger, bottom Action Dock, and live Fleet Standings dialog. Highest Reputation wins, with Gold breaking ties. If someone goes bankrupt, their fleet sits out while the remaining captains finish the match. If a player disconnects unexpectedly, their seat is held for 60 seconds so they can rejoin right where they left off.

## How a Voyage Works

Each run spans eight Voyages, and every Voyage follows four stages:

1. **Route (Sea Lane and Voyage Boon):** Pick a Sea Lane to set Freight rates, order bonuses, Imperial Tariffs, and Maritime Encounter frequency for one Voyage, then draft a free temporary Voyage Boon with no downside (optional 5 Gold rerolls are available, and the first Boon reroll each Voyage is free with Ivory Dice).
2. **Cargo (Cargo Market and Artisan Workshop):** Visit the Cargo Market to buy up to five lots, **Keep** one unbought offer for the next Voyage, **Reroll** the market for 6 Gold, or buy **Broker Rumors** that guarantee upcoming Port Orders. Afterward, you can optionally hire Weavers, Master Artisans, or Sachet Makers to turn Raw goods into Crafted goods delivered at Dock Settlement for the next Voyage. Materials leave your hold as soon as you assign a task, and hired Artisans collect wages at Dock even if left idle.
3. **Orders (Maritime Encounter and Port Orders):** Depending on your Sea Lane, a Maritime Encounter may interrupt the crossing with colored Cost, Gain, Risk, and Safe tags followed by an Outcome summary. Once in port, ship ready Port Orders for Net Gold and Reputation. Surge orders pay 25% more Gold, and Elite Orders appear on Voyages 3, 5, 7, and 8 requiring one Raw good and one Crafted good for 25 bonus Reputation and a Relic (or 35 bonus Reputation if all Relics are owned). Standard crafted orders carry 5% VAT on estimated profit, while raw orders and Elite Orders do not.
4. **Dock (Dock Settlement and Shipyard):** Artisan deliveries enter your hold and Artisan wages are settled automatically. Confirm Ship maintenance to enter the Shipyard, where you can upgrade your Ship up to Hull Level 3 (each level cuts Freight by 5 Gold down to a 4 Gold floor and opens one Module Bay), draft or swap permanent Ship Modules for free (0 Gold), or cleanse Maritime Banes for 20 Gold each. Leaving the Shipyard settles 10% Income tax on net positive Voyage profit and begins the next Voyage. Clearing Voyage 4 awards a free Milestone Relic (or 35 bonus Reputation if all Relics are owned).

Running short of Gold for Upkeep (Artisan wages plus Ship maintenance) ends your fleet in bankruptcy, while keeping earned XP and Captain Rank progress. Income tax never causes bankruptcy.

## Goods and Workshop Recipes

- **Raw goods:** Hemp, Silk, and Tea.
- **Linen Clothes (Weaver or Master Artisan):** 2 Hemp.
- **Cotton Clothes (Weaver or Master Artisan):** 2 Hemp and 1 Silk.
- **Brocade (Master Artisan):** 3 Silk.
- **Sachet (Sachet Maker):** 1 Silk and 2 Tea.

Artisans promote to **Skilled** (double base output) after crafting 2 goods, or 1 good with Loom of Suzhou. Releasing an idle Artisan pays 1 Voyage wage as severance.

## Captains

Captains unlock permanently as your Captain Rank grows:

- **Fleet Commander (Rank 1):** Starts with a Hull Level 1 Ship, 110 Gold, and the Brass Sextant for 15% extra order Reputation.
- **Silk Guildmaster (Rank 1):** Starts with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou.
- **Shadow Corsair (Rank 2):** Starts with 135 Gold and the Shadow Ledger for 10% extra order Gold and a 25% chance to waive VAT.
- **Harbor Oracle (Rank 3):** Starts with 95 Gold, 2 Gold Broker Rumors, 1 free Broker Rumor each Voyage, and the Jade Abacus.
- **Imperial Envoy (Rank 5):** Starts with 105 Gold, 10% bonus order Reputation, and the Porcelain Teapot.
- **Grand Navigator (Rank 7):** Starts with a Hull Level 1 Ship, 120 Gold, Ivory Dice for a free Cargo Market reroll and Voyage Boon reroll every Voyage, plus the Storm Lantern.

## Ships

- **Merchant Junk (Rank 1):** Dependable balanced Ship with standard 15 Gold maintenance.
- **Swift Clipper (Rank 2):** Adds 3 Gold to your Freight discount on every order (4 Gold minimum Freight).
- **Treasure Carrack (Rank 4):** Grants 1 extra Module Bay at every Hull Level and 10% bonus Gold on all orders.
- **Dragon Warship (Rank 6):** Blocks tempest cargo loss with 12 bonus Reputation during storms, adds 15% order Reputation, always runs pirate blockades safely, and adds 3 Gold to Ship maintenance.

## Sea Lanes, Boons, Modules, Relics, Banes, and Encounters

- **Sea Lanes (4):** Calm Tradewinds (balanced, 45% encounter chance), Monsoon Shortcut (halved Freight, 5% extra order Gold, 85% encounter chance), Imperial Escort (20% extra Reputation, 3 Gold Imperial Tariff per lot, 55% encounter chance), and Smuggler Cove (20% higher order Gold, more Crafted lots, 80% encounter chance).
- **Voyage Boons (9):** Free temporary one Voyage bonuses: Silk Winds, Favorable Tides, Merchant Charm, Artisan Inspiration, Guild Credit, Tax Shelter, Hemp Charter, Apprentice Guild, and Golden Manifest.
- **Ship Modules (8):** Free permanent Shipyard refits occupying 1 Module Bay: Smuggler Hold, Bulk Hauler Rig, Artisan Workshop, Double Ledger, Silk Charter Rig, Broker Network, Salvage Crane, and Oar Overdrive.
- **Relics (8):** Permanent passive treasures with no downside: Brass Sextant, Loom of Suzhou, Shadow Ledger, Jade Abacus, Golden Anchor, Porcelain Teapot, Ivory Dice, and Storm Lantern.
- **Maritime Banes (2):** Barnacle Hull (adds 3 Gold Freight per order) and Customs Scrutiny (adds 5% Income tax), risked in encounters and cleansed at the Shipyard for 20 Gold.
- **Maritime Encounters (5):** Drifting Merchant Wreck, Wandering Antiquarian, Corsair Blockade, Tempest on the Horizon, and Secret Guild Auction.
- **Trophies (6):** Sea Master (clear all 8 Voyages), Silk Road Legend (finish with 300 or more Reputation), Golden Fleet (hold 250 Gold at once), Relic Hunter (own 3 Relics in one run), Master Shipwright (reach Hull Level 3), and Guild Magnate (employ 3 Artisans at once).

## Interface, Manual, and Controls

The interface fits desktop laptops, tablets, landscape phones, and portrait phones cleanly. Every stage offers a **Manual** button (and `F1` shortcut) opening the five tab **Game Manual** covering How to Play, the complete A to Z Terminology Dictionary, Recipes, Modifiers, and Fleet roster, alongside clickable glossary metrics in the Ship ledger and contextual **Tips** for the active step.

Keyboard shortcuts:

- `Ctrl+S`: Save the current solo Voyage.
- `Ctrl+N`: Advance to the next step on Cargo, Artisans, Encounter Outcome, Orders, Settlement, and Shipyard screens.
- `Ctrl+R`: Restart a solo run or leave an active multiplayer match.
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
  - `match_engine.py`: Synchronized multiplayer barriers, live Gold and Reputation standings, disconnect grace windows, and standings.
  - `hub.py`: WebSocket router, authentication lifecycle, solo records, and match archive handlers.
- `frontend/`: Modular browser client served directly with zero build step:
  - `index.html`: Semantic application shell and SVG definitions.
  - `styles/`: Modular stylesheets (`fonts.css`, `tokens.css`, `layout.css`, `components.css`, `screens.css`, `responsive.css`).
  - `js/data/`: Game catalogs and A to Z glossary (`catalogs.js`), engraved UI icons (`icons.js`), and 64 woodblock SVG illustrations (`avatars.js`).
  - `js/engine/`: Core state (`state.js`), economy and generators (`economy.js`), voyage loop (`voyage.js`), dock and shipyard (`dock.js`), and local persistence plus Web Audio (`storage.js`).
  - `js/ui/`: Guided First Voyage, Stage Tips, and five tab Game Manual (`coaching.js`), shell and action dock (`shell.js`), voyage stage views (`phases.js`), and harbor lobby plus live multiplayer standings (`lobby.js`).
  - `js/net/`: WebSocket client (`client.js`), synchronized multiplayer runner (`multiplayer.js`), and keyboard plus startup wiring (`boot.js`).
- `requirements.txt`: Python dependency pin (`websockets==16.0.0`).
- `portmasters.db`: Local SQLite database created automatically at runtime (ignored by git).
