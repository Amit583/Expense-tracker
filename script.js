const balance = document.getElementById('balance');
const income = document.getElementById('income');
const expense = document.getElementById('expense');
const list = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const toast = document.getElementById('hold-toast');

const localStorageTransactions = JSON.parse(localStorage.getItem('aura_transactions'));
let transactions = localStorage.getItem('aura_transactions') !== null ? localStorageTransactions : [
    { id: 1, text: 'Sticker Shop Sales', amount: 4500 },
    { id: 2, text: 'Pastel Mechanical Keyboard', amount: -5200 },
    { id: 3, text: 'UI Freelance Blueprint Contract', amount: 15000 },
    { id: 4, text: 'Aesthetic Cafeteria Matcha', amount: -420 }
];

function addTransaction(e) {
    e.preventDefault();
    
    const transaction = {
        id: generateID(),
        text: text.value,
        amount: +amount.value
    };

    transactions.push(transaction);
    addTransactionDOM(transaction);
    updateValues();
    updateLocalStorage();

    text.value = '';
    amount.value = '';
}

function generateID() {
    return Math.floor(Math.random() * 100000000);
}

function addTransactionDOM(transaction) {
    const sign = transaction.amount < 0 ? '-' : '+';
    const itemClass = transaction.amount < 0 ? 'expense-item' : 'income-item';
    
    const item = document.createElement('li');
    item.classList.add('transaction-item', itemClass, 'interactive-element');

    const dateStamp = new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

    item.innerHTML = `
        <div class="item-details">
            <span class="item-title">${transaction.text}</span>
            <span class="item-date">${dateStamp}</span>
        </div>
        <div class="item-right">
            <span class="item-amt">${sign} ₹${Math.abs(transaction.amount).toLocaleString('en-IN')}</span>
            <button class="btn-delete" onclick="removeTransaction(${transaction.id})">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `;

    list.appendChild(item);
    attachHoldRecognizers(item);
}

function updateValues() {
    const amounts = transactions.map(transaction => transaction.amount);
    
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
    const inc = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0).toFixed(2);
    const exp = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

    balance.innerText = `₹${parseFloat(total).toLocaleString('en-IN')}`;
    income.innerText = `+ ₹${parseFloat(inc).toLocaleString('en-IN')}`;
    expense.innerText = `- ₹${parseFloat(exp).toLocaleString('en-IN')}`;
}

function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    init();
}

function updateLocalStorage() {
    localStorage.setItem('aura_transactions', JSON.stringify(transactions));
}

function init() {
    list.innerHTML = '';
    transactions.forEach(addTransactionDOM);
    updateValues();
}

// Hold / Long-press Core Controller Mechanism
function attachHoldRecognizers(element) {
    let holdTimer;
    const requiredHoldDuration = 600; 

    function startHoldHandler(e) {
        holdTimer = setTimeout(triggerAction, requiredHoldDuration);
        element.classList.add('holding-effect');
    }

    function cancelHoldHandler() {
        clearTimeout(holdTimer);
        element.classList.remove('holding-effect');
    }

    function triggerAction() {
        element.classList.remove('holding-effect');
        
        // Isolate content string context safely
        const cleanText = element.innerText.split('\n')[0];
        toast.innerText = `✨ Aura Deep Analysis: "${cleanText}"`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    }

    element.addEventListener('mousedown', startHoldHandler);
    element.addEventListener('mouseleave', cancelHoldHandler);
    element.addEventListener('mouseup', cancelHoldHandler);
    
    element.addEventListener('touchstart', startHoldHandler, { passive: true });
    element.addEventListener('touchend', cancelHoldHandler);
}

form.addEventListener('submit', addTransaction);
init();

document.querySelectorAll('.interactive-element').forEach(attachHoldRecognizers);