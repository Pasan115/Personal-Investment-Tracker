# MyShare Ledger — Personal Investment Tracker

A private, frontend-only tracker for Colombo Stock Exchange (CSE) investments. It uses a local `investment-data.json` file: no server, database, account, or data transmission is involved.

## Run locally

```powershell
npm install
npm run dev
```

Open the address Vite displays. Use a Chromium-based desktop browser (Chrome or Edge) for the best persistent-file experience.

## CSE market prices

When the app opens a portfolio, it checks the CSE feed immediately, even if saved prices exist. While the app remains open, prices refresh every five minutes and when you return to the browser tab; **Check now** requests an immediate update. The status bar shows when the last request succeeded. The local Vite server proxies this request because CSE rejects direct browser cross-origin requests; restart `npm run dev` after pulling these changes. New prices are saved with a timestamp in your JSON file. If the latest traded price has not changed, the displayed value stays the same; manual prices remain available if a quote is unavailable.

## Data storage

On first launch, create `investment-data.json` or open an existing valid file. Every confirmed transaction attempts to save directly to that selected file using the File System Access API. The selected file handle is safely remembered in the browser's IndexedDB, so Chrome and Edge reconnect and reread it after a refresh when permission remains granted. Import/export JSON remains available as a portable fallback.

If a browser permission is revoked, the file is renamed or moved, or the app runs in a private window, choose **Open existing file** once more. The app stores only the file connection—not a copy of your financial data.

The app intentionally never deletes confirmed transactions. Sales use FIFO cost allocation, and market prices are entered manually and recorded as a price history.

## Checks

```powershell
npm run build
npm test
```
