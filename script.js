// -------------------- GLOBALS --------------------
const STORAGE_KEY = "financeTransactions";

// -------------------- STORAGE FUNCTIONS --------------------
function getTransactions() {
  let data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// -------------------- DASHBOARD --------------------
function loadDashboard() {
  const transactions = getTransactions();

  let income = 0;
  let expenses = 0;

  transactions.forEach(t => {
    if (t.type === "income") {
      income += parseFloat(t.amount);
    } else if (t.type === "expense") {
      expenses += parseFloat(t.amount);
    }
  });

  const balance = income - expenses;

  document.getElementById("totalIncome").textContent = "R " + income.toFixed(2);
  document.getElementById("totalExpenses").textContent = "R " + expenses.toFixed(2);
  document.getElementById("currentBalance").textContent = "R " + balance.toFixed(2);
}

// -------------------- TRANSACTIONS --------------------
function loadTransactions() {
  const transactions = getTransactions();
  const list = document.getElementById("transactionList");
  if (!list) return;

  list.innerHTML = "";
  transactions.forEach((t, index) => {
    const li = document.createElement("li");
    li.textContent = `${t.date} - ${t.type.toUpperCase()} - ${t.category}: R${t.amount}`;
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.onclick = () => {
      transactions.splice(index, 1);
      saveTransactions(transactions);
      loadTransactions();
    };
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

function handleTransactionForm() {
  const form = document.getElementById("transactionForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const amount = document.getElementById("amount").value;
    const date = document.getElementById("date").value;

    if (!amount || !date) return;

    const transactions = getTransactions();
    transactions.push({ type, category, amount, date });
    saveTransactions(transactions);
    form.reset();
    loadTransactions();
    alert("Transaction saved!");
  });
}

// -------------------- ANALYTICS --------------------
function loadAnalytics() {
  const transactions = getTransactions();

  // Expenses by category
  const categoryTotals = {};
  transactions.forEach(t => {
    if (t.type === "expense") {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
    }
  });

  const ctx1 = document.getElementById("expensesChart");
  if (ctx1) {
    new Chart(ctx1, {
      type: "pie",
      data: {
        labels: Object.keys(categoryTotals),
        datasets: [{
          data: Object.values(categoryTotals),
          backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#8BC34A", "#FF9800"]
        }]
      }
    });
  }

  // Income vs Expenses per month
  const monthly = {};
  transactions.forEach(t => {
    const month = t.date.slice(0, 7); // YYYY-MM
    if (!monthly[month]) monthly[month] = { income: 0, expense: 0 };
    if (t.type === "income") monthly[month].income += parseFloat(t.amount);
    else monthly[month].expense += parseFloat(t.amount);
  });

  const ctx2 = document.getElementById("monthlyChart");
  if (ctx2) {
    new Chart(ctx2, {
      type: "bar",
      data: {
        labels: Object.keys(monthly),
        datasets: [
          {
            label: "Income",
            data: Object.values(monthly).map(m => m.income),
            backgroundColor: "#36A2EB"
          },
          {
            label: "Expenses",
            data: Object.values(monthly).map(m => m.expense),
            backgroundColor: "#FF6384"
          }
        ]
      },
      options: { responsive: true }
    });
  }
}

// -------------------- INIT --------------------
document.addEventListener("DOMContentLoaded", () => {
  if (document.body.classList.contains("dashboard")) loadDashboard();
  if (document.body.classList.contains("transactions")) {
    loadTransactions();
    handleTransactionForm();
  }
  if (document.body.classList.contains("analytics")) loadAnalytics();
  // -------------------- SUGGESTIONS --------------------
function generateSuggestions() {
  const transactions = getTransactions();
  let income = 0, expenses = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += parseFloat(t.amount);
    else expenses += parseFloat(t.amount);
  });

  const balance = income - expenses;
  const suggestions = [];

  // 1. High expenses
  if (income > 0 && expenses / income > 0.8) {
    suggestions.push("Your expenses are high relative to your income. Consider reviewing your spending habits to save more.");
  }

  // 2. Low savings
  if (balance / income < 0.2 && balance > 0) {
    suggestions.push("Your balance is low. Try saving at least 20% of your income each month.");
  }

  // 3. Good balance - suggest investment
  if (balance > income * 0.3) {
    suggestions.push("You have a healthy balance! Consider investing a portion of it to grow your wealth.");
  }

  // 4. Encourage emergency fund
  if (balance > 0) {
    suggestions.push("Maintain an emergency fund covering 3-6 months of expenses.");
  }

  return suggestions;
}

function displaySuggestions() {
  const suggestionList = document.getElementById("suggestionList");
  if (!suggestionList) return;

  const suggestions = generateSuggestions();
  suggestionList.innerHTML = "";

  if (suggestions.length === 0) {
    suggestionList.innerHTML = "<li>Keep tracking your finances to get personalized tips!</li>";
  } else {
    suggestions.forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      suggestionList.appendChild(li);
    });
  }
}
displaySuggestions();
// -------------------- DARK MODE TOGGLE --------------------
const darkModeBtn = document.getElementById("darkModeToggle");

if (darkModeBtn) {
  // Load saved preference
  if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark");
    darkModeBtn.textContent = "☀️ Light Mode";
  }

  darkModeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
      localStorage.setItem("darkMode", "enabled");
      darkModeBtn.textContent = "☀️ Light Mode";
    } else {
      localStorage.setItem("darkMode", "disabled");
      darkModeBtn.textContent = "🌙 Dark Mode";
    }
  });
}

});
