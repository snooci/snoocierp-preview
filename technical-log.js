/* The test log is static. Use the prototype's field order and SHA-256 serialisation.
   The original records and test accounts are not needed to inspect these six links. */
(() => {
  'use strict';
  const root = document.getElementById('pr-events');
  const check = document.getElementById('pr-verify');
  const status = document.getElementById('pr-verdict');
  if (!root || !check || !status || !window.crypto?.subtle || !window.TextEncoder) return;
  const encode = new TextEncoder();
  const fingerprint = async data => {
    const bytes = await crypto.subtle.digest('SHA-256', encode.encode(JSON.stringify(data)));
    return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
  };
  async function checkLog() {
    const rows = Array.from(root.tBodies[0].rows);
    if (rows.length !== 6) return false;
    let previous = '0'.repeat(64);
    for (const row of rows) {
      const {type, by, contentHash, prevHash, hash} = row.dataset;
      const at = row.querySelector('time').dateTime;
      const visitId = row.querySelector('th').textContent.trim();
      const [left, right] = row.querySelectorAll('code');
      if (prevHash !== previous ||
          left.textContent !== prevHash.slice(0, 8) ||
          right.textContent !== hash.slice(0, 8) ||
          await fingerprint({type, by, at, contentHash, visitId, prevHash}) !== hash) return false;
      previous = hash;
    }
    return true;
  }
  check.closest('.pr-validation').hidden = false;
  check.addEventListener('click', async () => {
    if (check.hasAttribute('aria-busy')) return;
    check.setAttribute('aria-busy','true');
    status.textContent = 'Checking…';
    try {
      const ok = await checkLog();
      status.dataset.outcome = ok ? 'match' : 'mismatch';
      status.textContent = ok
        ? 'All six fingerprints match. The first entry starts the log and the next five link to it in order.'
        : 'The entries don’t match. Check the order and fingerprints.';
    } catch {
      delete status.dataset.outcome;
      status.textContent = 'Your browser couldn’t finish this check. The six entries are still available above.';
    } finally {
      check.removeAttribute('aria-busy');
    }
  });
})();
