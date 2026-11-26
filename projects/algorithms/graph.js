// 그래프 — 원본 bfs_dfs.pde / MinimumSpanningTree_Kruskal_s.pde 의 예시 그래프와 규칙을 그대로 따르고,
// 콘솔 출력만 하던 과정을 단계별 시각화로 옮겼다.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var NS = 'http://www.w3.org/2000/svg';

  // 단계 재생 공용 (stackcalc.js 에서도 사용)
  window.makeStepper = function (ids, build, render) {
    var s = { frames: [], idx: 0, timer: null };
    var stop = function () { if (s.timer) clearInterval(s.timer); s.timer = null; $(ids.play).textContent = '▶ 재생'; };
    var show = function () { render(s.frames[s.idx], s.idx, s.frames.length); };
    s.reset = function () { stop(); s.frames = build(); s.idx = 0; show(); };
    s.stop = stop;
    $(ids.prev).addEventListener('click', function () { stop(); s.idx = Math.max(0, s.idx - 1); show(); });
    $(ids.next).addEventListener('click', function () { stop(); s.idx = Math.min(s.frames.length - 1, s.idx + 1); show(); });
    $(ids.play).addEventListener('click', function () {
      if (s.timer) return stop();
      if (s.idx >= s.frames.length - 1) s.idx = 0;
      $(ids.play).textContent = '❚❚ 정지';
      s.timer = setInterval(function () {
        if (s.idx >= s.frames.length - 1) return stop();
        s.idx++; show();
      }, ids.delay || 700);
    });
    return s;
  };

  function svgEl(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  // ================= BFS / DFS =================
  // bfs_dfs.pde 와 같은 무방향 그래프 (정점 7개)
  var TV_N = 7;
  var TV_EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 6]];
  var TV_POS = [[200, 40], [115, 120], [285, 120], [60, 205], [170, 205], [285, 205], [170, 280]];
  var adj = [];
  for (var i = 0; i < TV_N; i++) adj.push([]);
  TV_EDGES.forEach(function (e) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); });
  adj.forEach(function (a) { a.sort(function (x, y) { return x - y; }); }); // 원본: 결정적 순회를 위해 정렬

  var tvAlgo = 'bfs', tvStart = 0;

  function buildTraversal() {
    var frames = [], order = [], visited = [], ds = [], tree = [];
    var snap = function (o) {
      frames.push({ cur: o.cur, order: order.slice(), visited: visited.slice(), ds: ds.slice(), tree: tree.slice(), look: o.look, msg: o.msg });
    };
    if (tvAlgo === 'bfs') {
      visited[tvStart] = true; ds.push(tvStart);
      snap({ cur: -1, msg: '시작 정점 ' + tvStart + ' 을(를) 방문 표시하고 큐에 넣음' });
      while (ds.length) {
        var cur = ds.shift(); order.push(cur);
        snap({ cur: cur, msg: '큐에서 ' + cur + ' 꺼내 방문 → 인접 정점 ' + adj[cur].join(', ') + ' 확인' });
        adj[cur].forEach(function (nx) {
          if (!visited[nx]) {
            visited[nx] = true; ds.push(nx); tree.push(cur + '-' + nx);
            snap({ cur: cur, look: nx, msg: nx + ' 은(는) 처음 보는 정점 → 방문 표시 후 큐 뒤에 추가' });
          }
        });
      }
    } else if (tvAlgo === 'dfs') {
      // 스택에는 (정점, 그 정점을 넣은 정점) 을 함께 보관 — 같은 정점이 여러 번 들어갈 수 있으므로
      // 실제로 꺼내 방문할 때의 "넣은 정점" 이 탐색 트리의 부모가 된다
      var from = []; ds.push(tvStart); from.push(null);
      snap({ cur: -1, msg: '시작 정점 ' + tvStart + ' 을(를) 스택에 넣음' });
      while (ds.length) {
        var c = ds.pop(), p = from.pop();
        if (visited[c]) { snap({ cur: -1, look: c, msg: c + ' 은(는) 이미 방문함 → 건너뜀' }); continue; }
        visited[c] = true; order.push(c);
        if (p != null) tree.push(p + '-' + c);
        // 원본과 같이 인접 정점을 역순으로 push 해야 작은 번호부터 방문
        for (var k = adj[c].length - 1; k >= 0; k--) {
          var n = adj[c][k];
          if (!visited[n]) { ds.push(n); from.push(c); }
        }
        snap({ cur: c, msg: '스택에서 ' + c + ' 꺼내 방문 → 미방문 인접 정점을 역순으로 push' });
      }
    } else {
      // 재귀 DFS — 호출 스택을 그대로 보여 준다
      var go = function (cur, from) {
        visited[cur] = true; order.push(cur); ds.push(cur);
        if (from != null) tree.push(from + '-' + cur);
        snap({ cur: cur, msg: 'dfs(' + cur + ') 호출 → 방문' });
        adj[cur].forEach(function (nx) {
          if (!visited[nx]) go(nx, cur);
        });
        ds.pop();
        snap({ cur: ds.length ? ds[ds.length - 1] : -1, msg: 'dfs(' + cur + ') 종료 → 호출한 곳으로 돌아감' });
      };
      go(tvStart, null);
    }
    snap({ cur: -1, msg: '탐색 완료 · 방문 순서 ' + order.join(' → ') });
    return frames;
  }

  function renderTraversal(f, idx, len) {
    var svg = $('tvSvg');
    svg.innerHTML = '';
    TV_EDGES.forEach(function (e) {
      var used = f.tree.indexOf(e[0] + '-' + e[1]) !== -1 || f.tree.indexOf(e[1] + '-' + e[0]) !== -1;
      svg.appendChild(svgEl('line', { x1: TV_POS[e[0]][0], y1: TV_POS[e[0]][1], x2: TV_POS[e[1]][0], y2: TV_POS[e[1]][1], class: 'g-edge' + (used ? ' on' : '') }));
    });
    for (var v = 0; v < TV_N; v++) {
      var cls = 'g-node' + (v === f.cur ? ' cur' : f.order.indexOf(v) !== -1 ? ' done' : f.visited[v] || f.ds.indexOf(v) !== -1 ? ' seen' : '') + (v === f.look ? ' look' : '') + (v === tvStart ? ' start' : '');
      var g = svgEl('g', { class: cls, 'data-v': v, tabindex: 0, role: 'button', 'aria-label': '정점 ' + v + ' 을 시작점으로' });
      g.appendChild(svgEl('circle', { cx: TV_POS[v][0], cy: TV_POS[v][1], r: 18 }));
      g.appendChild(svgEl('text', { x: TV_POS[v][0], y: TV_POS[v][1] + 5 }, v));
      var rank = f.order.indexOf(v);
      if (rank !== -1) {
        g.appendChild(svgEl('circle', { cx: TV_POS[v][0] + 16, cy: TV_POS[v][1] - 16, r: 9, class: 'badge' }));
        g.appendChild(svgEl('text', { x: TV_POS[v][0] + 16, y: TV_POS[v][1] - 12, class: 'badge-t' }, rank + 1));
      }
      svg.appendChild(g);
    }
    $('tvDsLabel').textContent = tvAlgo === 'bfs' ? '큐 (앞 → 뒤)' : tvAlgo === 'dfs' ? '스택 (아래 → 위)' : '호출 스택';
    $('tvDs').innerHTML = f.ds.length ? f.ds.map(function (x) { return '<span>' + (tvAlgo === 'dfsr' ? 'dfs(' + x + ')' : x) + '</span>'; }).join('') : '<em>비어 있음</em>';
    $('tvOrder').innerHTML = f.order.map(function (x) { return '<span>' + x + '</span>'; }).join('') || '<em>-</em>';
    $('tvMsg').textContent = f.msg;
    $('tvInfo').textContent = '단계 ' + idx + '/' + (len - 1) + ' · 시작 ' + tvStart;
  }

  var tv = makeStepper({ prev: 'tvPrev', next: 'tvNext', play: 'tvPlay' }, buildTraversal, renderTraversal);
  document.querySelectorAll('#tvAlgo button').forEach(function (b) {
    b.addEventListener('click', function () {
      tvAlgo = b.dataset.a;
      document.querySelectorAll('#tvAlgo button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      tv.reset();
    });
  });
  var pickStart = function (e) {
    var g = e.target.closest && e.target.closest('.g-node');
    if (!g) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    tvStart = +g.getAttribute('data-v');
    tv.reset();
  };
  $('tvSvg').addEventListener('click', pickStart);
  $('tvSvg').addEventListener('keydown', pickStart);
  tv.reset();

  // ================= Kruskal =================
  // MinimumSpanningTree_Kruskal_s.pde 의 예시 그래프 (정점 6개, 간선 9개)
  var KR_N = 6;
  var KR_POS = [[50, 150], [145, 55], [145, 245], [265, 150], [370, 245], [370, 55]];
  var KR_BASE = [[0, 1, 4], [0, 2, 4], [1, 2, 2], [1, 3, 5], [2, 3, 5], [2, 4, 11], [3, 4, 9], [3, 5, 7], [4, 5, 1]];
  var krEdges = KR_BASE.map(function (e) { return e.slice(); });
  var COLORS = ['var(--spk0)', 'var(--spk1)', 'var(--spk2)', 'var(--spk3)', '#0ea5e9', '#a855f7'];

  function buildKruskal() {
    // 원본: 가중치 오름차순 정렬(안정 정렬) → Union-Find 로 사이클이면 건너뜀, n-1 개가 되면 종료
    var sorted = krEdges.map(function (e, i) { return { u: e[0], v: e[1], w: e[2], id: i }; })
      .sort(function (a, b) { return a.w - b.w; });
    var parent = [], rank = [], frames = [], status = {}, total = 0, picked = 0;
    for (var i = 0; i < KR_N; i++) { parent[i] = i; rank[i] = 0; }
    var find = function (x) { return parent[x] === x ? x : (parent[x] = find(parent[x])); };
    var snap = function (o) {
      var comp = [];
      for (var k = 0; k < KR_N; k++) comp.push(find(k));
      frames.push({ sorted: sorted, status: Object.assign({}, status), cur: o.cur, comp: comp, total: total, msg: o.msg });
    };
    snap({ cur: -1, msg: '간선 ' + sorted.length + '개를 가중치 순으로 정렬. 처음에는 정점마다 자기 자신이 집합의 대표' });
    for (var j = 0; j < sorted.length; j++) {
      var e = sorted[j], ra = find(e.u), rb = find(e.v);
      if (ra === rb) {
        status[e.id] = 'skip';
        snap({ cur: e.id, msg: '(' + e.u + '−' + e.v + ', w=' + e.w + ') 두 정점이 이미 같은 집합 → 사이클이 생기므로 건너뜀' });
        continue;
      }
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else { parent[rb] = ra; rank[ra]++; }
      status[e.id] = 'pick'; total += e.w; picked++;
      snap({ cur: e.id, msg: '(' + e.u + '−' + e.v + ', w=' + e.w + ') 선택 → 두 집합을 합침 · 누적 가중치 ' + total });
      if (picked === KR_N - 1) break;
    }
    snap({ cur: -1, msg: '간선 ' + picked + '개(정점 수 − 1)를 모두 골라 종료 · 최소 신장 트리 가중치 합 ' + total });
    return frames;
  }

  function renderKruskal(f, idx, len) {
    var svg = $('krSvg');
    svg.innerHTML = '';
    var colorOf = {}, next = 0;
    f.comp.forEach(function (r) { if (colorOf[r] == null) colorOf[r] = COLORS[next++ % COLORS.length]; });
    krEdges.forEach(function (e, i) {
      var st = f.status[i], a = KR_POS[e[0]], b = KR_POS[e[1]];
      svg.appendChild(svgEl('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'g-edge w' + (st === 'pick' ? ' on' : st === 'skip' ? ' skip' : '') + (i === f.cur ? ' cur' : '') }));
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      svg.appendChild(svgEl('rect', { x: mx - 11, y: my - 10, width: 22, height: 18, rx: 4, class: 'w-bg' + (i === f.cur ? ' cur' : '') }));
      svg.appendChild(svgEl('text', { x: mx, y: my + 4, class: 'w-t' }, e[2]));
    });
    for (var v = 0; v < KR_N; v++) {
      var g = svgEl('g', { class: 'g-node' });
      var c = svgEl('circle', { cx: KR_POS[v][0], cy: KR_POS[v][1], r: 18 });
      c.style.stroke = colorOf[f.comp[v]];
      c.style.strokeWidth = 4;
      g.appendChild(c);
      g.appendChild(svgEl('text', { x: KR_POS[v][0], y: KR_POS[v][1] + 5 }, v));
      svg.appendChild(g);
    }
    var label = { pick: '선택', skip: '사이클 · 제외' };
    $('krTable').innerHTML = '<tr><th>순서</th><th>간선</th><th>가중치</th><th>결과</th></tr>' +
      f.sorted.map(function (e, n) {
        var st = f.status[e.id];
        return '<tr class="' + (st || '') + (e.id === f.cur ? ' cur' : '') + '"><td>' + (n + 1) + '</td><td>' + e.u + ' − ' + e.v + '</td><td>' + e.w + '</td><td>' + (label[st] || '') + '</td></tr>';
      }).join('');
    $('krMsg').textContent = f.msg;
    $('krInfo').textContent = '단계 ' + idx + '/' + (len - 1) + ' · 합 ' + f.total;
  }

  var kr = makeStepper({ prev: 'krPrev', next: 'krNext', play: 'krPlay', delay: 900 }, buildKruskal, renderKruskal);
  $('krNew').addEventListener('click', function () {
    krEdges = KR_BASE.map(function (e) { return [e[0], e[1], 1 + Math.floor(Math.random() * 12)]; });
    kr.reset();
  });
  kr.reset();
})();
