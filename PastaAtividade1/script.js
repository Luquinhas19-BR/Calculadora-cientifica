/* =========================================================
   CALC/86 — motor de expressões
   Parser recursivo (recursive-descent) — sem eval().
   Suporta: + - * / % ^ ( ) ! , funções trigonométricas
   (diretas e inversas), logaritmos, raiz, exponencial,
   constantes pi/e, multiplicação implícita (ex.: 2(3+4), 3pi).
   ========================================================= */

const FUNCTIONS = ['asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'ln', 'log', 'sqrt', 'cbrt', 'exp', 'abs'];
const CONSTANTS = { pi: Math.PI, e: Math.E };

class CalcError extends Error {}

function tokenize(input) {
  const src = input.replace(/\s+/g, '');
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/[0-9.]/.test(c)) {
      let j = i + 1;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const raw = src.slice(i, j);
      if ((raw.match(/\./g) || []).length > 1) throw new CalcError('número inválido');
      tokens.push({ type: 'num', value: parseFloat(raw) });
      i = j;
    } else if (/[a-zA-Z]/.test(c)) {
      let j = i + 1;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      tokens.push({ type: 'ident', value: src.slice(i, j) });
      i = j;
    } else if ('+-*/^%!(),'.includes(c)) {
      tokens.push({ type: 'op', value: c });
      i++;
    } else {
      throw new CalcError(`caractere não reconhecido: "${c}"`);
    }
  }
  return tokens;
}

class Parser {
  constructor(tokens, angleMode) {
    this.tokens = tokens;
    this.pos = 0;
    this.angleMode = angleMode; // 'deg' | 'rad'
  }
  peek() { return this.tokens[this.pos]; }
  next() { return this.tokens[this.pos++]; }
  expectOp(v) {
    const t = this.next();
    if (!t || t.type !== 'op' || t.value !== v) throw new CalcError(`esperado "${v}"`);
  }
  atExprStart() {
    const t = this.peek();
    if (!t) return false;
    if (t.type === 'num') return true;
    if (t.type === 'ident') return true;
    if (t.type === 'op' && (t.value === '(' || t.value === '-' || t.value === '+')) return true;
    return false;
  }

  parseExpression() {
    let v = this.parseTerm();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.next();
        const rhs = this.parseTerm();
        v = t.value === '+' ? v + rhs : v - rhs;
      } else break;
    }
    return v;
  }

  parseTerm() {
    let v = this.parseUnary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && (t.value === '*' || t.value === '/' || t.value === '%')) {
        this.next();
        const rhs = this.parseUnary();
        if (t.value === '*') v = v * rhs;
        else if (t.value === '/') {
          if (rhs === 0) throw new CalcError('divisão por zero');
          v = v / rhs;
        } else {
          if (rhs === 0) throw new CalcError('módulo por zero');
          v = v % rhs;
        }
      } else if (this.atExprStart() && !(t && t.type === 'op' && (t.value === '+' || t.value === '-'))) {
        // multiplicação implícita, ex.: 2(3+4), 3pi, 2sin(1)
        const rhs = this.parseUnary();
        v = v * rhs;
      } else break;
    }
    return v;
  }

  // potência tem precedência maior que o menos unário à esquerda,
  // então -2^2 deve valer -(2^2) = -4, não (-2)^2.
  parsePower() {
    const base = this.parsePostfix();
    const t = this.peek();
    if (t && t.type === 'op' && t.value === '^') {
      this.next();
      const exp = this.parseUnary(); // lado direito pode ter seu próprio sinal, ex.: 2^-2
      return Math.pow(base, exp);
    }
    return base;
  }

  parseUnary() {
    let sign = 1;
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && t.value === '-') { this.next(); sign = -sign; }
      else if (t && t.type === 'op' && t.value === '+') { this.next(); }
      else break;
    }
    return sign * this.parsePower();
  }

  parsePostfix() {
    let v = this.parsePrimary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && t.value === '!') {
        this.next();
        v = factorial(v);
      } else break;
    }
    return v;
  }

  parsePrimary() {
    const t = this.next();
    if (!t) throw new CalcError('expressão incompleta');

    if (t.type === 'num') return t.value;

    if (t.type === 'op' && t.value === '(') {
      const v = this.parseExpression();
      this.expectOp(')');
      return v;
    }

    if (t.type === 'ident') {
      const name = t.value.toLowerCase();

      if (FUNCTIONS.includes(name)) {
        this.expectOp('(');
        const arg = this.parseExpression();
        this.expectOp(')');
        return this.applyFunction(name, arg);
      }
      if (name in CONSTANTS) return CONSTANTS[name];
      throw new CalcError(`identificador desconhecido: "${t.value}"`);
    }

    throw new CalcError('token inesperado');
  }

  applyFunction(name, x) {
    const toRad = (v) => (this.angleMode === 'deg' ? (v * Math.PI) / 180 : v);
    const fromRad = (v) => (this.angleMode === 'deg' ? (v * 180) / Math.PI : v);
    switch (name) {
      case 'sin': return Math.sin(toRad(x));
      case 'cos': return Math.cos(toRad(x));
      case 'tan': return Math.tan(toRad(x));
      case 'asin':
        if (x < -1 || x > 1) throw new CalcError('asin fora do domínio [-1,1]');
        return fromRad(Math.asin(x));
      case 'acos':
        if (x < -1 || x > 1) throw new CalcError('acos fora do domínio [-1,1]');
        return fromRad(Math.acos(x));
      case 'atan': return fromRad(Math.atan(x));
      case 'ln':
        if (x <= 0) throw new CalcError('ln definido apenas para x > 0');
        return Math.log(x);
      case 'log':
        if (x <= 0) throw new CalcError('log definido apenas para x > 0');
        return Math.log10(x);
      case 'sqrt':
        if (x < 0) throw new CalcError('raiz de número negativo');
        return Math.sqrt(x);
      case 'cbrt': return Math.cbrt(x);
      case 'exp': return Math.exp(x);
      case 'abs': return Math.abs(x);
      default: throw new CalcError(`função desconhecida: ${name}`);
    }
  }
}

