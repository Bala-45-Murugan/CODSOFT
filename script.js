const displayEl = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const buttons = document.querySelectorAll('.btn');

let display = '0';
let expression = '';
let operator = null;
let firstOperand = null;
let waitingForSecond = false;
let justEvaluated = false;

function updateDisplay() {
  displayEl.textContent = display;
  expressionEl.textContent = expression;

  if (display.length > 9) {
    displayEl.style.fontSize = '22px';
  } else if (display.length > 6) {
    displayEl.style.fontSize = '28px';
  } else {
    displayEl.style.fontSize = '36px';
  }
}

function isOperator(val) {
  return ['÷', '×', '−', '+'].includes(val);
}

function calculate(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b !== 0 ? a / b : NaN;
    default: return b;
  }
}

function formatResult(n) {
  if (isNaN(n)) return 'Error';
  if (!isFinite(n)) return '∞';
  const str = String(n);
  if (str.length > 12) {
    return parseFloat(n.toPrecision(9)).toString();
  }
  return str;
}

function handleButton(val) {
  if (val === 'C') {
    display = '0';
    expression = '';
    operator = null;
    firstOperand = null;
    waitingForSecond = false;
    justEvaluated = false;
    updateDisplay();
    return;
  }

  if (val === '+/-') {
    const n = parseFloat(display);
    if (!isNaN(n)) {
      display = String(n * -1);
      updateDisplay();
    }
    return;
  }

  if (val === '%') {
    const n = parseFloat(display);
    if (!isNaN(n)) {
      display = String(n / 100);
      updateDisplay();
    }
    return;
  }

  if (val === '⌫') {
    if (display.length <= 1) {
      display = '0';
    } else {
      display = display.slice(0, -1);
    }
    updateDisplay();
    return;
  }

  if (isOperator(val)) {
    const current = parseFloat(display);
    if (firstOperand !== null && !waitingForSecond) {
      const result = calculate(parseFloat(firstOperand), current, operator);
      const resultStr = formatResult(result);
      firstOperand = resultStr;
      display = resultStr;
      expression = resultStr + ' ' + val;
    } else {
      firstOperand = display;
      expression = display + ' ' + val;
    }
    operator = val;
    waitingForSecond = true;
    justEvaluated = false;
    updateDisplay();
    return;
  }

  if (val === '=') {
    if (operator === null || firstOperand === null) return;
    const first = parseFloat(firstOperand);
    const second = parseFloat(display);
    const result = calculate(first, second, operator);
    const resultStr = formatResult(result);
    expression = firstOperand + ' ' + operator + ' ' + display + ' =';
    display = resultStr;
    firstOperand = null;
    operator = null;
    waitingForSecond = false;
    justEvaluated = true;
    updateDisplay();
    return;
  }

  if (val === '.') {
    if (waitingForSecond) {
      display = '0.';
      waitingForSecond = false;
      updateDisplay();
      return;
    }
    if (display.includes('.')) return;
    display = display + '.';
    justEvaluated = false;
    updateDisplay();
    return;
  }

  if (waitingForSecond || justEvaluated) {
    display = val;
    waitingForSecond = false;
    justEvaluated = false;
    updateDisplay();
    return;
  }

  if (display === '0') {
    display = val;
  } else if (display.length < 12) {
    display = display + val;
  }
  justEvaluated = false;
  updateDisplay();
}

// Keyboard support
document.addEventListener('keydown', function(e) {
  const keyMap = {
    '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
    '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
    '.': '.', 'Enter': '=', '=': '=',
    '+': '+', '-': '−', '*': '×', '/': '÷',
    'Backspace': '⌫', 'Escape': 'C', 'Delete': 'C',
    '%': '%'
  };
  if (keyMap[e.key]) {
    e.preventDefault();
    handleButton(keyMap[e.key]);
  }
});

// Button click listeners
buttons.forEach(function(btn) {
  btn.addEventListener('click', function() {
    handleButton(btn.getAttribute('data-value'));
  });
});

updateDisplay();
