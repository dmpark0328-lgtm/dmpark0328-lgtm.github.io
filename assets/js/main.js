// 이 파일이 없어도 내용은 모두 보입니다. 움직임과 편의 기능만 더합니다.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // ---------- 좁은 화면에서 메뉴 열고 닫기 ----------
  (function () {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('nav');
    if (!toggle || !nav) return;
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (event) { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') setOpen(false); });
  })();

  // ---------- 스크롤에 반응하는 것: 머리글 그림자, 읽은 만큼 차는 선, 맨 위로 버튼 ----------
  var onScroll = []; // 아래 구역에서 스크롤마다 부를 함수를 더 넣습니다
  (function () {
    var header = document.querySelector('.site-header');
    var fab = document.querySelector('.fab');
    var bar = null;
    if (header) {
      bar = document.createElement('span');
      bar.className = 'scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      header.appendChild(bar);
    }
    if (fab) fab.classList.add('is-ready');

    var waiting = false;
    function update() {
      waiting = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      if (fab) fab.classList.toggle('is-scrolled', y > 480);
      for (var i = 0; i < onScroll.length; i++) onScroll[i](y, max);
    }
    function request() {
      if (waiting) return;
      waiting = true;
      window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    update();

    // '#top' 링크는 주소를 바꾸지 않고 맨 위로 올립니다
    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('a[href="#top"]');
      if (!link) return;
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  })();

  // ---------- 지금 읽는 구역을 메뉴에 표시 (홈 화면) ----------
  (function () {
    if (!hasIO) return;
    var links = document.querySelectorAll('.nav a[href^="#"]');
    if (!links.length) return;
    var order = [];
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
      var current = null;
      order.forEach(function (id) { if (visible[id]) current = id; });
      each(links, function (link) {
        if (link.getAttribute('href') === '#' + current) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    each(links, function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = id && document.getElementById(id);
      if (!section) return;
      order.push(id);
      spy.observe(section);
    });
  })();

  // 여기부터는 움직임입니다. 움직임 줄이기를 켠 사람에게는 아무것도 하지 않습니다.
  if (reduce || !hasIO) return;

  var viewH = window.innerHeight;
  function belowFold(el) { return el.getBoundingClientRect().top > viewH * 0.92; }

  // ---------- 마우스를 따라가는 빛과 기울기 (마우스가 있는 기기만) ----------
  (function () {
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    var last = null;
    var frame = 0;
    function apply() {
      frame = 0;
      var e = last;
      var target = e && e.target;
      if (!target || !target.closest) return;
      var rect;

      var hero = target.closest('.hero, .case-hero');
      if (hero) {
        rect = hero.getBoundingClientRect();
        hero.style.setProperty('--px', (clamp((e.clientX - rect.left) / rect.width, 0, 1) * 2 - 1).toFixed(3));
        hero.style.setProperty('--py', (clamp((e.clientY - rect.top) / rect.height, 0, 1) * 2 - 1).toFixed(3));
      }
      var dark = target.closest('.section.dark, .contact.dark, .case-foot.dark');
      if (dark) {
        rect = dark.getBoundingClientRect();
        dark.style.setProperty('--gx', Math.round(e.clientX - rect.left) + 'px');
        dark.style.setProperty('--gy', Math.round(e.clientY - rect.top) + 'px');
      }
      var card = target.closest('.case-card, .insight, .rule, .flow-step');
      if (card) {
        rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        card.style.setProperty('--mx', Math.round(x) + 'px');
        card.style.setProperty('--my', Math.round(y) + 'px');
        card.style.setProperty('--rx', ((x / rect.width - 0.5) * 6).toFixed(2));
        card.style.setProperty('--ry', ((0.5 - y / rect.height) * 6).toFixed(2));
      }
    }
    document.addEventListener('pointermove', function (event) {
      last = event;
      if (!frame) frame = window.requestAnimationFrame(apply);
    }, { passive: true });
  })();

  // ---------- 글을 낱말 단위로 감싸기 ----------
  // <br>과 안쪽 span은 그대로 두고, 글자만 낱말별 span으로 바꿉니다. 감싼 낱말 수를 돌려줍니다.
  function splitWords(root, className, withInner) {
    var count = 0;
    function walk(node) {
      each(Array.prototype.slice.call(node.childNodes), function (kid) {
        if (kid.nodeType === 3) {
          var parts = kid.nodeValue.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var word = document.createElement('span');
            word.className = className;
            if (withInner) {
              var inner = document.createElement('span');
              inner.textContent = part;
              inner.style.setProperty('--w', Math.min(count, 14));
              word.appendChild(inner);
            } else {
              word.textContent = part;
            }
            count++;
            frag.appendChild(word);
          });
          node.replaceChild(frag, kid);
        } else if (kid.nodeType === 1 && kid.tagName !== 'BR') {
          walk(kid);
        }
      });
    }
    walk(root);
    return count;
  }

  // ---------- 숫자 세기 ----------
  function runCount(node, from, to, format, delay) {
    var started = null;
    var duration = 1300;
    node.nodeValue = format(from);
    function frame(now) {
      if (started === null) started = now;
      var p = Math.min(1, (now - started) / duration);
      node.nodeValue = format(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) window.requestAnimationFrame(frame);
    }
    window.setTimeout(function () { window.requestAnimationFrame(frame); }, delay || 0);
  }
  // 요소 바로 아래의 글자 조각에서 셀 수 있는 숫자를 찾습니다.
  // "110" → 0부터, "48 → 110" → 48부터, "→ 16" → 앞 숫자부터. 5보다 작은 수와 "v1 → v20" 같은 글은 건드리지 않습니다.
  function findCounts(el) {
    var jobs = [];
    var previous = null;
    each(el.childNodes, function (node) {
      if (node.nodeType !== 3) return;
      var text = node.nodeValue;
      var m;
      if ((m = /^(\s*)(\+?)([\d,]+)(%?\s*)$/.exec(text))) {
        var n = parseInt(m[3].replace(/,/g, ''), 10);
        previous = n;
        if (n >= 5) jobs.push(makeJob(node, 0, n, m[1] + m[2], m[4], m[3].indexOf(',') > -1));
      } else if ((m = /^(\s*)([\d,]+)(\s*→\s*)([\d,]+)(\s*)$/.exec(text))) {
        var a = parseInt(m[2].replace(/,/g, ''), 10);
        var b = parseInt(m[4].replace(/,/g, ''), 10);
        previous = b;
        if (b >= 5) jobs.push(makeJob(node, a, b, m[1] + m[2] + m[3], m[5], m[4].indexOf(',') > -1));
      } else if ((m = /^(\s*→\s*)([\d,]+)(\s*)$/.exec(text))) {
        var c = parseInt(m[2].replace(/,/g, ''), 10);
        if (c >= 5) jobs.push(makeJob(node, previous || 0, c, m[1], m[3], m[2].indexOf(',') > -1));
        previous = c;
      }
    });
    return jobs;
  }
  function makeJob(node, from, to, before, after, commas) {
    return {
      node: node, from: from, to: to,
      format: function (v) { return before + (commas ? v.toLocaleString('en-US') : String(v)) + after; }
    };
  }
  function countElement(el, delay) {
    findCounts(el).forEach(function (job) { runCount(job.node, job.from, job.to, job.format, delay); });
  }

  // ---------- 1) 화면에 들어올 때 나타나기: 처음 화면 아래에 있는 것만 숨겼다가 보여 줍니다 ----------
  var KINDS = [
    ['words', '.chapter-title, .section-title'],
    ['pop', '.insight, .case-card, .rule, .flow-step, .flow-hub, .principle, .fact, .file, .point, .shot, .snap, .chart-card, .schedule, .jobs-panel'],
    ['left', '.career-row, .work-row, .step, .checks li, .tools > div, .grown-item'],
    ['up', '.eyebrow, .section-head > p, .sub-title, .lede, .evo-step, .closing, .contact h2, .contact p, .status, .fine, .split .big, .split p, .menu-list li, .tag-list li, .next-case, .bridge, .bigpic-head, .bigpic-goals li, .contact-way']
  ];

  var revealer = new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      revealer.unobserve(el);
      el.style.setProperty('--i', Math.min(order++, 6));
      el.classList.add('is-in');
      // 끝나면 표시를 지워 원래 스타일(호버 등)로 돌려놓습니다
      window.setTimeout(function () {
        el.removeAttribute('data-reveal');
        el.classList.remove('is-in');
        el.style.removeProperty('--i');
      }, 1800 + (el._words || 0) * 60);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

  KINDS.forEach(function (pair) {
    var kind = pair[0];
    each(document.querySelectorAll(pair[1]), function (el) {
      if (el.hasAttribute('data-reveal')) return;
      if (el.closest('.hero, .case-hero, .site-header, .fab, .path')) return;
      if (el.parentElement && el.parentElement.closest('[data-reveal]')) return;
      if (!belowFold(el)) return;
      if (kind === 'words') el._words = Math.min(splitWords(el, 'w', true), 14);
      el.setAttribute('data-reveal', kind);
      revealer.observe(el);
    });
  });

  // ---------- 2) 막대 그래프, 시간표, 커리어 계단: 보이기 시작하면 한 번만 재생 ----------
  var player = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      player.unobserve(el);
      el.classList.add('is-in');
      if (el.getAttribute('data-anim') === 'bars') {
        each(el.querySelectorAll('.bar-value'), function (value, index) { countElement(value, index * 130 + 300); });
      }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });

  each(document.querySelectorAll('.bars'), function (el) {
    if (!belowFold(el)) return;
    el.setAttribute('data-anim', 'bars');
    player.observe(el);
  });
  each(document.querySelectorAll('.lanes'), function (el) {
    if (!belowFold(el) && el.offsetParent !== null) return;
    each(el.querySelectorAll('.run'), function (run) {
      var t = parseFloat(run.style.getPropertyValue('--t')) || 0;
      run.style.setProperty('--d', Math.round(t * 11) + 'ms');
    });
    el.setAttribute('data-anim', 'dots');
    player.observe(el);
  });
  each(document.querySelectorAll('.path'), function (el) {
    if (!belowFold(el)) return;
    el.setAttribute('data-anim', 'path');
    player.observe(el);
  });

  // ---------- 3) 숫자 세기: 첫 화면 숫자와 본문 곳곳의 숫자 ----------
  var counter = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      counter.unobserve(el);
      countElement(el, el.closest('.hero, .case-hero') ? 500 : 0);
    });
  }, { threshold: 0.6 });
  each(document.querySelectorAll('[data-count], .fact b, .grown-num, .job-group h4 b'), function (el) {
    if (!findCounts(el).length) return;
    counter.observe(el);
  });

  // ---------- 4) 인용문: 스크롤한 만큼 낱말이 밝아집니다 ----------
  each(document.querySelectorAll('.pullquote'), function (quote) {
    if (!belowFold(quote)) return;
    var total = splitWords(quote, 'q', false);
    if (!total) return;
    var words = quote.querySelectorAll('.q');
    var lit = -1;
    quote.classList.add('is-scrub');
    function paint(y, max) {
      var rect = quote.getBoundingClientRect();
      var h = window.innerHeight;
      var p = clamp((h * 0.86 - rect.top) / (h * 0.5), 0, 1);
      if (max > 0 && y >= max - 2) p = 1; // 더 내려갈 수 없으면 모두 밝힙니다
      var n = Math.round(p * total);
      if (n === lit) return;
      lit = n;
      each(words, function (word, index) { word.classList.toggle('is-lit', index < n); });
    }
    onScroll.push(paint);
    paint(window.pageYOffset || 0, document.documentElement.scrollHeight - window.innerHeight);
  });
})();
