# Proof-of-Concept Goal

## Goal

Demonstrate a seamless handover from online to offline map functionality. The app behaves like a real-world mobile map: it starts with a live online basemap, lets the user download a region, and then serves that region entirely from local storage — no network required.

## User Journey

1. **App opens** — the map displays an online basemap (raster or vector tiles from a CDN).
2. **User selects a region** — a UI control lets the user define an area to download.
3. **Download starts** — the app fetches tiles for that region and shows download progress in the UI.
4. **Handover** — once the download completes, the map switches to the locally stored PMTiles data for that region.
5. **Offline use** — the app works fully offline from that point; no network requests are made for map tiles.

## Success Criteria

- **Visual continuity** — the tile style looks consistent before and after the handover; no jarring visual jump.
- **No blank map** — during the transition from online to offline tiles, the map remains visible at all times.
- **Clear UI feedback** — download progress is communicated clearly (e.g. progress bar or percentage).
- **Persistent offline mode** — after an app restart the map continues to use the local tiles without requiring a re-download.