function factorial(n) {
  if (Math.abs(n - Math.round(n)) > 1e-9) throw new CalcError('n! definido apenas para inteiros');
  n = Math.round(n);
  if (n < 0) throw new CalcError('n! definido apenas para inteiros não negativos');
  if (n > 170) throw new CalcError('resultado excede a precisão numérica');
  let r = 1;
  for (let k = 2; k <= n; k++) r *= k;
  return r;
}

function evaluateExpression(str, angleMode) {
  if (!str || !str.trim()) throw new CalcError('nada para calcular');
  const tokens = tokenize(str);
  const parser = new Parser(tokens, angleMode);
  const result = parser.parseExpression();
  if (parser.pos !== tokens.length) throw new CalcError('expressão malformada');
  if (typeof result !== 'number' || Number.isNaN(result)) throw new CalcError('resultado indefinido');
  if (!Number.isFinite(result)) throw new CalcError('resultado fora da faixa representável');
  return result;
}

function formatNumber(n) {
  if (Object.is(n, -0)) n = 0;
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return n.toString();
  const abs = Math.abs(n);
  if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) return n.toExponential(6).replace('e+', 'e');
  let s = parseFloat(n.toPrecision(12)).toString();
  return s;
}

/* =========================================================
   UI — estado e ligação de eventos
   ========================================================= */
