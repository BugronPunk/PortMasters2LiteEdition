# PortMasters: Lords of the Silk Road (Lite Edition)

PortMasters is a maritime trade and fleet management game set across five Silk Road ports: Quanzhou, Guangzhou, Ningbo, Yangzhou, and Hangzhou. Over eight voyages, you pick sea lanes, stock raw and crafted cargo, hire workshop artisans, fulfill port orders, pay dock upkeep, and refit your vessel while building Reputation.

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

Your account stores Captain Rank, total XP, best Reputation, unlocked trophies, and a complete match archive covering both solo voyages and multiplayer matches. From the Match archive tab, you can filter records by Solo or Multiplayer, delete any individual match record, or delete all match records at once.

## Game Modes

### Solo Voyages

Choose any unlocked captain and vessel, then sail through eight voyages at your own pace. Solo progress can be saved locally in your browser at any point with the Save button or `Ctrl+S` and resumed from the Solo departure screen.

### Multiplayer

Multiplayer runs over the same WebSocket connection in two formats (using the captain and vessel you selected on the Solo tab):

* **Two player duels:** Invite any available captain listed under Captains in port. When they accept, both players enter a duel lobby and ready up to launch.
* **Public rooms (2 to 5 players):** Host a room with a custom name and player cap up to 5. Anyone in the lobby can see open rooms, join, or leave freely. Hosts can invite idle players into open berths, remove players from the room, and start the match once at least two captains are seated.

Declining a direct duel invite or a room invite places a 20 second cooldown on the sender for that specific player. Invites expire automatically after 45 seconds.

During a multiplayer match, all active captains play through all eight voyages and seven synchronized phases together. Each phase advances once every active player marks ready. If someone goes bankrupt, their fleet sits out while the remaining captains finish the match. If a player disconnects unexpectedly, their seat is held for 60 seconds so they can rejoin right where they left off.

## How a Voyage Works

Each run spans eight voyages, and every voyage follows four main steps:

1. **Route:** Pick a Sea Lane to set freight rates, reward modifiers, and encounter frequency for the leg, then draft a temporary Voyage Boon (optional 5 Gold rerolls are available, and the first reroll is free with Ivory Dice).
2. **Cargo:** Visit the port market to buy up to five cargo lots, keep one unbought offer to carry into the next voyage, refresh the market for 6 Gold, or buy broker rumors that reveal upcoming port demand. Afterward, you can optionally hire Weavers, Master Artisans, or Sachet Makers to convert raw cargo into crafted goods delivered when you reach dock. Materials leave your hold as soon as you assign a task, and hired artisans collect wages at dock even if left idle.
3. **Orders:** Depending on your chosen Sea Lane, a maritime encounter may interrupt the crossing with a single decision. Once in port, fulfill ready orders for Gold and Reputation. Surge orders pay 25% more Gold, and Elite orders require one raw good plus one crafted good in exchange for 25 Reputation and a Relic (or 35 bonus Reputation if you already own every Relic). Standard crafted product orders carry VAT on estimated profit, while Elite orders do not.
4. **Dock:** Artisan deliveries enter your hold and wages are settled automatically. Confirm ship maintenance to enter the Shipyard, where you can upgrade your hull up to Level 3 (each level adds 5 Gold to your freight discount down to a 4 Gold floor and opens one module bay), draft or swap permanent ship modules, or cleanse active banes for 20 Gold each. Leaving the Shipyard settles voyage income tax and begins the next leg. Clearing Voyage 4 also awards a free Milestone Relic (or 35 bonus Reputation if every Relic is already owned).

Running short of gold for wages or ship maintenance ends your fleet in bankruptcy, though you keep earned XP and Captain Rank progress.

## Goods and Workshop Recipes

* **Raw goods:** Hemp, Silk, and Tea.
* **Linen Clothes (Weaver or Master Artisan):** 2 Hemp.
* **Cotton Clothes (Weaver or Master Artisan):** 2 Hemp and 1 Silk.
* **Brocade (Master Artisan):** 3 Silk.
* **Sachet (Sachet Maker):** 1 Silk and 2 Tea.

Skilled artisans (promoted after crafting or via relics) double the base output of their assigned craft.

## Captains

Captains unlock permanently as your Captain Rank grows:

* **Fleet Commander (Rank 1):** Starts with a Level 1 vessel, 110 Gold, and the Brass Sextant for 15% extra order Reputation.
* **Silk Guildmaster (Rank 1):** Starts with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou.
* **Shadow Corsair (Rank 2):** Starts with 135 Gold and the Shadow Ledger for 10% extra order Gold and a 25% chance to waive VAT.
* **Harbor Oracle (Rank 3):** Starts with 95 Gold, 2 Gold broker rumors, 1 free rumor each voyage, and the Jade Abacus.
* **Imperial Envoy (Rank 5):** Starts with 105 Gold, 10% bonus order Reputation, and the Porcelain Teapot.
* **Grand Navigator (Rank 7):** Starts with a Level 1 vessel, 120 Gold, Ivory Dice for a free market refresh and boon reroll every voyage, plus the Storm Lantern.

## Vessels

