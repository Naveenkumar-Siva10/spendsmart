// ─────────────────────────────────────────────
//  STEP 1 — Load saved data from localStorage
//  If nothing saved yet, start with empty array
// ─────────────────────────────────────────────
let transactions = JSON.parse(
  localStorage.getItem('spendsmart-data')
) || [];


// ─────────────────────────────────────────────
//  STEP 2 — Grab all HTML elements we need
//  getElementById/querySelector connects JS
//  to the elements we wrote in index.html
// ─────────────────────────────────────────────
const form         = document.getElementById('transaction-form');
const descInput    = document.getElementById('desc');
const amountInput  = document.getElementById('amount');
const typeInput    = document.getElementById('type');
const categoryInput= document.getElementById('category');
// ── Category lists ───────────────────────────
// These are the options shown for each type
const incomeCategories = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Rental income',
  'Bonus',
  'Gift received',
  'Other income'
];

const expenseCategories = [
  'Food & dining',
  'Rent',
  'Transport',
  'Shopping',
  'Utilities',
  'Medical',
  'Education',
  'Entertainment',
  'EMI / Loan',
  'Other expense'
];

// ── Update category dropdown ──────────────────
// Called every time user changes the type select
// Clears old options and fills correct new ones
function updateCategories() {
  const selectedType = typeInput.value; // 'income' or 'expense'

  // Pick the right list based on type
  const list = selectedType === 'income'
    ? incomeCategories
    : expenseCategories;

  // Clear current options
  categoryInput.innerHTML = '';

  // Add each category as an option
  list.forEach(function(cat) {
    const option = document.createElement('option');
    option.value = cat.toLowerCase().replace(/ /g, '-');
    option.textContent = cat;
    categoryInput.appendChild(option);
  });

  // Change border color to match type
  if (selectedType === 'income') {
    categoryInput.style.borderColor = '#16a34a';
    categoryInput.style.background  = '#f0fdf4';
    typeInput.style.borderColor     = '#16a34a';
    typeInput.style.background      = '#f0fdf4';
  } else {
    categoryInput.style.borderColor = '#dc2626';
    categoryInput.style.background  = '#fff0f0';
    typeInput.style.borderColor     = '#dc2626';
    typeInput.style.background      = '#fff0f0';
  }
}
const dateInput    = document.getElementById('date');
const txnList      = document.getElementById('transaction-list');
const totalIncome  = document.getElementById('total-income');
const totalExpense = document.getElementById('total-expense');
const balanceEl    = document.getElementById('balance');


// ─────────────────────────────────────────────
//  STEP 3 — Listen for form submit
//  e.preventDefault() stops the page reloading
//  We read each input's .value to get what
//  the user typed, build an object, save it
// ─────────────────────────────────────────────
// Listen for type change → update categories
typeInput.addEventListener('change', updateCategories);

// Fill categories on first page load
updateCategories();
form.addEventListener('submit', function(e) {
  e.preventDefault();

  // Basic validation — amount must be > 0
  const amount = parseFloat(amountInput.value);
  if (!amount || amount <= 0) {
    alert('Please enter a valid amount greater than 0');
    return;
  }

  // Build the transaction object
  const newTransaction = {
    id      : Date.now(),            // unique number using timestamp
    desc    : descInput.value.trim(),
    amount  : amount,
    type    : typeInput.value,       // 'income' or 'expense'
    category: categoryInput.value,
    date    : dateInput.value
             ? formatDate(dateInput.value)
             : today()
  };

  // Add to our array
  transactions.push(newTransaction);

  // Save + refresh the screen
  saveAndRender();

  // Clear the form for next entry
  form.reset();
});


// ─────────────────────────────────────────────
//  STEP 4 — Save to localStorage + re-render
//  Called every time data changes (add/delete)
// ─────────────────────────────────────────────
function saveAndRender() {
  // Convert array → string and save in browser
  localStorage.setItem(
    'spendsmart-data',
    JSON.stringify(transactions)
  );

  renderList();      // redraw transaction list
  updateSummary();   // recalculate the 3 cards
}


