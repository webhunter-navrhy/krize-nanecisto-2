// Formulář: demo režim neodesílá nic, ostrý režim posílá na endpoint ze site.json (data-endpoint).
(function () {
  document.querySelectorAll('form.formular').forEach(function (f) {
    var stav = f.querySelector('.formular-stav');
    f.addEventListener('submit', function (e) {
      var endpoint = f.getAttribute('data-endpoint');
      var demo = f.getAttribute('data-demo') === '1';
      if (f.querySelector('.past input').value) { e.preventDefault(); return; }   // robot
      if (demo || !endpoint) {
        e.preventDefault();
        stav.textContent = 'Ukázka formuláře: nic se neodesílá. Po spuštění webu bude zpráva doručena na e-mail firmy.';
        return;
      }
      e.preventDefault();
      stav.textContent = 'Odesílám…';
      fetch(endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.reset(); stav.textContent = 'Děkujeme, zpráva byla odeslána.'; })
        .catch(function () { stav.textContent = 'Odeslání se nepodařilo. Napište nám prosím e-mailem.'; });
    });
  });
})();

document.documentElement.classList.add('js');

// Burger menu
(function () {
  var b = document.querySelector('.burger'), m = document.getElementById('menu');
  if (!b || !m) return;
  function nastav(o) {
    b.setAttribute('aria-expanded', o ? 'true' : 'false');
    m.classList.toggle('otevreno', o);
    document.body.classList.toggle('menu-otevreno', o);
  }
  b.addEventListener('click', function () { nastav(b.getAttribute('aria-expanded') !== 'true'); });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) nastav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') nastav(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080) nastav(false); });
})();

// 72 hodin: posuvník po zastávkách 0, 1, 3, 12, 24, 72 h (5 stejných úseků)
(function () {
  var box = document.querySelector('[data-casovac]');
  if (!box) return;
  var H = [0, 1, 3, 12, 24, 72];
  var vstup = box.querySelector('[data-posuvnik]');
  var cas = box.querySelector('[data-cas]');
  var tl = box.querySelectorAll('[data-zastavka]');
  var etapy = box.querySelectorAll('[data-etapa]');
  var useku = H.length - 1, posledni = -1;
  function hodiny(v) {
    var u = Math.min(useku - 1, Math.floor(v / (100 / useku)));
    var t = (v - u * (100 / useku)) / (100 / useku);
    return H[u] + (H[u + 1] - H[u]) * t;
  }
  function slovo(n) { return n === 1 ? 'hodina' : (n >= 2 && n <= 4) ? 'hodiny' : 'hodin'; }
  function obnov() {
    var v = parseFloat(vstup.value), h = Math.round(hodiny(v));
    var i = 0;
    for (var k = 0; k < H.length; k++) if (H[k] <= h) i = k;
    cas.textContent = h;
    vstup.style.setProperty('--p', v + '%');
    vstup.setAttribute('aria-valuetext', h + ' ' + slovo(h) + ' od výpadku: ' + tl[i].querySelector('.zastavka-n').textContent);
    if (i === posledni) return;
    posledni = i;
    etapy.forEach(function (e, n) { e.classList.toggle('aktivni', n === i); });
    tl.forEach(function (b, n) { if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  vstup.addEventListener('input', obnov);
  tl.forEach(function (b) {
    b.addEventListener('click', function () {
      vstup.value = b.getAttribute('data-zastavka') * (100 / useku);
      obnov();
    });
  });
  obnov();
})();

// Batoh: pin na fotce ↔ položka legendy
(function () {
  var box = document.querySelector('[data-legenda]');
  if (!box) return;
  function zvyrazni(n) {
    box.querySelectorAll('[data-pin]').forEach(function (el) { el.classList.toggle('zvyrazneny', el.getAttribute('data-pin') === n); });
  }
  box.querySelectorAll('li[data-pin]').forEach(function (li) {
    var n = li.getAttribute('data-pin');
    li.addEventListener('mouseenter', function () { zvyrazni(n); });
    li.addEventListener('focus', function () { zvyrazni(n); });
    li.addEventListener('click', function () { zvyrazni(n); });
    li.addEventListener('mouseleave', function () { zvyrazni(null); });
    li.addEventListener('blur', function () { zvyrazni(null); });
  });
})();

// Záložky (kurzy): #skoly, #firmy, #urady, #skupiny
(function () {
  var z = document.querySelector('[data-zalozky]');
  if (!z) return;
  var taby = [].slice.call(z.querySelectorAll('[role="tab"]'));
  var panely = z.querySelectorAll('[role="tabpanel"]');
  function vyber(id, fokus) {
    taby.forEach(function (t) {
      var ano = t.getAttribute('aria-controls') === id;
      t.setAttribute('aria-selected', ano ? 'true' : 'false');
      t.tabIndex = ano ? 0 : -1;
      if (ano && fokus) t.focus();
    });
    panely.forEach(function (p) { p.hidden = p.id !== id; });
  }
  taby.forEach(function (t, i) {
    t.addEventListener('click', function () {
      var id = t.getAttribute('aria-controls');
      vyber(id);
      history.replaceState(null, '', '#' + id);
    });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      e.preventDefault();
      vyber(taby[(n + taby.length) % taby.length].getAttribute('aria-controls'), true);
    });
  });
  function zHashe() {
    var h = location.hash.slice(1);
    var ok = taby.some(function (t) { return t.getAttribute('aria-controls') === h; });
    vyber(ok ? h : taby[0].getAttribute('aria-controls'));
    if (ok) { var s = document.getElementById('skupiny-h') || z; s.scrollIntoView(); }
  }
  zHashe();
  window.addEventListener('hashchange', zHashe);

  // „Poptat školení pro …“ předvyplní výběr ve formuláři
  var sel = document.querySelector('[data-skupina]');
  document.querySelectorAll('[data-poptat]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!sel) return;
      var hodnota = a.getAttribute('data-poptat');
      [].forEach.call(sel.options, function (o) { if (o.value === hodnota || o.text === hodnota) sel.value = o.value; });
    });
  });
})();

