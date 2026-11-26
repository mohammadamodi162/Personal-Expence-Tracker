const form = document.querySelector('#transaction-form');
const descriptionInput = document.querySelector('#description');
const amountInput = document.querySelector('#amount');
const typeInput = document.querySelector('#type');
const dateInput = document.querySelector('#date');
const filterInput = document.querySelector('#filter');
const transactionList = document.querySelector('#transaction-list');
const formMessage = document.querySelector('#form-message');

const STORAGE_KEY = 'personal-expense-tracker-transactions';
let transactions = loadTransactions();

dateInput.value = new Date().toISOString().slice(0, 10);

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

function renderSummary() {
  const income = transactions
    .filter(item => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0);
  const expenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0);

  document.querySelector('#income').textContent = formatCurrency(income);
  document.querySelector('#expenses').textContent = formatCurrency(expenses);
  document.querySelector('#balance').textContent = formatCurrency(income - expenses);
}

function renderTransactions() {
  const selectedFilter = filterInput.value;
  const visibleTransactions = transactions
    .filter(item => selectedFilter === 'all' || item.type === selectedFilter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  transactionList.replaceChildren();

  if (visibleTransactions.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = transactions.length
      ? 'No transactions match this filter.'
      : 'No transactions yet. Add your first one!';
    transactionList.append(empty);
    return;
  }

  visibleTransactions.forEach(item => {
    const li = document.createElement('li');
    li.className = 'transaction-item';

    const info = document.createElement('div');
    info.className = 'transaction-info';

    const name = document.createElement('span');
    name.className = 'transaction-name';
    name.textContent = item.description;

    const date = document.createElement('span');
    date.className = 'transaction-date';
    date.textContent = new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });

    info.append(name, date);

    const actions = document.createElement('div');
    actions.className = 'transaction-actions';

    const amount = document.createElement('span');
    amount.className = `transaction-amount ${item.type === 'income' ? 'income-text' : 'expense-text'}`;
    amount.textContent = `${item.type === 'income' ? '+' : '−'}${formatCurrency(item.amount)}`;

    const removeButton = document.createElement('button');
    removeButton.className = 'delete-button';
    removeButton.type = 'button';
    removeButton.textContent = 'Delete';
    removeButton.setAttribute('aria-label', `Delete ${item.description}`);
    removeButton.addEventListener('click', () => deleteTransaction(item.id));

    actions.append(amount, removeButton);
    li.append(info, actions);
    transactionList.append(li);
  });
}

function deleteTransaction(id) {
  transactions = transactions.filter(item => item.id !== id);
  saveTransactions();
  render();
}

function render() {
  renderSummary();
  renderTransactions();
}

form.addEventListener('submit', event => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
    formMessage.textContent = 'Please enter a valid description, amount and date.';
    return;
  }

  transactions.push({
    id: Date.now(),
    description,
    amount,
    type: typeInput.value,
    date
  });

  saveTransactions();
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  typeInput.value = 'income';
  formMessage.textContent = 'Transaction added successfully.';
  render();
  descriptionInput.focus();
});

filterInput.addEventListener('change', renderTransactions);

render();
