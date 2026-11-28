# 🧑‍🚀 How to install Deep Space Dashboard

A step-by-step guide for everyone — no coding needed. It takes about **15 minutes**.
At the end, the dashboard runs on your Home Assistant and **new versions show up as an update**,
like any other update in Home Assistant.

> **Just want to look first?** Try the [live demo](https://rcmola.github.io/deep-space-dashboard/sim/?user=admin)
> in your browser. Nothing to install.

The pictures with orange numbers (①②③) are drawings of the Home Assistant screens: click where the
numbers are, in that order. Your screens may look a little different depending on your HA version and language.

---

## What you need

| | What | Why |
| :---: | :--- | :--- |
| 🏠 | **Home Assistant** (2024.4 or newer) | The dashboard lives inside Home Assistant. |
| 🧩 | **HACS** (Home Assistant Community Store) | The "app store" for community add-ons. It installs the dashboard and its updates. Not installed yet? Follow the official guide: [hacs.xyz → Download](https://hacs.xyz/docs/use/download/download/) (about 10 minutes, once). |
| 🛋️ | **Rooms and floors in HA** | The dashboard shows your home the way HA knows it. In **Settings → Areas, labels & zones**, create your floors and rooms (areas) and put your devices into the rooms. |

> 💡 **Think of it like this:** HA is the house, HACS is the shop, the dashboard is a new TV.
> You buy the TV in the shop (steps 1–3), hang it on the wall (steps 4–5), and set it up with the remote (step 6).

---

## Step 1 — Tell HACS where the dashboard is

HACS does not know this dashboard yet, so you give it the address once.

1. In the left menu, open **HACS**.
2. Click the **⋮** (three dots, top right) → **Custom repositories**.
3. Paste this address into **Repository**:
   ```
   https://github.com/rcmola/deep-space-dashboard
   ```
4. Choose **Dashboard** as **Type**.
5. Click **ADD**, then close the window.

![HACS → ⋮ → Custom repositories](images/install/01-hacs-custom-repository.svg)

## Step 2 — Download it

1. In HACS, search for **Deep Space**.
2. Click **Deep Space Dashboard**.
3. Click **DOWNLOAD** (bottom right) and confirm with **DOWNLOAD**.

![Search, open, download](images/install/02-hacs-download.svg)

HACS now copies the dashboard into your Home Assistant and registers it as a resource
(`/hacsfiles/deep-space-dashboard/deep-space-dashboard.js`). You do not have to do anything for that.

## Step 3 — Reload the browser

HACS asks you to reload. Click **RELOAD**, or press **Ctrl + F5** (Mac: **Cmd + Shift + R**).
In the HA app on a phone or tablet: close the app completely and open it again.

![Reload needed](images/install/03-reload.svg)

## Step 4 — Make a new dashboard

1. Go to **Settings → Dashboards**.
2. Click **+ ADD DASHBOARD** → **New dashboard from scratch**.
3. Give it a name, e.g. **Deep Space**, and an icon, e.g. `mdi:rocket-launch`. Click **CREATE**.

![Settings → Dashboards → Add dashboard](images/install/04-new-dashboard.svg)

## Step 5 — Put the card on it

1. Open your new dashboard from the left menu and click the **✎** (pencil, top right).
2. Click **⋮** → **Raw configuration editor**.
3. Delete everything in the editor and paste this:
   ```yaml
   views:
     - title: Deep Space
       path: deep-space
       type: panel
       cards:
         - type: custom:deep-space-dashboard
   ```
4. Click **SAVE**, close the editor and click **DONE**.

![Raw configuration editor](images/install/05-raw-config.svg)

🎉 **That's it — your home is now on the screen**, floor by floor and room by room:

![The dashboard after installation](images/card-view.webp)

> **Something missing?** The dashboard shows only devices that are in a room (area) in HA. Put them into
> rooms in **Settings → Areas, labels & zones** and they appear by themselves.

## Step 6 — Set it up with the Admin Panel

Click the **⚙** at the bottom right (you must be an HA administrator). Here you can, without any code:

| Tab | What you do there |
| :--- | :--- |
| **Editing Main Dashboard** | Pick the language (English, Türkçe, Deutsch, Español) and the floor/view the dashboard opens with. |
| **Floor tabs** (e.g. *Ground Floor*) | Show or hide devices, choose icons, and **drag your devices onto the floor plan**. |
| **🧩 Card Layout** | Choose which cards go into the sidebar and the bottom bar: weather, public transport, calendar, shopping list, electricity, internet … |
| **🛒 Shopping** | Edit the product catalog of the shopping list. |
| **🔎 Device Discovery** | See new, renamed and removed devices. |

Click **Save** when you are done.

![Admin Panel → Card Layout](images/admin-card-layout.webp)

**Where do the cards get their data?** From normal Home Assistant integrations — add the ones you want:

| Card | Add this in HA (Settings → Devices & services) |
| :--- | :--- |
| 🌤 Weather | Any weather integration, e.g. *Met.no* (often already there as `weather.home`). |
| 📅 Calendar | Any calendar, e.g. *Google Calendar*, *Remote Calendar* (iCal link) or *Local Calendar*. |
| 🛒 Shopping list | *Shopping list* (built in). |
| ⚡ Electricity | Set up **Settings → Dashboards → Energy** with your meter or smart plugs. |
| 🚆 Public transport | A departures sensor with a `departures` attribute (a public transport integration from HACS). |
| 🌐 Internet | *AVM FRITZ!Box Tools* (for FRITZ!Box routers). |

---

## Updates: get new versions automatically

You already did everything needed. When a new version is published:

1. Home Assistant shows **1 update** in **Settings** (and HACS shows it too).
2. Click it → **UPDATE**.
3. Reload the browser (**Ctrl + F5**) and on the tablet close/reopen the HA app.

![Update in Settings](images/install/06-update.svg)

Your settings (Admin Panel, layout, device positions) stay as they are — an update only replaces the program, not your setup.

<details>
<summary><b>Want it fully automatic?</b> (optional)</summary>

HACS creates an update entity for the dashboard (search *Deep Space* in **Settings → Entities**, it looks like
`update.deep_space_dashboard_update`). Make an automation in **Settings → Automations & scenes → Create automation**:

- **When:** *Entity → State* of that update entity changes **to** *On* (an update is available).
- **Then do:** *Update: Install* on the same entity.

Browsers still need a reload to show the new version. Most people prefer to click **UPDATE** themselves and
read the release notes first.
</details>

---

## Optional: a wall tablet in kiosk mode

Kiosk mode hides Home Assistant's own menus so the tablet shows only the dashboard.

1. **Settings → People → Users → Add user**: e.g. *Wall Panel*, **not** an administrator.
2. Sign in on the tablet's HA app with that user and open the Deep Space dashboard.
3. Add the user name to the card config (Step 5 editor), under `type: custom:deep-space-dashboard`:
   ```yaml
         - type: custom:deep-space-dashboard
           kiosk_users: [Wall Panel]
   ```

![A separate user for the tablet](images/install/07-tablet-user.svg)

Non-admin users on a tablet get kiosk mode anyway; the **K** button at the bottom right switches it off and on.

---

## Help, something doesn't work

| Problem | What to do |
| :--- | :--- |
| *"Custom element doesn't exist: deep-space-dashboard"* | The browser still has the old page: reload with **Ctrl + F5**. Check **Settings → Dashboards → ⋮ → Resources**: there must be a line `/hacsfiles/deep-space-dashboard/deep-space-dashboard.js` (type *JavaScript module*). |
| The screen is empty / no rooms | Create floors and areas in HA and put your devices into them. |
| A card shows nothing | Its integration is missing (see the table in Step 6). |
| I don't see the ⚙ | Only HA administrators see the Admin Panel. |
| After an update nothing changed | Reload with **Ctrl + F5**; on the tablet close the HA app completely and reopen it. |

Still stuck? Open an issue: [github.com/rcmola/deep-space-dashboard/issues](https://github.com/rcmola/deep-space-dashboard/issues)
(the template asks for everything we need).

---

**Next:** draw your real floor plans for the 2D/3D views → [README → Floor plans](../README.md#floor-plans-2d--3d--3d).