// Úložiště (localStorage nemusí být dostupné)
var uloz = {
  cti: function (k, v) { try { var x = localStorage.getItem(k); return x ? JSON.parse(x) : v; } catch (e) { return v; } },
  pis: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

// Předobjednávka zavazadel
(function () {
  var kosik = document.querySelector('[data-kosik]');
  if (!kosik) return;
  var seznam = kosik.querySelector('[data-kosik-seznam]');
  var prazdny = kosik.querySelector('[data-kosik-prazdny]');
  var pole = document.querySelector('[data-kosik-pole]');
  var polozky = uloz.cti('kn-kosik', []);
  var tlacitka = document.querySelectorAll('[data-do-kosiku]');
  function vykresli() {
    seznam.innerHTML = '';
    polozky.forEach(function (p, i) {
      var li = document.createElement('li');
      var s = document.createElement('span'); s.textContent = p.nazev;
      var x = document.createElement('button');
      x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Odebrat ' + p.nazev);
      x.addEventListener('click', function () { polozky.splice(i, 1); ulozit(); });
      li.appendChild(s); li.appendChild(x); seznam.appendChild(li);
    });
    prazdny.hidden = polozky.length > 0;
    if (pole) pole.value = polozky.map(function (p) { return p.nazev; }).join(', ');
    tlacitka.forEach(function (b) {
      var v = polozky.some(function (p) { return p.id === b.getAttribute('data-do-kosiku'); });
      b.setAttribute('aria-pressed', v ? 'true' : 'false');
      b.textContent = v ? 'V předobjednávce' : 'Předobjednat';
    });
  }
  function ulozit() { uloz.pis('kn-kosik', polozky); vykresli(); }
  tlacitka.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-do-kosiku');
      if (!polozky.some(function (p) { return p.id === id; })) {
        polozky.push({ id: id, nazev: b.getAttribute('data-nazev') });
        ulozit();
      }
      document.getElementById('predobjednavka').scrollIntoView();
    });
  });
  vykresli();
})();

// Seznam na 72 hodin
(function () {
  var s = document.querySelector('[data-seznam]');
  if (!s) return;
  var boxy = s.querySelectorAll('input[type="checkbox"]');
  var stav = uloz.cti('kn-seznam', {});
  var pruh = document.querySelector('[data-seznam-pruh]');
  var hotovo = document.querySelector('[data-seznam-hotovo]');
  document.querySelector('[data-seznam-celkem]').textContent = boxy.length;
  function obnov() {
    var n = 0;
    boxy.forEach(function (b) { if (b.checked) n++; });
    hotovo.textContent = n;
    pruh.style.width = (boxy.length ? n / boxy.length * 100 : 0) + '%';
  }
  boxy.forEach(function (b) {
    b.checked = !!stav[b.getAttribute('data-klic')];
    b.addEventListener('change', function () { stav[b.getAttribute('data-klic')] = b.checked; uloz.pis('kn-seznam', stav); obnov(); });
  });
  document.querySelector('[data-seznam-reset]').addEventListener('click', function () {
    stav = {}; uloz.pis('kn-seznam', stav);
    boxy.forEach(function (b) { b.checked = false; });
    obnov();
  });
  obnov();
})();

// Filtr edukace
(function () {
  var f = document.querySelector('[data-filtr]');
  if (!f) return;
  var tl = f.querySelectorAll('button');
  var radky = document.querySelectorAll('[data-polozky] > li');
  var prazdne = document.querySelector('[data-filtr-prazdne]');
  f.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var t = b.getAttribute('data-tema'), n = 0;
    tl.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    radky.forEach(function (r) { var ok = !t || r.getAttribute('data-tema') === t; r.hidden = !ok; if (ok) n++; });
    prazdne.hidden = n > 0;
  });
})();
