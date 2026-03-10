const displayEl = document.getElementById("display");
const historyEl = document.getElementById("history");
const errorEl = document.getElementById("error");
const keysContainer = document.querySelector(".calculator__keys");

let expression = "";
let justEvaluated = false;

function setDisplay(value) {
  displayEl.textContent = value || "0";
}

function setHistory(value) {
  historyEl.textContent = value || "";
}

function setError(message) {
  errorEl.textContent = message || "";
}

function appendValue(value) {
  setError("");

  if (justEvaluated && /[0-9.]/.test(value)) {
    expression = "";
    justEvaluated = false;
  } else if (justEvaluated && /[+\-*/]/.test(value)) {
    justEvaluated = false;
  }

  const lastChar = expression.slice(-1);

  if (/[+\-*/]/.test(value)) {
    if (!expression) return;
    if (/[+\-*/]/.test(lastChar)) {
      expression = expression.slice(0, -1) + value;
      setDisplay(expression);
      return;
    }
  }

  if (value === ".") {
    const lastNumberSegment = expression.split(/[+\-*/]/).pop();
    if (lastNumberSegment.includes(".")) {
      return;
    }
    if (!lastNumberSegment) {
      expression += "0";
    }
  }

  expression += value;
  setDisplay(expression);
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  setDisplay("0");
  setHistory("");
  setError("");
}

function backspace() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  setDisplay(expression || "0");
}

function evaluate() {
  if (!expression) return;
  setError("");

  if (/[^0-9+\-*/.]/.test(expression)) {
    setError("잘못된 수식입니다.");
    return;
  }

  const lastChar = expression.slice(-1);
  if (/[+\-*/.]/.test(lastChar)) {
    expression = expression.slice(0, -1);
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();

    if (!isFinite(result)) {
      setError("0으로 나눌 수 없습니다.");
      return;
    }

    const displayResult =
      typeof result === "number" ? parseFloat(result.toFixed(10)).toString() : String(result);

    setHistory(expression + " =");
    setDisplay(displayResult);
    expression = displayResult;
    justEvaluated = true;
  } catch (e) {
    console.error(e);
    setError("계산 오류가 발생했습니다.");
  }
}

function handleButtonClick(target) {
  const value = target.dataset.value;
  const action = target.dataset.action;

  if (action === "clear") {
    clearAll();
    return;
  }

  if (action === "backspace") {
    backspace();
    return;
  }

  if (action === "equals") {
    evaluate();
    return;
  }

  if (value != null) {
    appendValue(value);
  }
}

keysContainer.addEventListener("click", (event) => {
  const target = event.target;
  if (!target.classList.contains("btn")) return;

  handleButtonClick(target);
  flashActive(target);
});

function flashActive(button) {
  button.classList.add("btn--active");
  setTimeout(() => button.classList.remove("btn--active"), 150);
}

function keyToButton(key) {
  if (/[0-9]/.test(key)) {
    return keysContainer.querySelector(`.btn[data-value="${key}"]`);
  }
  if (key === ".") {
    return keysContainer.querySelector('.btn[data-value="."]');
  }
  if (["+", "-", "*", "/"].includes(key)) {
    return keysContainer.querySelector(`.btn[data-value="${key}"]`);
  }
  if (key === "Enter" || key === "=") {
    return keysContainer.querySelector('[data-action="equals"]');
  }
  if (key === "Backspace") {
    return keysContainer.querySelector('[data-action="backspace"]');
  }
  if (key.toLowerCase() === "c" || key === "Escape") {
    return keysContainer.querySelector('[data-action="clear"]');
  }
  return null;
}

window.addEventListener("keydown", (event) => {
  const btn = keyToButton(event.key);
  if (!btn) return;

  event.preventDefault();
  handleButtonClick(btn);
  flashActive(btn);
});

clearAll();