// ─────────────────────────────────────────────
//  STEP 5 — Render all transactions on screen
//  Clears the list first, then loops through
//  every transaction and creates a list item
// ─────────────────────────────────────────────
function renderList() {
  // Clear whatever is showing now
  txnList.innerHTML = '';

  // If no transactions yet, show a friendly message
  if (transactions.length === 0) {
    txnList.innerHTML =
      '<li class="empty-msg">' +
      'No transactions yet. Add one above!' +
      '</li>';
    return;
  }

  // Show newest transactions first (reverse order)
  const sorted = [...transactions].reverse();

  sorted.forEach(function(txn) {
    const li = document.createElement('li');
    li.classList.add('txn-item', txn.type);

    // Build the inner HTML for each transaction row
    li.innerHTML =
      '<div class="txn-left">' +
        '<span class="txn-desc">' + txn.desc + '</span>' +
        '<span class="txn-meta">' +
          txn.category + ' &middot; ' + txn.date +
        '</span>' +
      '</div>' +
      '<div class="txn-right">' +
        '<span class="txn-amount ' + txn.type + '">' +
          (txn.type === 'income' ? '+' : '-') +
          '₹' + txn.amount.toLocaleString('en-IN') +
        '</span>' +
        '<button class="delete-btn" ' +
          'onclick="deleteTransaction(' + txn.id + ')" ' +
          'title="Delete">✕</button>' +
      '</div>';

    txnList.appendChild(li);
  });
}


// ─────────────────────────────────────────────
//  STEP 6 — Update the 3 summary cards
//  filter separates income from expense
//  reduce adds up all amounts in each group
// ─────────────────────────────────────────────
function updateSummary() {

  // Add up only INCOME type transactions
  const income = transactions
    .filter(function(t) { return t.type === 'income'; })
    .reduce(function(sum, t) { return sum + t.amount; }, 0);

  // Add up only EXPENSE type transactions
  const expense = transactions
    .filter(function(t) { return t.type === 'expense'; })
    .reduce(function(sum, t) { return sum + t.amount; }, 0);

  // Balance = income MINUS expense (subtraction)
  const balance = income - expense;

  // Show rupee symbol + Indian number format
  totalIncome.textContent  = '\u20B9' + income.toLocaleString('en-IN');
  totalExpense.textContent = '\u20B9' + expense.toLocaleString('en-IN');
  balanceEl.textContent    = '\u20B9' + Math.abs(balance).toLocaleString('en-IN');

  // Green if positive balance, red if negative
  if (balance > 0) {
    balanceEl.style.color = '#2563eb';
  } else if (balance < 0) {
    balanceEl.style.color = '#dc2626';
    balanceEl.textContent = '-\u20B9' + Math.abs(balance).toLocaleString('en-IN');
  } else {
    balanceEl.style.color = '#888';
  }
}


// ─────────────────────────────────────────────
//  STEP 7 — Delete a transaction
//  filter keeps everything EXCEPT the one
//  with the matching id — effectively removes it
// ─────────────────────────────────────────────
function deleteTransaction(id) {
  // Confirm before deleting
  const confirmed = confirm('Delete this transaction?');
  if (!confirmed) return;

  // Remove from array using filter
  transactions = transactions.filter(t => t.id !== id);

  // Save + refresh
  saveAndRender();
}


// ─────────────────────────────────────────────
//  STEP 8 — Helper functions
//  Small utility functions used above
// ─────────────────────────────────────────────

// Returns today's date as "15 Jan 2025"
function today() {
  return new Date().toLocaleDateString('en-IN', {
    day  : 'numeric',
    month: 'short',
    year : 'numeric'
  });
}

// Converts "2025-01-15" to "15 Jan 2025"
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day  : 'numeric',
    month: 'short',
    year : 'numeric'
  });
}


// ─────────────────────────────────────────────
//  STEP 9 — Run on page load
//  This line runs everything when the page
//  opens, showing any saved transactions
// ─────────────────────────────────────────────
saveAndRender();