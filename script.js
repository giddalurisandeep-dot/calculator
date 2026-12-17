const screen = document.getElementById("screen");
const history = document.getElementById("history");
let current = "0";
let stored = null;
let operation = null;
let waitingForOperand = false;
let expressionFinished = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";

  const absolute = Math.abs(value);
  if (absolute >= 1e12 || (absolute > 0 && absolute < 1e-8)) {
    return value.toExponential(8).replace(/\.?0+e/, "e");
  }

  return String(Number.parseFloat(value.toPrecision(12)));
}

function updateScreen() {
  screen.textContent = current;
  screen.style.fontSize = current.length > 11 ? "43px" : current.length > 8 ? "50px" : "58px";
}

function inputDigit(digit) {
  if (expressionFinished) {
    current = "0";
    stored = null;
    operation = null;
    expressionFinished = false;
    history.textContent = "";
  }

  if (digit === "." && current.includes(".")) return;

  if (waitingForOperand) {
    current = digit === "." ? "0." : digit;
    waitingForOperand = false;
  } else if (current === "0" && digit !== ".") {
    current = digit;
  } else if (current.replace("-", "").replace(".", "").length < 12) {
    current += digit;
  }

  updateScreen();
}

function calculate(a, b, op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b === 0 ? NaN : a / b;
  return b;
}

function chooseOperation(nextOperation) {
  const inputValue = Number(current);
  document.querySelectorAll("[data-operation]").forEach((button) => button.classList.remove("active"));

  if (operation && waitingForOperand) {
    operation = nextOperation;
    const symbol = { "/": "÷", "*": "×", "-": "−", "+": "+" }[operation];
    history.textContent = `${formatNumber(stored)} ${symbol}`;
    document.querySelector(`[data-operation="${nextOperation}"]`)?.classList.add("active");
    return;
  }

  if (stored === null) {
    stored = inputValue;
  } else if (operation) {
    const result = calculate(stored, inputValue, operation);
    current = formatNumber(result);
    stored = result;
    updateScreen();
  }

  operation = nextOperation;
  waitingForOperand = true;
  expressionFinished = false;
  const symbol = { "/": "÷", "*": "×", "-": "−", "+": "+" }[operation];
  history.textContent = `${formatNumber(stored)} ${symbol}`;
  document.querySelector(`[data-operation="${nextOperation}"]`)?.classList.add("active");
}

function equals() {
  if (operation === null || stored === null) return;

  const inputValue = Number(current);
  const symbol = { "/": "÷", "*": "×", "-": "−", "+": "+" }[operation];
  const result = calculate(stored, inputValue, operation);

  history.textContent = `${formatNumber(stored)} ${symbol} ${formatNumber(inputValue)} =`;
  current = formatNumber(result);
  stored = null;
  operation = null;
  waitingForOperand = true;
  expressionFinished = true;
  document.querySelectorAll("[data-operation]").forEach((button) => button.classList.remove("active"));
  updateScreen();
}

function clear() {
  current = "0";
  stored = null;
  operation = null;
  waitingForOperand = false;
  expressionFinished = false;
  history.textContent = "";
  document.querySelectorAll("[data-operation]").forEach((button) => button.classList.remove("active"));
  updateScreen();
}

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => inputDigit(button.dataset.number));
});

document.querySelectorAll("[data-operation]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.operation) chooseOperation(button.dataset.operation);
  });
});

document.querySelector('[data-action="equals"]').addEventListener("click", equals);
document.querySelector('[data-action="clear"]').addEventListener("click", clear);

document.querySelector('[data-action="sign"]').addEventListener("click", () => {
  if (current !== "0" && current !== "Error") {
    current = current.startsWith("-") ? current.slice(1) : `-${current}`;
    updateScreen();
  }
});

document.querySelector('[data-action="percent"]').addEventListener("click", () => {
  if (current !== "Error") {
    current = formatNumber(Number(current) / 100);
    updateScreen();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key) || event.key === ".") inputDigit(event.key);
  if (["+", "-", "*", "/"].includes(event.key)) chooseOperation(event.key);
  if (event.key === "Enter" || event.key === "=") equals();
  if (event.key === "Escape" || event.key === "Backspace") {
    if (event.key === "Escape") clear();
    else if (!waitingForOperand) {
      current = current.length > 1 ? current.slice(0, -1) : "0";
      updateScreen();
    }
  }
});
