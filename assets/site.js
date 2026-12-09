/* Lantegia · teachers' copy: language switch (remembered per browser), math,
   and the tile panel on the Bases page. Everything works without it: the page
   then shows Basque and the tiles jump to their cards. */
(function () {
  var root = document.documentElement;
  var KEY = 'lantegia-lang';

  function apply(lang, store) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    var t = document.body.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    var bs = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-set-lang') === lang ? 'true' : 'false');
    if (store) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
  }
  // Pages with one block per language (Orientabideak) give the Basque copy's ids an
  // "-eu" suffix: in Basque, #anchor goes to #anchor-eu.
  function jump() {
    if (root.getAttribute('data-lang') !== 'eu' || !location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)) + '-eu');
    if (el) el.scrollIntoView();
  }
  apply(root.getAttribute('data-lang') === 'es' ? 'es' : 'eu', false);
  window.addEventListener('load', jump);
  window.addEventListener('hashchange', jump);
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-set-lang]');
    if (b) apply(b.getAttribute('data-set-lang'), true);
  });

  // pandoc --katex output (the orientaciones page): bare TeX in span.math
  if (window.katex) {
    var ms = document.querySelectorAll('span.math.inline, span.math.display');
    for (var k = 0; k < ms.length; k++) {
      try {
        window.katex.render(ms[k].textContent, ms[k], { displayMode: ms[k].classList.contains('display'), throwOnError: false });
      } catch (e) {}
    }
  }
  if (window.renderMathInElement) {
    try {
      window.renderMathInElement(document.body, {
        delimiters: [{ left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }],
        throwOnError: false
      });
    } catch (e) {}
  }

  // The changes banner (teachers/changes.yml): shown when the log has entries newer
  // than this browser's last-seen date (localStorage lantegia-seen). A first visit
  // counts entries less than `window` days old as new. The × and opening the log mark
  // everything as seen. Without storage or script the banner simply stays hidden.
  var nb = document.getElementById('nb'), nbData = document.getElementById('nb-data');
  if (nb && nbData) {
    var SEEN = 'lantegia-seen', FIRST = 'lantegia-first', D = null, seen = null, first = false;
    try { D = JSON.parse(nbData.textContent); } catch (e) {}
    try { seen = localStorage.getItem(SEEN); first = sessionStorage.getItem(FIRST) === '1'; } catch (e) {}
    if (D && D.items.length) {
      var store = function (v) { try { localStorage.setItem(SEEN, v); } catch (e) {} };
      if (!seen) {
        var cut = new Date(Date.now() - D.window * 864e5).toISOString().slice(0, 10);
        seen = '0000-00-00';
        for (var a = 0; a < D.items.length; a++) if (D.items[a].d <= cut) { seen = D.items[a].d; break; }
        first = true;
        store(seen);
        try { sessionStorage.setItem(FIRST, '1'); } catch (e) {}
      }
      var fresh = D.items.filter(function (x) { return x.d > seen; });
      var marked = document.querySelectorAll('[data-d]');
      for (var m = 0; m < marked.length; m++) if (marked[m].getAttribute('data-d') > seen) marked[m].classList.add('unseen');
      var both = function (o, n) {
        return '<span class="l-eu" lang="eu">' + o.eu.replace('{n}', n) + '</span><span class="l-es" lang="es">' + o.es.replace('{n}', n) + '</span>';
      };
      if (document.querySelector('.log')) {
        store(D.items[0].d);
      } else if (fresh.length) {
        var n = fresh.length;
        nb.querySelector('.nb-c').innerHTML = first ? (n === 1 ? both(D.first_one, n) : both(D.first_many, n))
                                                    : (n === 1 ? both(D.since_one, n) : both(D.since_many, n));
        nb.querySelector('.nb-t').innerHTML = fresh[0].h + (n > 1 ? ' <span class="more">' + both(D.more, n - 1) + '</span>' : '');
        nb.hidden = false;
        nb.querySelector('.nb-x').addEventListener('click', function () {
          store(D.items[0].d);
          nb.hidden = true;
          for (var u = 0; u < marked.length; u++) marked[u].classList.remove('unseen');
        });
      }
    }
  }

  // "How it was transformed": step tabs on a phone, and the workshop switch that
  // opens every panel of the page (remembered per browser, lantegia-workshop).
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('.stabs button');
    if (!t) return;
    var st = t.closest('details').querySelector('.stages');
    st.setAttribute('data-show', t.getAttribute('data-s'));
    var bs = t.parentNode.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-selected', bs[i] === t ? 'true' : 'false');
  });
  var ws = document.getElementById('ws');
  if (ws) {
    var setAll = function (on) {
      var ds = document.querySelectorAll('details.how');
      for (var i = 0; i < ds.length; i++) ds[i].open = on;
    };
    try { ws.checked = localStorage.getItem('lantegia-workshop') === '1'; } catch (e) {}
    if (ws.checked) setAll(true);
    ws.addEventListener('change', function () {
      setAll(ws.checked);
      try { localStorage.setItem('lantegia-workshop', ws.checked ? '1' : '0'); } catch (e) {}
    });
  }

  var pick = document.getElementById('pick');
  if (pick) {
    var tiles = document.querySelectorAll('.t[data-id]');
    function show(id, scroll) {
      var card = document.getElementById(id);
      if (!card) return;
      for (var i = 0; i < tiles.length; i++) tiles[i].classList.toggle('sel', tiles[i].getAttribute('data-id') === id);
      var c = card.cloneNode(true);
      c.removeAttribute('id');
      pick.innerHTML = '';
      pick.appendChild(c);
      var go = document.createElement('a');
      go.className = 'go';
      go.href = '#' + id;
      go.innerHTML = '<span class="l-eu" lang="eu">Zerrendan ikusi ↓</span><span class="l-es" lang="es">Ver en la lista ↓</span>';
      go.addEventListener('click', function (e) {
        e.preventDefault();
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        try { history.replaceState(null, '', '#' + id); } catch (er) {}
      });
      pick.appendChild(go);
      pick.hidden = false;
      if (scroll) pick.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    for (var i = 0; i < tiles.length; i++) {
      tiles[i].addEventListener('click', function (e) {
        e.preventDefault();
        show(this.getAttribute('data-id'), true);
      });
    }
    var first = (location.hash || '').slice(1);
    show(/^[A-D]\d\d$/.test(first) ? first : 'A06', false);
  }
})();
