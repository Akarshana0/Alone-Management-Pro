# Alone Management Pro V5 - Play Store Setup Guide

## Files in this package:
- index.html       — Main app (all bugs fixed)
- manifest.json    — PWA manifest (Play Store ready)
- sw.js            — Service Worker (offline support)
- icon-192.png     — App icon 192x192 PNG
- icon-512.png     — App icon 512x512 PNG
- assetlinks.json  — Digital Asset Links (needs YOUR details)
- Vue.js           — Placeholder (Vue loads from CDN + SW cache)

---

## Bugs Fixed:
1. ✅ fa-grid-2 icon → fa-house (home icon now shows correctly)
2. ✅ editWallet / editTrip / editSaving / editLoan methods were OUTSIDE Vue methods block → FIXED
3. ✅ Transaction edit form now works correctly
4. ✅ Biometric auto-triggers on lock screen if enabled
5. ✅ Biometric availability check added
6. ✅ Loan editing now works (editingLoanId tracked)
7. ✅ mounted() lifecycle hook properly placed
8. ✅ Icons changed from icon.jpg to icon-192.png / icon-512.png (PNG = Play Store compatible)
9. ✅ manifest.json: separate "any" and "maskable" icon entries, added id field, shortcuts
10. ✅ sw.js: skip non-GET requests, proper cache versioning

---

## Play Store (TWA) Setup:

### Step 1: Host the app
Host all files on HTTPS. The assetlinks.json must be at:
  https://yourdomain.com/.well-known/assetlinks.json

### Step 2: Fill in assetlinks.json
Replace the placeholders:
  - "YOUR.PACKAGE.NAME"  → Your Android package name (e.g., com.yourdomain.alonemgt)
  - "YOUR:SHA256:CERT:FINGERPRINT:HERE"  → Your signing certificate SHA-256 fingerprint

To get SHA-256 fingerprint:
  keytool -list -v -keystore your-keystore.jks -alias your-alias

### Step 3: Use Bubblewrap or PWABuilder
  npx @bubblewrap/cli init --manifest=https://yourdomain.com/manifest.json
  npx @bubblewrap/cli build

### Step 4: Verify Digital Asset Links
  https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://yourdomain.com&relation=delegate_permission/common.handle_all_urls

---

## Biometric Notes:
- Fingerprint/Face Unlock uses WebAuthn (W3C standard)
- Works on Android Chrome 70+ and Samsung Internet
- Must be enabled from Settings → Security → Biometric Unlock
- First-time setup registers the biometric credential

---

## Default PIN: 1234