(function () {
  const exprLine = document.getElementById('exprLine');
  const resultLine = document.getElementById('resultLine');
  const errorLine = document.getElementById('errorLine');
  const tapeEntries = document.getElementById('tapeEntries');
  const tapeScroll = document.getElementById('tapeScroll');
  const memIndicator = document.getElementById('memIndicator');
  const angleSwitch = document.getElementById('angleSwitch');
  const clearTapeBtn = document.getElementById('clearTape');

  let expr = '';
  let angleMode = 'deg';
  let memory = null;
  let justEvaluated = false;
  let lastGoodResult = 0;

  function displayExpr() {
    exprLine.textContent = expr.length ? expr : '0';
  }

  function livePreview() {
    if (!expr.trim()) {
      resultLine.textContent = '0';
      errorLine.textContent = '';
      return;
    }
    try {
      const v = evaluateExpression(expr, angleMode);
      resultLine.textContent = formatNumber(v);
      lastGoodResult = v;
      errorLine.textContent = '';
      resultLine.style.opacity = '1';
    } catch (e) {
      // expressão ainda incompleta: mantém a última prévia válida, meio apagada
      resultLine.style.opacity = '0.4';
    }
  }

  function renderTapeEmptyState() {
    if (tapeEntries.children.length === 0) {
      const li = document.createElement('li');
      li.className = 'tape__empty';
      li.textContent = 'nenhum cálculo ainda — a fita registra cada operação.';
      tapeEntries.appendChild(li);
    }
  }

  function pushTape(exprStr, resultStr) {
    const empty = tapeEntries.querySelector('.tape__empty');
    if (empty) empty.remove();
    const li = document.createElement('li');
    li.className = 'tape__entry';
    li.innerHTML = `<span class="expr"></span><span class="res"></span>`;
    li.querySelector('.expr').textContent = exprStr;
    li.querySelector('.res').textContent = '= ' + resultStr;
    tapeEntries.appendChild(li);
    tapeScroll.scrollTop = tapeScroll.scrollHeight;
  }

  renderTapeEmptyState();
  displayExpr();
  livePreview();

  function insertText(str) {
    if (justEvaluated) {
      expr = '';
      justEvaluated = false;
    }
    expr += str;
    displayExpr();
    livePreview();
  }

  function insertOperatorAfterResult(str) {
    // se acabou de calcular e o usuário aperta um operador, continua a partir do resultado
    if (justEvaluated) {
      expr = formatNumber(lastGoodResult);
      justEvaluated = false;
    }
    expr += str;
    displayExpr();
    livePreview();
  }

  function doEquals() {
    if (!expr.trim()) return;
    try {
      const v = evaluateExpression(expr, angleMode);
      const resultStr = formatNumber(v);
      pushTape(expr, resultStr);
      resultLine.style.opacity = '1';
      resultLine.textContent = resultStr;
      errorLine.textContent = '';
      lastGoodResult = v;
      expr = resultStr;
      exprLine.textContent = resultStr;
      justEvaluated = true;
    } catch (e) {
      errorLine.textContent = e instanceof CalcError ? e.message : 'expressão inválida';
    }
  }

  function doClear() {
    expr = '';
    justEvaluated = false;
    errorLine.textContent = '';
    displayExpr();
    livePreview();
  }

  function doDelete() {
    if (justEvaluated) { doClear(); return; }
    expr = expr.slice(0, -1);
    errorLine.textContent = '';
    displayExpr();
    livePreview();
  }

  function updateMemIndicator() {
    memIndicator.classList.toggle('is-active', memory !== null);
  }

  function doMemory(action) {
    switch (action) {
      case 'mc':
        memory = null;
        break;
      case 'mr':
        if (memory !== null) insertText(formatNumber(memory));
        break;
      case 'mplus':
        memory = (memory ?? 0) + lastGoodResult;
        break;
      case 'mminus':
        memory = (memory ?? 0) - lastGoodResult;
        break;
    }
    updateMemIndicator();
  }

  // ---- ligação dos botões ----
  document.querySelectorAll('.key').forEach((btn) => {
    btn.addEventListener('click', () => {
      const num = btn.dataset.num;
      const op = btn.dataset.op;
      const insert = btn.dataset.insert;
      const cst = btn.dataset.const;
      const action = btn.dataset.action;

      if (num !== undefined) insertText(num);
      else if (insert !== undefined) insertText(insert);
      else if (cst !== undefined) insertText(cst);
      else if (op !== undefined) {
        if (['+', '-', '*', '/', '^', '%'].includes(op)) insertOperatorAfterResult(op);
        else insertText(op); // ( ) !
      } else if (action !== undefined) {
        if (action === 'equals') doEquals();
        else if (action === 'clear') doClear();
        else if (action === 'del') doDelete();
        else doMemory(action);
      }
    });
  });

  clearTapeBtn.addEventListener('click', () => {
    tapeEntries.innerHTML = '';
    renderTapeEmptyState();
  });

  angleSwitch.addEventListener('click', () => {
    const isRad = angleSwitch.getAttribute('aria-pressed') === 'true';
    angleSwitch.setAttribute('aria-pressed', String(!isRad));
    angleMode = !isRad ? 'rad' : 'deg';
    livePreview();
  });

  // ---- teclado físico ----
  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (/^[0-9.]$/.test(k)) { insertText(k); return; }
    if (['+', '-', '*', '/', '^', '%', '(', ')', '!'].includes(k)) {
      if (['+', '-', '*', '/', '^', '%'].includes(k)) insertOperatorAfterResult(k);
      else insertText(k);
      ev.preventDefault();
      return;
    }
    if (k === 'Enter' || k === '=') { ev.preventDefault(); doEquals(); return; }
    if (k === 'Backspace') { doDelete(); return; }
    if (k === 'Escape') { doClear(); return; }
  });
})();