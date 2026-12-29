
const expenseForm = document.getElementById("expenseForm");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");

const expenseList = document.getElementById("expenseList");
const categoryFilter = document.getElementById("categoryFilter");
const expenseSearch = document.getElementById("expenseSearch");
const emptyMessage = document.getElementById("emptyMessage");

const totalExpenses = document.getElementById("totalExpenses");
const expenseCount = document.getElementById("expenseCount");
const highestExpense = document.getElementById("highestExpense");

const todayDisplay = document.getElementById("todayDisplay");
const monthlyChart = document.getElementById("monthlyChart");

// EDIT MODAL
const editModal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const editName = document.getElementById("editName");
const editAmount = document.getElementById("editAmount");
const editCategory = document.getElementById("editCategory");
const editDate = document.getElementById("editDate");

const closeModal = document.getElementById("closeModal");
const cancelEdit = document.getElementById("cancelEdit");

let editingExpenseId = null;

// LOAD EXPENSES
let expenses = JSON.parse(
    localStorage.getItem("personalExpenses") || "[]"
);

// CURRENCY FORMAT
function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN"
    }).format(amount);
}

// GET TODAY'S DATE
function getTodayString() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
}

// CHECK DATE
function validDate(date) {
    return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(new Date(date + "T00:00:00").getTime()) &&
        new Date(date + "T00:00:00").toISOString().slice(0, 10) === date &&
        date <= getTodayString();
}

// SAVE EXPENSES
function saveExpenses() {
    localStorage.setItem(
        "personalExpenses",
        JSON.stringify(expenses)
    );
}

// DISPLAY EXPENSES
function displayExpenses() {
    expenseList.innerHTML = "";

    const selectedCategory = categoryFilter.value;
    const searchTerm = expenseSearch.value.trim().toLowerCase();

    const filteredExpenses = expenses.filter(expense => {
        const matchesCategory =
            selectedCategory === "All" ||
            expense.category === selectedCategory;

        const matchesSearch =
            expense.name.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    filteredExpenses.sort((a, b) =>
        b.date.localeCompare(a.date)
    );

    filteredExpenses.forEach(expense => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = expense.name;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = expense.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = expense.date;

        const amountCell = document.createElement("td");
        amountCell.textContent = formatMoney(expense.amount);

        const actionCell = document.createElement("td");

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {
            openEditModal(expense.id);
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteExpense(expense.id);
        });

        actionCell.append(editButton, deleteButton);

        row.append(
            nameCell,
            categoryCell,
            dateCell,
            amountCell,
            actionCell
        );

        expenseList.appendChild(row);
    });

    emptyMessage.style.display =
        filteredExpenses.length === 0 ? "block" : "none";

    if (filteredExpenses.length === 0) {
        emptyMessage.textContent =
            expenses.length === 0
                ? "No expenses recorded yet."
                : "No matching expenses found.";
    }

    updateSummary();
}

// ADD EXPENSE
expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    const category = expenseCategory.value;
    const date = expenseDate.value;

    if (
        !name ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !validDate(date)
    ) {
        alert("Please enter valid expense details.");
        return;
    }

    const newExpense = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name,
        amount,
        category,
        date
    };

    expenses.push(newExpense);

    saveExpenses();
    displayExpenses();

    expenseForm.reset();
    setDateLimits();

    alert("Expense added successfully!");
});

// OPEN EDIT MODAL
function openEditModal(id) {
    const expense = expenses.find(item => item.id === id);

    if (!expense) return;

    editingExpenseId = id;

    editName.value = expense.name;
    editAmount.value = expense.amount;
    editCategory.value = expense.category;
    editDate.value = expense.date;

    editDate.max = getTodayString();

    editModal.classList.add("show");
}

// CLOSE EDIT MODAL
function closeEditModal() {
    editModal.classList.remove("show");
    editingExpenseId = null;
    editForm.reset();
}

closeModal.addEventListener("click", closeEditModal);
cancelEdit.addEventListener("click", closeEditModal);

// CLOSE MODAL WHEN CLICKING OUTSIDE
editModal.addEventListener("click", function(event) {
    if (event.target === editModal) {
        closeEditModal();
    }
});

// CLOSE MODAL WITH ESCAPE
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && editModal.classList.contains("show")) {
        closeEditModal();
    }
});

// SAVE EDITED EXPENSE
editForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const expense = expenses.find(
        item => item.id === editingExpenseId
    );

    if (!expense) return;

    const name = editName.value.trim();
    const amount = Number(editAmount.value);
    const category = editCategory.value;
    const date = editDate.value;

    if (
        !name ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !validDate(date)
    ) {
        alert("Please enter valid expense details.");
        return;
    }

    expense.name = name;
    expense.amount = amount;
    expense.category = category;
    expense.date = date;

    saveExpenses();
    displayExpenses();
    closeEditModal();

    alert("Expense updated successfully!");
});

// DELETE EXPENSE
function deleteExpense(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    expenses = expenses.filter(expense => expense.id !== id);

    saveExpenses();
    displayExpenses();
}

// UPDATE SUMMARY CARDS
function updateSummary() {
    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    const highest = expenses.length > 0
        ? Math.max(...expenses.map(expense => expense.amount))
        : 0;

    totalExpenses.textContent = formatMoney(total);
    expenseCount.textContent = expenses.length;
    highestExpense.textContent = formatMoney(highest);

    updateMonthlyChart();
}

// MONTHLY SPENDING CHART
function updateMonthlyChart() {
    const months = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    const currentYear = new Date().getFullYear();
    const monthlyTotals = Array(12).fill(0);

    expenses.forEach(expense => {
        const date = new Date(expense.date + "T00:00:00");

        if (date.getFullYear() === currentYear) {
            monthlyTotals[date.getMonth()] += expense.amount;
        }
    });

    const maximum = Math.max(...monthlyTotals, 1);

    monthlyChart.innerHTML = "";

    months.forEach((month, index) => {
        const column = document.createElement("div");
        column.className = "chart-column";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const height = monthlyTotals[index] === 0
            ? 4
            : Math.max(
                (monthlyTotals[index] / maximum) * 130,
                8
            );

        bar.style.height = height + "px";
        bar.title = formatMoney(monthlyTotals[index]);

        const label = document.createElement("span");
        label.className = "chart-month";
        label.textContent = month;

        column.append(bar, label);
        monthlyChart.appendChild(column);
    });
}

// CATEGORY FILTER
categoryFilter.addEventListener("change", displayExpenses);

// SEARCH EXPENSES
expenseSearch.addEventListener("input", displayExpenses);

// SET DATE AND DASHBOARD HEADER
function setDateLimits() {
    const today = new Date();

    expenseDate.max = getTodayString();

    if (!expenseDate.value) {
        expenseDate.value = getTodayString();
    }

    todayDisplay.textContent = today.toLocaleDateString("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// FOOTER YEAR
document.getElementById("currentYear").textContent =
    new Date().getFullYear();

// INITIALISE DASHBOARD
setDateLimits();
displayExpenses();
