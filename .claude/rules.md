# Project Rules

## UI Verification

Always verify UI changes using the Playwright MCP after completing a task:

1. Navigate: use `mcp__plugin_playwright_playwright__browser_navigate` to open the app
2. Wait: use `mcp__plugin_playwright_playwright__browser_wait_for` with `time: 8` to allow map tiles to load
3. Screenshot: use `mcp__plugin_playwright_playwright__browser_take_screenshot` to confirm the result

**Note:** `agent-browser` does not capture WebGL canvas content (MapLibre tiles) in screenshots — use Playwright MCP instead.