* **Merchant Junk (Rank 1):** Dependable balanced hull with standard 15 Gold maintenance.
* **Swift Clipper (Rank 2):** Adds 3 Gold to your freight discount on every order (4 Gold minimum freight).
* **Treasure Carrack (Rank 4):** Grants 1 extra module bay at every level and 10% bonus Gold on all orders.
* **Dragon Warship (Rank 6):** Blocks tempest cargo loss with 12 bonus Reputation during storms, adds 15% order Reputation, always runs pirate blockades cleanly, and adds 3 Gold to maintenance.

## Sea Lanes, Boons, Modules, Relics, Banes, and Encounters

* **Sea Lanes (4):** Calm Tradewinds (balanced, lower encounter rate), Monsoon Shortcut (halved freight and 5% extra order Gold, higher encounter rate), Imperial Escort (20% extra Reputation, 3 Gold cargo tariff per lot), and Smuggler Cove (20% higher order Gold, more crafted lots, volatile waters).
* **Voyage Boons (9):** Temporary one voyage advantages including Silk Winds, Favorable Tides, Merchant Charm, Artisan Inspiration, Guild Credit, Tax Shelter, Hemp Charter, Apprentice Guild, and Golden Manifest.
* **Ship Modules (8):** Permanent refits pairing specialized bonuses or tradeoffs: Smuggler Hold, Bulk Hauler Rig, Artisan Workshop, Double Ledger, Silk Charter Rig, Broker Network, Salvage Crane, and Oar Overdrive.
* **Relics (8):** Permanent treasures earned through Elite orders, the Voyage 4 milestone, captains, or encounters: Brass Sextant, Loom of Suzhou, Shadow Ledger, Jade Abacus, Golden Anchor, Porcelain Teapot, Ivory Dice, and Storm Lantern.
* **Banes (2):** Barnacle Hull (adds 3 Gold freight per order) and Customs Scrutiny (adds 5% income tax), each risked in maritime encounters and removable at the Shipyard for 20 Gold.
* **Maritime Encounters (5):** Drifting Merchant Wreck, Wandering Antiquarian, Corsair Blockade, Tempest on the Horizon, and Secret Guild Auction.
* **Trophies (6):** Sea Master (clear all 8 voyages), Silk Road Legend (finish with 300 or more Reputation), Golden Fleet (hold 250 Gold at once), Relic Hunter (own 3 Relics in one run), Master Shipwright (reach Hull Level 3), and Guild Magnate (employ 3 artisans at once).

## Interface and Controls

The interface is built as a responsive single screen maritime ledger that fits laptops, tablets, landscape phones, and portrait phones cleanly. Hovering market lots or port orders highlights matching goods in the bottom Cargo Hold tray, and a Guide button on every stage opens contextual First Mate notes.

Keyboard shortcuts:

* `Ctrl+S`: Save the current solo voyage.
* `Ctrl+N`: Advance to the next step on Cargo, Artisans, Orders, Settlement, and Shipyard screens.
* `Ctrl+R`: Restart a solo run or leave an active multiplayer match.
* `F1`: Open the full How to Play guide.
* `Esc`: Close any open dialog, drawer, or menu.
* Arrow keys: Navigate radio selections and menu items.

## Project Structure

* `server.py`: Server entrypoint that launches the async HTTP and WebSocket service.
* `backend/`: Modular Python backend using only the standard library and `websockets==16.0.0`:
  * `config.py`: Constants, environment variables, rank thresholds, unlock maps, and phase order.
  * `security.py`: Salted scrypt password hashing, verification, and input validation helpers.
  * `models.py`: Dataclasses for sessions, invites, rooms, and synchronized matches.
  * `database.py`: SQLite schema and persistence for accounts, sessions, and match records.
  * `http_static.py`: Static asset server for `frontend/` with MIME detection, path traversal protection, and mtime caching.
  * `lobby.py`: Lobby presence, public rooms, direct invites, removal permissions, and 20 second rejection cooldowns.
  * `match_engine.py`: Synchronized multiplayer barriers, scoreboards, disconnect grace windows, and standings.
  * `hub.py`: WebSocket router, authentication lifecycle, solo records, and match archive handlers.
* `frontend/`: Modular browser client served directly with zero build step:
  * `index.html`: Semantic application shell and SVG definitions.
  * `styles/`: Modular stylesheets (`fonts.css`, `tokens.css`, `layout.css`, `components.css`, `screens.css`, `responsive.css`).
  * `js/data/`: Game catalogs (`catalogs.js`), engraved UI icons (`icons.js`), and 64 woodblock SVG illustrations (`avatars.js`).
  * `js/engine/`: Core state (`state.js`), economy and generators (`economy.js`), voyage loop (`voyage.js`), dock and shipyard (`dock.js`), and local persistence plus Web Audio (`storage.js`).
  * `js/ui/`: First Mate guidance and modals (`coaching.js`), shell and action dock (`shell.js`), voyage stage views (`phases.js`), and harbor lobby plus archive views (`lobby.js`).
  * `js/net/`: WebSocket client (`client.js`), synchronized multiplayer runner (`multiplayer.js`), and keyboard plus startup wiring (`boot.js`).
* `requirements.txt`: Python dependency pin (`websockets==16.0.0`).
* `portmasters.db`: Local SQLite database created automatically at runtime (ignored by git).
