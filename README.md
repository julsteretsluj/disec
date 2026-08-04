# DISEC — SEAMUN I 2027

Committee microsite for the **Disarmament and International Security Committee** at [SEAMUN I](https://seamun.com) (January 16–17, 2027).

Matches the look of [seamun.com](https://seamun.com) and sibling portals (`unhrc.seamun.com`, `unodc.seamun.com`, `unsc.seamun.com`, `presscorps.seamun.com`, `ecosoc.seamun.com`), with a DISEC navy accent.

## Contents

- Agenda topics, 20 country allocations, Group 1 schedule (with UNHRC & Press Corps)
- Placeholders for RoP, position paper portal, and chair report
- Committee wheel + drag-gun-into-trash access gate (same flow as other SEAMUN committee sites)
- Links to official forms on seamun.com

## Local preview

```bash
python3 -m http.server 8778
```

Open `http://localhost:8778`. Use the wheel → Continue into DISEC → drag the gun into the trash (or Skip) to enter the site.

## Deploy

Static site for Netlify / GitHub Pages. `netlify.toml` publishes the repo root. Point `disec.seamun.com` at this site.
