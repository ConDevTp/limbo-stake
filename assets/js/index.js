// --- state ---
let balance = 100000;
let betAmount = 0;
let multiplier = 2;
let isRolling = false;
let recentWins = [];

const balanceEl = document.getElementById("balance");
const betAmountEl = document.getElementById("betAmount");
const multiplierEl = document.getElementById("multiplier");
const errorEl = document.getElementById("error");
const betBtn = document.getElementById("betBtn");
const halfBtn = document.getElementById("halfBtn");
const doubleBtn = document.getElementById("doubleBtn");
const recentWinsEl = document.getElementById("recentWins");
const multiplierDisplayEl = document.getElementById("multiplierDisplay");

function updateUI() {
  balanceEl.textContent = "Balance: $" + balance.toFixed(2);
  betBtn.disabled =
    !betAmount ||
    betAmount <= 0 ||
    betAmount > balance ||
    isRolling ||
    errorEl.textContent !== "";
  halfBtn.disabled = betAmount <= 0;
  doubleBtn.disabled = betAmount <= 0 || betAmount * 2 > balance;
  renderRecentWins();
}

function renderRecentWins() {
  recentWinsEl.innerHTML = "";
  recentWins.slice(-10).forEach((item) => {
    const div = document.createElement("div");
    div.className = "chip " + (item.isWin ? "win" : "lose");
    div.textContent = item.randomNumber.toFixed(2);
    recentWinsEl.prepend(div);
  });
}

// --- handlers ---
betAmountEl.addEventListener("input", (e) => {
  betAmount = parseFloat(e.target.value);
  if (isNaN(betAmount)) betAmount = 0;
  if (betAmount > balance) {
    errorEl.textContent = "Bet amount cannot exceed your balance";
  } else {
    errorEl.textContent = "";
  }
  updateUI();
});

multiplierEl.addEventListener("input", (e) => {
  multiplier = parseFloat(e.target.value);
  if (multiplier >= 100 || multiplier <= 1) {
    errorEl.textContent = "Multiplier should be between 1 and 100";
  } else {
    errorEl.textContent = "";
  }
  updateUI();
});

halfBtn.addEventListener("click", () => {
  if (betAmount > 0) {
    betAmount = betAmount / 2;
    betAmountEl.value = betAmount.toFixed(2);
    updateUI();
  }
});

doubleBtn.addEventListener("click", () => {
  if (betAmount > 0 && betAmount * 2 <= balance) {
    betAmount = betAmount * 2;
    betAmountEl.value = betAmount.toFixed(2);
    updateUI();
  }
});

betBtn.addEventListener("click", () => {
  if (betAmount <= 0 || betAmount > balance) return;

  balance -= betAmount;
  isRolling = true;
  updateUI();

  const randomMultiplier = generateWeightedRandom();
  animateMultiplier(randomMultiplier, () => {
    if (randomMultiplier >= multiplier) {
      const winnings = betAmount * multiplier;
      balance += winnings;
      recentWins.push({ isWin: true, randomNumber: randomMultiplier });
    } else {
      recentWins.push({ isWin: false, randomNumber: randomMultiplier });
    }
    isRolling = false;
    updateUI();
  });
});

// --- animation ---
function animateMultiplier(target, onDone) {
  multiplierDisplayEl.textContent = "0.00X";
  let startTime = Date.now();
  const interval = setInterval(() => {
    let elapsed = Date.now() - startTime;
    let progress = Math.min(elapsed / 1000, 1);
    let eased = progress < 1 ? progress * progress : progress;
    let nextVal = eased * target;
    if (progress >= 1 && nextVal >= target - 0.1) {
      clearInterval(interval);
      multiplierDisplayEl.textContent = target.toFixed(2) + "X";
      onDone();
    } else {
      multiplierDisplayEl.textContent = nextVal.toFixed(2) + "X";
    }
  }, 100);
}

// --- random util ---
function generateWeightedRandom() {
  const r = Math.random();
  if (r < 0.7) return 1 + Math.random() * 2;
  if (r < 0.9) return 3 + Math.random() * 10;
  if (r < 0.98) return 13 + Math.random() * 30;
  return 50 + Math.random() * 50;
}

function animateMultiplier(target, onDone) {
  multiplierDisplayEl.textContent = "0.00X";
  multiplierDisplayEl.classList.add("pulsing");

  let startTime = Date.now();
  const interval = setInterval(() => {
    let elapsed = Date.now() - startTime;
    let progress = Math.min(elapsed / 1000, 1);
    let eased = progress < 1 ? progress * progress : progress;
    let nextVal = eased * target;

    if (progress >= 1 && nextVal >= target - 0.1) {
      clearInterval(interval);
      multiplierDisplayEl.textContent = target.toFixed(2) + "X";
      multiplierDisplayEl.classList.remove("pulsing");
      onDone();
    } else {
      multiplierDisplayEl.textContent = nextVal.toFixed(2) + "X";
    }
  }, 100);
}

updateUI();
