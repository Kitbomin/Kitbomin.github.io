/* 원본 Processing 코드 뷰어 — 각 탭 아래에 수업 때 직접 작성한 .pde 소스를 보여줌.
   src/*.pde 는 Algorithm2026 저장소에서 그대로 복사한 파일(줄바꿈만 LF로 통일). */
(function () {
  var REPO = 'https://github.com/Kitbomin/Algorithm2026/blob/main/';

  // note: 웹 버전과 다른 점을 짧게 알려 줌 (아래 '포팅하면서 고친 것'과 같은 내용)
  var SOURCES = {
    sort: [
      { f: 'selection_sorting_by_method.pde', path: 'homework/selection_sorting_by_method.pde', label: '선택 정렬', algo: 'selection' },
      { f: 'bubble_selection.pde', path: 'homework/bubble_selection.pde', label: '버블 정렬', algo: 'bubble' },
      { f: 'insertion_sorting.pde', path: 'homework/insertion_sorting.pde', label: '삽입 정렬', algo: 'insertion' },
      { f: 'merge_sorting.pde', path: 'homework/merge_sorting.pde', label: '병합 정렬', algo: 'merge' },
      { f: 'quick_sorting.pde', path: 'homework/quick_sorting.pde', label: '퀵 정렬', algo: 'quick' },
      { f: 'heap_sort.pde', path: 'homework/heap_sort.pde', label: '힙 정렬', algo: 'heap',
        note: '파일 이름과 달리 선택 정렬로 구현되어 있어, 위 시각화에서는 힙 정렬을 새로 구현했습니다.' },
      { f: 'SortAnimation.pde', path: 'SortAnimation/SortAnimation.pde', label: '정렬 애니메이션',
        note: '퀵 정렬이 주석 처리되어 있고 병합 단계가 기록되지 않아, 위 시각화에서는 모든 비교·쓰기를 프레임으로 기록합니다.' },
      { f: 'Array.pde', path: 'SortAnimation/Array.pde', label: 'Array 클래스' }
    ],
    bst: [
      { f: 'BinarySearchTree.pde', path: 'B-Tree/BinarySearchTree.pde', label: '이진 탐색 트리',
        note: '전위·후위 순회 분기가 비어 있어, 위 시각화에서 세 가지 순회를 모두 구현했습니다.' }
    ],
    dp: [
      { f: 'PebbleSumAlgorithm.pde', path: 'homework/PebbleSumAlgorithm.pde', label: '조약돌 놓기',
        note: "패턴에 '위+아래'가 빠져 있어, 위 시각화는 교재 정의의 4패턴을 사용합니다." },
      { f: 'MatrixPath.pde', path: 'DynamicProgrammingExam/MatrixPath/MatrixPath.pde', label: '행렬 경로',
        note: '메모 없는 재귀(지수 시간)라서, 위 시각화는 표를 채우는 O(n²) 상향식 DP로 바꿨습니다.' },
      { f: 'fibo_golden_ratio.pde', path: 'homework/fibo_golden_ratio.pde', label: '피보나치 · 황금비' }
    ],
    graph: [
      { f: 'bfs_dfs.pde', path: 'graph/bfs_dfs/bfs_dfs.pde', label: 'BFS · DFS' },
      { f: 'MinimumSpanningTree_Kruskal_s.pde', path: 'graph/MinimumSpanningTree_Kruskal_s/MinimumSpanningTree_Kruskal_s.pde', label: 'Kruskal MST' }
    ],
    stack: [
      { f: 'infix_to_postfix_calculator.pde', path: 'graph/infix_to_postfix_calculator/infix_to_postfix_calculator.pde', label: '중위 → 후위 계산기',
        note: '잘못된 식이 들어오면 빈 스택에서 pop() 하다 멈추므로, 위 계산기는 입력을 먼저 검사합니다.' }
    ]
  };

  // ---- 간단한 Processing(Java) 하이라이터 ----
  var KW = 'if else for while do switch case default break continue return new class extends implements static final void public private protected this super null true false try catch throw import interface boolean int float double long char byte short String var'.split(' ');
  var TYPES = 'ArrayList HashMap IntList StringList PVector Integer Float Character Stack Queue LinkedList Deque ArrayDeque List Map Collections Arrays PriorityQueue Comparator Math'.split(' ');
  var KWSET = {}, TYSET = {};
  KW.forEach(function (k) { KWSET[k] = 1; });
  TYPES.forEach(function (k) { TYSET[k] = 1; });
  var RE = /(\/\*[\s\S]*?(?:\*\/|$))|(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?[fFlL]?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)/g;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function tokenize(src) {
    var out = [], last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      if (m.index > last) out.push([null, src.slice(last, m.index)]);
      var cls = null, w = m[0];
      if (m[1] || m[2]) cls = 'c';
      else if (m[3]) cls = 's';
      else if (m[4]) cls = 'n';
      else if (m[5]) cls = KWSET[w] ? 'k' : TYSET[w] ? 't' : 'f';
      else if (m[6]) cls = KWSET[w] ? 'k' : TYSET[w] || /^[A-Z]/.test(w) ? 't' : null;
      out.push([cls, w]);
      last = RE.lastIndex;
    }
    if (last < src.length) out.push([null, src.slice(last)]);
    return out;
  }

  // 토큰을 줄 단위로 나눠 각 줄을 <span class="ln"> 로 감쌈 (여러 줄 주석도 줄마다 닫고 다시 엶)
  function highlight(src) {
    var lines = [''];
    tokenize(src).forEach(function (t) {
      t[1].split('\n').forEach(function (part, i) {
        if (i > 0) lines.push('');
        if (part) lines[lines.length - 1] += t[0] ? '<span class="tk-' + t[0] + '">' + esc(part) + '</span>' : esc(part);
      });
    });
    if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
    return lines.map(function (l) { return '<span class="ln">' + (l || ' ') + '</span>'; }).join('');
  }

  var cache = {};
  function load(f) {
    if (!cache[f]) {
      cache[f] = fetch('src/' + f).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
      cache[f].catch(function () { delete cache[f]; });
    }
    return cache[f];
  }

  function build(tab, list) {
    var panel = document.getElementById('panel-' + tab);
    if (!panel) return null;
    var box = document.createElement('section');
    box.className = 'card src-card';
    box.innerHTML =
      '<div class="src-head">' +
        '<h3>내가 작성한 원본 코드 <span class="muted">Processing</span></h3>' +
        '<div class="src-actions">' +
          '<button type="button" class="btn small src-copy">복사</button>' +
          '<a class="btn small src-gh" target="_blank" rel="noopener">GitHub에서 보기 ↗</a>' +
        '</div>' +
      '</div>' +
      (list.length > 1 ? '<div class="seg-ctl src-files" role="group" aria-label="소스 파일">' +
        list.map(function (s, i) {
          return '<button type="button" data-i="' + i + '" aria-pressed="false">' + esc(s.label) + '</button>';
        }).join('') + '</div>' : '') +
      '<p class="src-meta"><code class="src-name"></code> <span class="src-lines"></span></p>' +
      '<p class="src-note" hidden></p>' +
      '<pre class="code" tabindex="0"><code></code></pre>' +
      '<button type="button" class="btn small src-more" hidden>전체 펼치기</button>';
    panel.appendChild(box);

    var q = function (sel) { return box.querySelector(sel); };
    var pre = q('pre.code'), code = q('pre code'), more = q('.src-more');
    var cur = -1, text = '';

    function show(i) {
      if (i === cur) return;
      cur = i;
      var s = list[i];
      box.querySelectorAll('.src-files button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i); });
      q('.src-name').textContent = s.path;
      q('.src-gh').href = REPO + s.path;
      var note = q('.src-note');
      note.hidden = !s.note;
      note.textContent = s.note ? '참고 · ' + s.note : '';
      q('.src-lines').textContent = '';
      code.innerHTML = '<span class="ln muted">불러오는 중…</span>';
      text = '';
      load(s.f).then(function (src) {
        if (cur !== i) return;
        text = src;
        code.innerHTML = highlight(src);
        var n = src.replace(/\n$/, '').split('\n').length;
        q('.src-lines').textContent = '· ' + n + '줄';
        pre.classList.remove('open');
        pre.scrollTop = 0;
        more.hidden = n <= 28;
        more.textContent = '전체 펼치기';
      }, function () {
        if (cur !== i) return;
        code.innerHTML = '<span class="ln">코드를 불러오지 못했습니다. GitHub에서 확인해 주세요.</span>';
        more.hidden = true;
      });
    }

    box.querySelectorAll('.src-files button').forEach(function (b) {
      b.addEventListener('click', function () { show(+b.dataset.i); });
    });
    more.addEventListener('click', function () {
      var open = pre.classList.toggle('open');
      more.textContent = open ? '접기' : '전체 펼치기';
      if (!open) box.scrollIntoView({ block: 'nearest' });
    });
    q('.src-copy').addEventListener('click', function () {
      var btn = this;
      if (!text || !navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = '복사됨 ✓';
        setTimeout(function () { btn.textContent = '복사'; }, 1400);
      });
    });

    show(0);
    return { show: show, list: list };
  }

  var viewers = {};
  Object.keys(SOURCES).forEach(function (tab) { viewers[tab] = build(tab, SOURCES[tab]); });

  // 정렬 탭: 위에서 고른 알고리즘의 원본 파일로 따라 바뀜
  window.addEventListener('sortalgo', function (e) {
    var v = viewers.sort;
    if (!v) return;
    for (var i = 0; i < v.list.length; i++) if (v.list[i].algo === e.detail) return v.show(i);
  });

  window.algoHighlight = highlight; // 점검용
})();
