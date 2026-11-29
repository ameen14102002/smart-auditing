# Smart Auditing portal assistant (Chrome / Edge extension)

Does what the portal helper does, inside your own Chrome or Edge, with nothing else to install (no Node.js, no window to keep open):
takes a client's **GSTR-1, GSTR-2B, GSTR-3B** and **TDS challans** from the GST portal, the Income Tax portal (TAN) and TRACES,
with the client's **saved login filled in**. You type the CAPTCHA (and the OTP). Nothing is filed, paid or changed.

## Add it once

1. In Smart Auditing, open a client's **GST & TDS** page › **Fetch from the portals** › *download the extension*. Unzip it.
2. Open `chrome://extensions` (Edge: `edge://extensions`), turn on **Developer mode**, click **Load unpacked**, choose the folder.
3. Reload Smart Auditing. The Fetch panel says *Smart Auditing extension on*.

## Each time

Client master › **Portal logins**: user IDs and passwords (once per client). Then **Fetch from the portals**: a portal window opens
with the login filled in; type the CAPTCHA and click Login. The extension takes each return and month, logs out, closes the window,
and Smart Auditing reads every file in. Copies are kept in `Downloads\Smart Auditing portal downloads\<client>\FY <year>\`.

## What it keeps and where

- **Passwords**: in this browser's extension storage, encrypted (AES-GCM) with a key the browser keeps and that cannot be read out.
  Never in Smart Auditing's database, never sent anywhere; filled in only on the portal's own login page. Smart Auditing sees only
  whether a password is saved. Removing the extension removes them.
- **Sessions**: before and after each run the portal's cookies in this browser are cleared, so one client's login never carries into
  the next. (This also signs you out of that portal in your other tabs.)

## For developers

`background.js` is the run (a port of `gst-fetch/runner.js`); `page.js` is copied from `gst-fetch/page.js` (built from 1Go's portal
steps) when the site is published; `portal-main.js` reads the GSTR-3B figures and keeps blob files readable; `bridge.js` is the
channel to Smart Auditing (`window.postMessage`, answered only on Smart Auditing's own site). Test against the stand-in portal:
`extension/test/portal.mjs` (https on 8443) with Chrome started with `--load-extension`, `--host-resolver-rules=MAP *.gst.gov.in 127.0.0.1:8443`,
`--ignore-certificate-errors`.
