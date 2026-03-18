# Proof-of-Concept Goal

## Goal

Demonstrate a seamless handover from online to offline map functionality. The app behaves like a real-world mobile map: it starts with a live online basemap, lets the user download a region, and then serves that region entirely from local storage — no network required.

## User Journey

1. **App opens** — the map displays an online basemap (raster or vector tiles from a CDN).
2. **User selects a region** — a UI control lets the user define an area to download.
3. **Download starts** — the app fetches tiles for that region and shows download progress in the UI.
4. **Handover** — once the download completes, the map switches to the locally stored PMTiles data for that region.
5. **Offline use** — the app works fully offline from that point; no network requests are made for map tiles.

## Target Platform

The offline feature must work primarily on **mobile devices** (iOS/Android via Capacitor). Mobile platforms impose significant constraints:

- **No exposed file system** — apps cannot write to arbitrary paths; storage must go through platform-sanctioned APIs (e.g. Capacitor Filesystem, IndexedDB, or the browser's Origin Private File System).
- **Limited storage quotas** — the OS may evict data under storage pressure; the approach must be robust to this or communicate it clearly.
- **No native PMTiles server** — the app cannot rely on a sidecar process; tile serving must happen entirely within the WebView.

These constraints rule out solutions that depend on direct file-system access or a local HTTP server, and favour in-process approaches such as Service Workers or Capacitor plugins.

## Success Criteria

- **Visual continuity** — the tile style looks consistent before and after the handover; no jarring visual jump.
- **No blank map** — during the transition from online to offline tiles, the map remains visible at all times.
- **Clear UI feedback** — download progress is communicated clearly (e.g. progress bar or percentage).
- **Persistent offline mode** — after an app restart the map continues to use the local tiles without requiring a re-download.
- **Mobile-compatible storage** — tile data is stored using APIs available on iOS and Android, without requiring file-system access.
