(function () {
  function digitsOf(v) {
    return String(v || '').replace(/\D/g, '').split('');
  }
  function normDate(d) {
    const s = String(d || '').trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
  }
  function computeFromDomOrStorage() {
    const keys = Object.keys(localStorage);
    const resultKeys = keys.filter(k => /result|res_/i.test(k));
    const predKeys = keys.filter(k => /pred|guess|lock|out/i.test(k));

    let results = [];
    for (const k of resultKeys) {
      try {
        const val = JSON.parse(localStorage.getItem(k));
        if (val && typeof val === 'object') {
          Object.entries(val).forEach(([dk, dv]) => {
            const num = typeof dv === 'string' ? dv : dv?.result || dv?.value;
            if (/^\d{3}$/.test(String(num || '').trim())) {
              results.push({ key: dk, date: normDate(dv?.date || dk), num: String(num).trim() });
            }
          });
        }
      } catch (_) {}
    }

    const activeDate = normDate(
      document.querySelector('[data-active-date]')?.textContent ||
      Array.from(document.querySelectorAll('button,div,span'))
        .map(el => el.textContent?.trim())
        .find(t => /^\d{2}-\d{2}-\d{4}$/.test(t || '')) ||
      '27-12-2026'
    );

    const dayResults = results.filter(r => r.date === activeDate);
    let singleHits = 0, doubleHits = 0, boxHits = 0, pairHits = 0, miss23 = 0;

    const predBlob = predKeys.map(k => localStorage.getItem(k) || '').join(' ');
    const predDigits = new Set(digitsOf(predBlob));

    for (const r of dayResults) {
      const d = r.num.split('');
      if (d.some(x => predDigits.has(x))) singleHits++;
      if (d[0] === d[1] || d[1] === d[2] || d[0] === d[2]) doubleHits++;
      const pairs = [d[0]+d[1], d[1]+d[2], d[0]+d[2], d[1]+d[0], d[2]+d[1], d[2]+d[0]];
      if (pairs.some(p => predBlob.includes(p))) {
        pairHits++;
        miss23++;
      }
    }

    const total = dayResults.length;
    const cards = Array.from(document.querySelectorAll('div,span,p,strong,h2,h3'));
    const setStat = (label, value) => {
      const el = cards.find(n => n.childElementCount === 0 && n.textContent?.trim() === label);
      if (el && el.nextElementSibling) el.nextElementSibling.textContent = String(value);
    };

    if (total > 0) {
      const totalEl = cards.find(n => n.textContent?.includes('மொத்த பதிவு கணக்கு'));
      const numEl = totalEl?.parentElement?.querySelector('div,span,strong,h2,h3');
      if (numEl && /^\d+$/.test(numEl.textContent?.trim() || '')) numEl.textContent = String(total);
      setStat('Single', singleHits);
      setStat('Double', doubleHits);
      setStat('3D Box', boxHits);
      setStat('Pair/D20', pairHits);
      setStat('2/3 Miss', miss23);
    }
  }

  const run = () => setTimeout(computeFromDomOrStorage, 250);
  window.addEventListener('load', run);
  document.addEventListener('click', run, true);
})();
