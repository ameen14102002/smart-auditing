/* Smart Auditing portal helper: the clients' portal logins, kept on this computer only (as 1Go keeps them, src/portal.js Logins).
   - Where: %LOCALAPPDATA%\Smart Auditing portal helper\portal-logins.json (outside the helper's folder, so a new helper keeps them).
   - Passwords are encrypted with Windows' own protection for this Windows user (DPAPI, CurrentUser: the same protection 1Go gets
     from Electron's safeStorage). The password goes to PowerShell on standard input, never on a command line.
     If Windows cannot encrypt, no password is saved (the person types it on the portal), never kept readable.
   - Nothing here is sent anywhere: the list Smart Auditing sees has the user IDs and whether a password is saved, never a password.
     The runner gives a password only to the portal's own login page (https, exact host) in the run's browser window. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const KINDS = ['gst', 'it', 'ittan', 'traces'];
const TAN_RE = /^[A-Z]{4}[0-9]{5}[A-Z]$/;
const base = () => process.env.SA_LOGINS_DIR || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), '.config'), 'Smart Auditing portal helper');
export const loginsFile = () => path.join(base(), 'portal-logins.json');

/* DPAPI through PowerShell (Windows). SA_LOGINS_TEST=1 (tests only, never on a real computer) uses a reversible stand-in. */
const PS_PROTECT = "Add-Type -AssemblyName System.Security;$b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim());[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect($b,$null,'CurrentUser'))";
const PS_UNPROTECT = "Add-Type -AssemblyName System.Security;$b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim());[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Unprotect($b,$null,'CurrentUser'))";
const ps = (script, input) => execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], { input, encoding: 'utf8', windowsHide: true, timeout: 20000 }).trim();
const TEST = () => process.env.SA_LOGINS_TEST === '1';
function protect(plain) {
  const b64 = Buffer.from(plain, 'utf8').toString('base64');
  if (TEST()) return 't:' + Buffer.from(b64).reverse().toString('base64');
  return 'e:' + ps(PS_PROTECT, b64);
}
function unprotect(box) {
  if (box.startsWith('t:') && TEST()) return Buffer.from(Buffer.from(box.slice(2), 'base64').reverse().toString(), 'base64').toString('utf8');
  if (!box.startsWith('e:')) return '';
  return Buffer.from(ps(PS_UNPROTECT, box.slice(2)), 'base64').toString('utf8');
}
let canEnc = null;
export function canEncrypt() {
  if (TEST()) return true;
  if (canEnc != null) return canEnc;
  if (process.platform !== 'win32') return (canEnc = false);
  try { canEnc = unprotect(protect('check')) === 'check'; } catch (e) { canEnc = false; }
  return canEnc;
}

function read() { try { const j = JSON.parse(fs.readFileSync(loginsFile(), 'utf8')); return j && j.cos ? j : { v: 1, cos: {} }; } catch (e) { return { v: 1, cos: {} }; } }
function write(j) { fs.mkdirSync(base(), { recursive: true }); const f = loginsFile(), t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(j, null, 1), { mode: 0o600 }); fs.renameSync(t, f); }
const key = c => String(c || '').trim().slice(0, 80);

/* what Smart Auditing may see: user IDs, TAN, and whether a password is saved */
export function list(client) {
  const c = read().cos[key(client)] || {}, out = {};
  for (const k of KINDS) { const r = c[k]; out[k] = r ? { user: r.u || '', saved: !!r.p, extra: r.x || {} } : { user: '', saved: false, extra: {} }; }
  return { logins: out, encrypt: canEncrypt() };
}
export function set(client, o) {
  const co = key(client); if (!co) throw new Error('No client.');
  o = o || {}; const kind = String(o.kind || ''); if (!KINDS.includes(kind)) throw new Error('Unknown portal.');
  const j = read(), c = j.cos[co] = j.cos[co] || {}, r = c[kind] = c[kind] || {};
  if (o.name) c._name = String(o.name).slice(0, 120);
  r.u = String(o.user || '').trim().slice(0, 80);
  if (o.tan != null) { const tan = String(o.tan).toUpperCase().replace(/\s+/g, ''); if (tan && !TAN_RE.test(tan)) throw new Error('That TAN does not look right (for example CHEA12345B).'); r.x = tan ? { tan } : {}; }
  if (typeof o.pass === 'string' && o.pass !== '') {
    if (!canEncrypt()) throw new Error('Windows could not protect the password on this computer, so it was not saved. Type it on the portal yourself.');
    r.p = protect(o.pass.slice(0, 200));
  }
  if (o.clearPass) delete r.p;
  if (!r.u && !r.p && !(r.x && r.x.tan)) delete c[kind];
  if (!KINDS.some(k => c[k])) delete j.cos[co];
  write(j); return list(co);
}
export function removeClient(client) { const j = read(); delete j.cos[key(client)]; write(j); return true; }
/* for the run only: the login of one portal, with the password decrypted */
export function secret(client, kind) {
  const r = (read().cos[key(client)] || {})[kind]; if (!r) return null;
  let pass = ''; if (r.p) { try { pass = unprotect(r.p); } catch (e) { pass = ''; } }
  return { user: r.u || '', pass, extra: r.x || {} };
}
