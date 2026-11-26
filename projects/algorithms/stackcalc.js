// 스택 계산기 — 원본 infix_to_postfix_calculator.pde 의 규칙을 그대로 따른다.
//   우선순위: * / = 2, + - = 1 / 같은 우선순위는 왼쪽부터(스택 top 의 우선순위가 크거나 같으면 pop)
//   나눗셈은 Java int 나눗셈과 같이 0 방향으로 버림
// 원본은 잘못된 식에서 예외로 멈췄으므로, 웹 버전은 오류를 찾아 안내한다.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var PREC = { '+': 1, '-': 1, '*': 2, '/': 2 };
  var SHOW = { '*': '×', '/': '÷', '-': '−' };
  var show = function (t) { return SHOW[t] || t; };

  // 순수 함수: 식 → { postfix, result, steps1, steps2 } 또는 { error }
  function compute(expr) {
    var tokens = [], m, re = /\s*(\d+|[()+\-*/×÷]|\S)/g;
    while ((m = re.exec(expr)) !== null) {
      var t = m[1].replace('×', '*').replace('÷', '/');
      if (!/^(\d+|[()+\-*/])$/.test(t)) return { error: '사용할 수 없는 문자 "' + m[1] + '" — 정수, 괄호, + − × ÷ 만 쓸 수 있습니다.' };
      tokens.push(t);
    }
    if (!tokens.length) return { error: '식을 입력하세요.' };

    // 문법 점검: 숫자/닫는 괄호 뒤에는 연산자·닫는 괄호, 그 외에는 숫자·여는 괄호가 와야 함
    var expectOperand = true, depth = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (expectOperand) {
        if (/^\d+$/.test(tk)) expectOperand = false;
        else if (tk === '(') depth++;
        else if (tk === '-' ) return { error: (i + 1) + '번째 토큰 "−": 음수는 지원하지 않습니다. (0 − 3)처럼 입력하세요.' };
        else return { error: (i + 1) + '번째 토큰 "' + show(tk) + '" 앞에 피연산자가 없습니다.' };
      } else {
        if (PREC[tk]) expectOperand = true;
        else if (tk === ')') { if (--depth < 0) return { error: '닫는 괄호가 여는 괄호보다 많습니다.' }; }
        else return { error: (i + 1) + '번째 토큰 "' + show(tk) + '" 앞에 연산자가 필요합니다.' };
      }
    }
    if (expectOperand) return { error: '식이 연산자로 끝났습니다.' };
    if (depth > 0) return { error: '여는 괄호 ' + depth + '개가 닫히지 않았습니다.' };

    // ① Shunting-yard (원본 infixToPostfix 와 같은 규칙)
    var stack = [], out = [], steps1 = [];
    var log1 = function (tok, act) { steps1.push({ tok: tok, act: act, stack: stack.slice(), out: out.slice() }); };
    tokens.forEach(function (tk) {
      if (/^\d+$/.test(tk)) { out.push(tk); log1(tk, '숫자 → 출력'); }
      else if (tk === '(') { stack.push(tk); log1(tk, '여는 괄호 → push'); }
      else if (tk === ')') {
        var popped = [];
        while (stack.length && stack[stack.length - 1] !== '(') { var o = stack.pop(); out.push(o); popped.push(show(o)); }
        stack.pop();
        log1(tk, (popped.length ? popped.join(' ') + ' 출력, ' : '') + '여는 괄호까지 pop');
      } else {
        var moved = [];
        while (stack.length && stack[stack.length - 1] !== '(' && PREC[stack[stack.length - 1]] >= PREC[tk]) {
          var op = stack.pop(); out.push(op); moved.push(show(op));
        }
        stack.push(tk);
        log1(tk, (moved.length ? '우선순위 ≥ 인 ' + moved.join(' ') + ' 출력 후 ' : '') + show(tk) + ' push');
      }
    });
    if (stack.length) {
      var rest = [];
      while (stack.length) { var r = stack.pop(); out.push(r); rest.push(show(r)); }
      log1('끝', '남은 ' + rest.join(' ') + ' 모두 출력');
    }

    // ② 후위식 계산 (원본 evalPostfix)
    var st = [], steps2 = [];
    for (var j = 0; j < out.length; j++) {
      var t2 = out[j];
      if (/^\d+$/.test(t2)) { st.push(parseInt(t2, 10)); steps2.push({ tok: t2, act: 'push', stack: st.slice() }); continue; }
      var b = st.pop(), a = st.pop(), v;
      if (t2 === '/' && b === 0) return { error: a + ' ÷ 0 — 0으로 나눌 수 없습니다.', postfix: out };
      v = t2 === '+' ? a + b : t2 === '-' ? a - b : t2 === '*' ? a * b : Math.trunc(a / b);
      st.push(v);
      steps2.push({ tok: t2, act: a + ' ' + show(t2) + ' ' + b + ' = ' + v, stack: st.slice() });
    }
    return { postfix: out, result: st[0], steps1: steps1, steps2: steps2 };
  }
  window.stackCalcCompute = compute; // 테스트용

  var current = compute($('calcExpr').value);

  function build() {
    if (current.error) return [{ error: current.error }];
    var frames = [{ p1: 0, p2: 0, msg: '토큰을 왼쪽부터 하나씩 읽습니다.' }];
    current.steps1.forEach(function (s, i) { frames.push({ p1: i + 1, p2: 0, msg: '"' + show(s.tok) + '": ' + s.act }); });
    current.steps2.forEach(function (s, i) { frames.push({ p1: current.steps1.length, p2: i + 1, msg: '"' + show(s.tok) + '": ' + s.act }); });
    frames.push({ p1: current.steps1.length, p2: current.steps2.length, msg: '스택에 남은 하나의 값 ' + current.result + ' 이(가) 결과입니다.', done: true });
    return frames;
  }

  var chips = function (arr) { return arr.length ? arr.map(function (x) { return '<span>' + esc(show(String(x))) + '</span>'; }).join('') : '<em>비어 있음</em>'; };

  function render(f, idx, len) {
    if (f.error) {
      $('calcPostfix').textContent = current.postfix ? current.postfix.map(show).join(' ') : '-';
      $('calcResult').textContent = '오류';
      $('calcT1').innerHTML = ''; $('calcT2').innerHTML = '';
      $('calcMsg').innerHTML = '<span class="err">' + esc(f.error) + '</span>';
      $('calcInfo').textContent = '';
      return;
    }
    $('calcPostfix').textContent = current.postfix.map(show).join(' ');
    $('calcResult').textContent = f.done ? current.result : '…';
    $('calcT1').innerHTML = '<tr><th>토큰</th><th>동작</th><th>스택</th><th>출력</th></tr>' +
      current.steps1.map(function (s, i) {
        return '<tr class="' + (i < f.p1 ? '' : 'later') + (i === f.p1 - 1 && f.p2 === 0 ? ' cur' : '') + '"><td>' + esc(show(s.tok)) + '</td><td class="act">' + esc(s.act) + '</td><td><div class="ds">' + chips(s.stack) + '</div></td><td class="mono">' + esc(s.out.map(show).join(' ')) + '</td></tr>';
      }).join('');
    $('calcT2').innerHTML = '<tr><th>토큰</th><th>동작</th><th>스택</th></tr>' +
      current.steps2.map(function (s, i) {
        return '<tr class="' + (i < f.p2 ? '' : 'later') + (i === f.p2 - 1 ? ' cur' : '') + '"><td>' + esc(show(s.tok)) + '</td><td class="act">' + esc(s.act) + '</td><td><div class="ds">' + chips(s.stack) + '</div></td></tr>';
      }).join('');
    $('calcMsg').textContent = f.msg;
    $('calcInfo').textContent = '단계 ' + idx + '/' + (len - 1);
  }

  var stepper = makeStepper({ prev: 'calcPrev', next: 'calcNext', play: 'calcPlay', delay: 650 }, build, render);
  var run = function () { current = compute($('calcExpr').value); stepper.reset(); };
  $('calcRun').addEventListener('click', run);
  $('calcExpr').addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
  stepper.reset();
})();
