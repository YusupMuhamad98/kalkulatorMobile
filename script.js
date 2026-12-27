const historyDisplay = document.querySelector(".calculator__display h5");
const resultDisplay = document.querySelector(".calculator__display p");
const key = document.querySelector(".calculator__key");

const operatorSymbols = {
  add: "+",
  subtract: "-",
  multiply: "*",
  divide: "/",
};

const state = {
  current: "0",
  previous: "",
  operator: null,
  justCalculated: false,
  isError: false,
};

function formatNumber(value) {
  if (value === "Error") return "Error";
  if (value === "-") return "-";

  const [intPart, decPart] = value.split(".");
  const parsedInt = Number(intPart);
  if (Number.isNaN(parsedInt)) return value;

  const formattedInt = parsedInt.toLocaleString("en-US");
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function updateDisplay() {
  resultDisplay.textContent = formatNumber(state.current);

  if (state.isError) {
    historyDisplay.textContent = "";
    return;
  }

  if (state.operator && state.previous !== "") {
    historyDisplay.textContent = `${formatNumber(state.previous)} ${operatorSymbols[state.operator]}`;
  } else if (!state.justCalculated) {
    historyDisplay.textContent = "";
  }
}

function resetCalculator() {
  state.current = "0";
  state.previous = "";
  state.operator = null;
  state.justCalculated = false;
  state.isError = false;
  historyDisplay.textContent = "";
  updateDisplay();
}

function inputDigit(digit) {
  if (state.isError || state.justCalculated) {
    state.current = digit;
    state.justCalculated = false;
    state.isError = false;
  } else if (state.current === "0") {
    state.current = digit;
  } else {
    state.current += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (state.isError || state.justCalculated) {
    state.current = "0.";
    state.justCalculated = false;
    state.isError = false;
  } else if (!state.current.includes(".")) {
    state.current += ".";
  }
  updateDisplay();
}

function handleBackspace() {
  if (state.isError || state.justCalculated) {
    resetCalculator();
    return;
  }

  if (state.current.length > 1) {
    state.current = state.current.slice(0, -1);
    if (state.current === "-") state.current = "0";
  } else {
    state.current = "0";
  }
  updateDisplay();
}

function handlePercent() {
  if (state.isError) return;

  const num = parseFloat(state.current);
  if (Number.isNaN(num)) return;

  // Jika ada angka sebelumnya & operator + / -, hitung persentase relatif terhadap previous
  if (
    state.previous !== "" &&
    (state.operator === "add" || state.operator === "subtract")
  ) {
    const base = parseFloat(state.previous);
    state.current = String(parseFloat(((base * num) / 100).toFixed(10)));
  }
  updateDisplay();
}

function compute() {
  if (!state.operator || state.previous === "" || state.isError) return;

  const prev = parseFloat(state.previous);
  const curr = parseFloat(state.current);
  let result;

  switch (state.operator) {
    case "add":
      result = prev + curr;
      break;
    case "subtract":
      result = prev - curr;
      break;
    case "multiply":
      result = prev * curr;
      break;
    case "divide":
      if (curr == 0) {
        state.current = "Error";
        state.previous = "";
        state.operator = null;
        state.justCalculated = true;
        state.isError = true;
        historyDisplay.textContent = "";
        updateDisplay();
        return;
      }
      result = prev / curr;
      break;
    default:
      return;
  }
  historyDisplay.textContent = `${formatNumber(state.previous)} ${operatorSymbols[state.operator]} ${formatNumber(state.current)}`;
  state.current = Number.isFinite(result)
    ? String(parseFloat(result.toFixed(10)))
    : "Error";
  state.isError = state.current === "Error";
  state.previous = "";
  state.operator = null;
  state.justCalculated = true;
  updateDisplay();
}

function setOperator(nextOperator) {
  if (state.isError) return;

  if (state.operator && !state.justCalculated) {
    compute();
    if (state.isError) return;
  }

  state.previous = state.current;
  state.operator = nextOperator;
  state.justCalculated = true;
  updateDisplay();
}

key.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const label = button.textContent.trim();

  if (!action) {
    if (/^[0-9]$/.test(label)) inputDigit(label);
    return;
  }

  switch (action) {
    case "clear":
      resetCalculator();
      break;
    case "backspace":
      handleBackspace();
      break;
    case "decimal":
      inputDecimal();
      break;
    case "percent":
      handlePercent();
      break;
    case "add":
    case "subtract":
    case "multiply":
    case "divide":
      setOperator(action);
      break;
    case "calculate":
      compute();
      break;
  }
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
  } else if (key === "." || key === ",") {
    inputDecimal();
  } else if (key === "+") {
    setOperator("add");
  } else if (key === "-") {
    setOperator("subtract");
  } else if (key === "*") {
    setOperator("multiply");
  } else if (key === "/") {
    event.preventDefault();
    setOperator("divide");
  } else if (key === "%") {
    handlePercent();
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    compute();
  } else if (key === "Backspace") {
    handleBackspace();
  } else if (key == "Escape" || key.toLowerCase() === "c") {
    resetCalculator();
  }
});

updateDisplay();
