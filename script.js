
// ==================== DATA STORE ====================
let measurements = JSON.parse(localStorage.getItem('measurements')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let payments = JSON.parse(localStorage.getItem('payments')) || [];
let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];

// ==================== AUTH FUNCTIONS ====================
function togglePassVisibility(inputId, iconId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (!input || !icon) return;
    if (input.type === "password") {
        input.type = "text";
        icon.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
    } else {
        input.type = "password";
        icon.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`;
    }
}

function switchAuthTab(tab) {
    const loginContainer = document.getElementById('loginFormContainer');
    const registerContainer = document.getElementById('registerFormContainer');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const loginError = document.getElementById('loginError');
    const registerError = document.getElementById('registerError');
    const registerSuccess = document.getElementById('registerSuccess');

    if (tab === 'login') {
        loginContainer.style.display = 'block';
        registerContainer.style.display = 'none';
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginError.classList.remove('show');
        registerError.classList.remove('show');
        registerSuccess.classList.remove('show');
    } else {
        loginContainer.style.display = 'none';
        registerContainer.style.display = 'block';
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        loginError.classList.remove('show');
        registerError.classList.remove('show');
        registerSuccess.classList.remove('show');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const fullName = document.getElementById('regFullName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPass').value;
    const confirmPass = document.getElementById('regConfirmPass').value;
    const errorEl = document.getElementById('registerError');
    const successEl = document.getElementById('registerSuccess');

    // Validation
    if (password.length < 6) {
        errorEl.textContent = '❌ Password must be at least 6 characters!';
        errorEl.classList.add('show');
        successEl.classList.remove('show');
        return;
    }

    if (password !== confirmPass) {
        errorEl.textContent = '❌ Passwords do not match!';
        errorEl.classList.add('show');
        successEl.classList.remove('show');
        return;
    }

    // Check if email already registered
    if (registeredUsers.some(u => u.email === email)) {
        errorEl.textContent = '❌ This email is already registered!';
        errorEl.classList.add('show');
        successEl.classList.remove('show');
        return;
    }

    // Save user
    const user = {
        fullName,
        email,
        phone,
        password,
        createdAt: new Date().toISOString()
    };
    registeredUsers.push(user);
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

    // Show success
    errorEl.classList.remove('show');
    successEl.textContent = '✅ Registration successful! Please login.';
    successEl.classList.add('show');

    // Clear form
    document.getElementById('registerForm').reset();

    // Switch to login after 2 seconds
    setTimeout(() => {
        switchAuthTab('login');
        successEl.classList.remove('show');
    }, 2000);
}


function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPass').value;
    const errorEl = document.getElementById('loginError');

    // Check if user exists in registered users
    const user = registeredUsers.find(u => u.email === email && u.password === password);

    // Also allow default admin account
    if (user) {

        // Remove previous error message
        errorEl.classList.remove('show');

        // Hide login page
        const loginPage = document.getElementById('page-login');

        loginPage.classList.remove('active');
        loginPage.style.display = 'none';


        // Show navigation
        const mainNav = document.getElementById('mainNav');

        if (mainNav) {
            mainNav.classList.add('show');
        }


        // Show dashboard
        const dashboard = document.getElementById('page-dashboard');

        if (dashboard) {
            dashboard.classList.add('active');
            dashboard.style.display = 'block';
        }


        // Load dashboard data
        if (typeof loadDashboard === 'function') {
            loadDashboard();
        }


        // Store login state
        localStorage.setItem('isLoggedIn', 'true');

        localStorage.setItem('loggedInUser', email);


    } else {

        // Invalid login
        errorEl.textContent = '❌ Invalid email or password!';

        errorEl.classList.add('show');


        // Hide error after 3 seconds
        setTimeout(() => {

            errorEl.classList.remove('show');

        }, 3000);
    }
}

// ==================== CHECK LOGIN STATE ====================
function checkLoginState() {
    if (localStorage.getItem('isLoggedIn') === 'true') {
        document.getElementById('page-login').style.display = 'none';
        document.getElementById('page-login').classList.remove('active');
        document.getElementById('mainNav').classList.add('show');
        document.getElementById('page-dashboard').classList.add('active');
        loadDashboard();
    }
}

// ==================== PAGE NAVIGATION ====================
function showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    document.querySelectorAll('.nav-links button:not(.logout-btn)').forEach(b => b.classList.remove('active'));

    const buttons = document.querySelectorAll('.nav-links button:not(.logout-btn)');
    const pageMap = {
        'dashboard': 'Dashboard',
        'measurement': 'Measurement',
        'order': 'Order',
        'payment': 'Payment',
        'invoice': 'Invoice',
        'search': 'Search',
        'reports': 'Reports',
        'settings': 'Settings'
    };

    for (let btn of buttons) {
        if (btn.textContent.includes(pageMap[page])) {
            btn.classList.add('active');
            break;
        }
    }

    if (page === 'dashboard') loadDashboard();
    if (page === 'measurement') loadMeasurements();
    if (page === 'order') loadOrders();
    if (page === 'payment') { loadPayments(); updatePaymentSummary(); }
    if (page === 'reports') loadReports();
    if (page === 'settings') loadSettings();
}

// ==================== LOGOUT ====================
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('loggedInUser');
        document.getElementById('mainNav').classList.remove('show');
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById('page-login').style.display = 'flex';
        document.getElementById('page-login').classList.add('active');
        document.getElementById('loginForm').reset();
        document.getElementById('loginError').classList.remove('show');
    }
}

// ==================== DASHBOARD ====================
function loadDashboard() {
    const customers = new Set(orders.map(o => o.phone)).size;
    document.getElementById('dashCustomers').textContent = customers;
    document.getElementById('dashOrders').textContent = orders.length;

    let totalIncome = 0, totalDue = 0;
    orders.forEach(o => {
        totalIncome += parseFloat(o.total) || 0;
        totalDue += parseFloat(o.due) || 0;
    });
    document.getElementById('dashIncome').textContent = '৳' + totalIncome;
    document.getElementById('dashDue').textContent = '৳' + totalDue;

    const tbody = document.getElementById('dashOrdersTable');
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No orders found</td></tr>';
    } else {
        tbody.innerHTML = orders.slice(-5).reverse().map(o => `
            <tr>
                <td>${o.phone}</td>
                <td>${o.dressType}</td>
                <td>৳${o.total}</td>
                <td>৳${o.due}</td>
                <td><span class="badge ${o.due == 0 ? 'badge-paid' : 'badge-due'}">${o.due == 0 ? '✅ Paid' : '⚠️ Due'}</span></td>
            </tr>
        `).join('');
    }
}

// ==================== MEASUREMENT ====================
function saveMeasurement(e) {
    e.preventDefault();
    const data = {
        phone: document.getElementById('mPhone').value,
        dress: document.getElementById('mDress').value,
        chest: document.getElementById('mChest').value,
        waist: document.getElementById('mWaist').value,
        shoulder: document.getElementById('mShoulder').value,
        sleeve: document.getElementById('mSleeve').value,
        neck: document.getElementById('mNeck').value,
        hip: document.getElementById('mHip').value,
        length: document.getElementById('mLength').value,
        bottom: document.getElementById('mBottom').value,
        collar: document.getElementById('mCollar').value,
        cuff: document.getElementById('mCuff').value,
        notes: document.getElementById('mNotes').value
    };
    measurements.push(data);
    localStorage.setItem('measurements', JSON.stringify(measurements));
    alert('✅ Measurement saved successfully!');
    document.getElementById('measureForm').reset();
    loadMeasurements();
}

function loadMeasurements() {
    const tbody = document.getElementById('measurementTable');
    if (measurements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No measurements found</td></tr>';
    } else {
        tbody.innerHTML = measurements.map(m => `
            <tr>
                <td>${m.phone}</td>
                <td>${m.dress}</td>
                <td>${m.chest || '-'}</td>
                <td>${m.waist || '-'}</td>
                <td>${m.shoulder || '-'}</td>
                <td>${m.sleeve || '-'}</td>
            </tr>
        `).join('');
    }
}

function searchMeasurement() {
    const query = document.getElementById('mSearch').value.toLowerCase();
    const filtered = measurements.filter(m => m.phone.includes(query));
    const tbody = document.getElementById('measurementTable');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No results found</td></tr>';
    } else {
        tbody.innerHTML = filtered.map(m => `
            <tr>
                <td>${m.phone}</td>
                <td>${m.dress}</td>
                <td>${m.chest || '-'}</td>
                <td>${m.waist || '-'}</td>
                <td>${m.shoulder || '-'}</td>
                <td>${m.sleeve || '-'}</td>
            </tr>
        `).join('');
    }
}

// ==================== ORDER ====================
function calculateDue() {
    const total = parseFloat(document.getElementById('oTotal').value) || 0;
    const advance = parseFloat(document.getElementById('oAdvance').value) || 0;
    document.getElementById('oDue').value = (total - advance).toFixed(2);
}

function saveOrder(e) {
    e.preventDefault();
    const data = {
        phone: document.getElementById('oPhone').value,
        dressCode: document.getElementById('oDressCode').value,
        dressType: document.getElementById('oDressType').value,
        pieces: document.getElementById('oPieces').value || 1,
        orderDate: document.getElementById('oOrderDate').value || new Date().toISOString().split('T')[0],
        deliveryDate: document.getElementById('oDeliveryDate').value,
        fabric: document.getElementById('oFabric').value,
        total: document.getElementById('oTotal').value,
        advance: document.getElementById('oAdvance').value || 0,
        due: document.getElementById('oDue').value
    };
    orders.push(data);
    localStorage.setItem('orders', JSON.stringify(orders));
    alert('✅ Order saved successfully!');
    document.getElementById('orderForm').reset();
    loadOrders();
}

function loadOrders() {
    const tbody = document.getElementById('orderTable');
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No orders found</td></tr>';
    } else {
        tbody.innerHTML = orders.map(o => `
            <tr>
                <td>${o.phone}</td>
                <td>${o.dressType}</td>
                <td>${o.dressCode}</td>
                <td>${o.deliveryDate || '-'}</td>
                <td>৳${o.total}</td>
                <td>৳${o.due}</td>
            </tr>
        `).join('');
    }
}
// ==================== PAYMENT FUNCTIONS ====================

// Load customer data when phone number is entered
function loadCustomerData() {

    const phone = document.getElementById('pPhone').value.trim();

    // If phone is empty
    if (!phone) {
        clearPaymentForm();
        return;
    }


    // Find order for this customer
    const order = orders.find(o => o.phone === phone);

    if (!order) {

        alert('⚠️ No order found for this phone number! Please create an order first.');

        clearPaymentForm();

        return;
    }


    // Find all previous payments for this customer
    const customerPayments = payments.filter(
        p => p.phone === phone
    );


    // Calculate total previous paid amount
    const totalPaidSoFar = customerPayments.reduce(
        (sum, p) => sum + (parseFloat(p.paid) || 0),
        0
    );


    // Get total bill from order
    const totalBill = parseFloat(order.total) || 0;


    // ==================== FILL FORM ====================

    // Customer name
    document.getElementById('pCustomerName').value =
        order.customerName ||
        order.name ||
        'Customer';


    // Dress type
    document.getElementById('pDressType').value =
        order.dressType || 'N/A';


    // Total bill
    document.getElementById('pTotalBill').value =
        totalBill.toFixed(2);


    // Previous paid
    document.getElementById('pPreviousPaid').value =
        totalPaidSoFar.toFixed(2);


    // Reset current payment
    document.getElementById('pCurrentPayment').value = '';


    // Reset total paid
    document.getElementById('pTotalPaid').value =
        totalPaidSoFar.toFixed(2);


    // Calculate initial due
    // Due = Total Bill - Previous Paid
    const initialDue = Math.max(
        0,
        totalBill - totalPaidSoFar
    );


    document.getElementById('pDueAmount').value =
        initialDue.toFixed(2);


    // Set default payment date
    const paymentDate =
        document.getElementById('pPaymentDate');

    if (!paymentDate.value) {

        paymentDate.value =
            new Date().toISOString().split('T')[0];

    }
}


// ==================== CLEAR PAYMENT FORM ====================

function clearPaymentForm() {

    document.getElementById('pCustomerName').value = '';

    document.getElementById('pDressType').value = '';

    document.getElementById('pTotalBill').value = '';

    document.getElementById('pPreviousPaid').value = '';

    document.getElementById('pCurrentPayment').value = '';

    document.getElementById('pTotalPaid').value = '';

    document.getElementById('pDueAmount').value = '';
}


// ==================== CALCULATE PAYMENT ====================

function calculatePayment() {

    // Get total bill
    const totalBill =
        parseFloat(
            document.getElementById('pTotalBill').value
        ) || 0;


    // Get previous paid amount
    const previousPaid =
        parseFloat(
            document.getElementById('pPreviousPaid').value
        ) || 0;


    // Get current payment
    const currentPayment =
        parseFloat(
            document.getElementById('pCurrentPayment').value
        ) || 0;


    // Calculate maximum amount that can be paid
    const currentDue =
        Math.max(
            0,
            totalBill - previousPaid
        );


    // ==================== VALIDATION ====================

    // Current payment cannot be negative
    if (currentPayment < 0) {

        document.getElementById('pCurrentPayment').value = 0;

        return;
    }


    // Current payment cannot be greater than current due
    if (currentPayment > currentDue) {

        alert(
            '⚠️ Current payment cannot be greater than due amount!'
        );


        document.getElementById('pCurrentPayment').value =
            currentDue.toFixed(2);


        // Since full due is paid
        document.getElementById('pTotalPaid').value =
            totalBill.toFixed(2);


        document.getElementById('pDueAmount').value =
            '0.00';


        return;
    }


    // ==================== CALCULATION ====================

    // Total Paid
    // = Previous Paid + Current Payment
    const totalPaid =
        previousPaid + currentPayment;


    // Due Amount
    // = Total Bill - (Previous Paid + Current Payment)
    const dueAmount =
        Math.max(
            0,
            totalBill - totalPaid
        );


    // ==================== UPDATE FORM ====================

    document.getElementById('pTotalPaid').value =
        totalPaid.toFixed(2);


    document.getElementById('pDueAmount').value =
        dueAmount.toFixed(2);
}

// Save payment
function savePayment(e) {
    e.preventDefault();

    const phone = document.getElementById('pPhone').value.trim();
    const currentPayment = parseFloat(document.getElementById('pCurrentPayment').value) || 0;

    if (!phone) {
        alert('⚠️ Please enter a phone number!');
        return;
    }

    if (currentPayment <= 0) {
        alert('⚠️ Please enter a valid payment amount!');
        return;
    }

    // Check if order exists
    const order = orders.find(o => o.phone === phone);
    if (!order) {
        alert('⚠️ No order found for this phone number!');
        return;
    }

    // Create payment object
    const paymentData = {
        date: document.getElementById('pPaymentDate').value || new Date().toISOString().split('T')[0],
        phone: phone,
        name: document.getElementById('pCustomerName').value || 'Customer',
        dress: document.getElementById('pDressType').value || 'N/A',
        total: document.getElementById('pTotalBill').value || '0',
        paid: document.getElementById('pTotalPaid').value || currentPayment.toFixed(2),
        due: document.getElementById('pDueAmount').value || '0',
        method: document.getElementById('pPaymentMethod').value,
        transaction: document.getElementById('pTransactionId').value || 'N/A',
        notes: document.getElementById('pNotes').value || ''
    };

    // Save to array
    payments.push(paymentData);
    localStorage.setItem('payments', JSON.stringify(payments));

    // Update order due amount
    const orderIndex = orders.indexOf(order);
    if (orderIndex !== -1) {
        orders[orderIndex].due = paymentData.due;
        localStorage.setItem('orders', JSON.stringify(orders));
    }

    alert('✅ Payment saved successfully!');
    document.getElementById('paymentForm').reset();
    clearPaymentForm();
    document.getElementById('pPaymentDate').value = new Date().toISOString().split('T')[0];
    loadPayments();
    updatePaymentSummary();
}

// Load all payments
function loadPayments() {
    const tbody = document.getElementById('paymentTable');

    if (!payments || payments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;padding:30px;color:#94a3b8;">
                    💳 No payments found. Add your first payment!
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = payments.map((p, index) => {
        const due = parseFloat(p.due) || 0;
        const paid = parseFloat(p.paid) || 0;
        const total = parseFloat(p.total) || 0;

        let status, badgeClass;
        if (due === 0) {
            status = 'Paid';
            badgeClass = 'badge-paid';
        } else if (paid > 0) {
            status = 'Partial';
            badgeClass = 'badge-partial';
        } else {
            status = 'Due';
            badgeClass = 'badge-due';
        }

        return `
            <tr>
                <td>${p.date || '-'}</td>
                <td><strong>${p.phone}</strong></td>
                <td>${p.name || 'Customer'}</td>
                <td>${p.dress || 'N/A'}</td>
                <td>৳${total.toFixed(2)}</td>
                <td>৳${paid.toFixed(2)}</td>
                <td>৳${due.toFixed(2)}</td>
                <td>${p.method || 'Cash'}</td>
                <td><span class="badge ${badgeClass}">${status}</span></td>
                <td>
                    <button class="invoice-btn" onclick="showInvoice(${index})" style="background:#16a34a;color:white;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;width:auto;font-size:12px;margin-bottom:4px;">🧾 Invoice</button>
                    <button class="delete-btn" onclick="deletePayment(${index})">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Update payment summary
function updatePaymentSummary() {
    let totalBill = 0, totalPaid = 0, totalDue = 0;
    let pendingCount = 0;

    payments.forEach(p => {
        const bill = parseFloat(p.total) || 0;
        const paid = parseFloat(p.paid) || 0;
        const due = parseFloat(p.due) || 0;

        totalBill += bill;
        totalPaid += paid;
        totalDue += due;

        if (due > 0) pendingCount++;
    });

    document.getElementById('totalBillCard').textContent = '৳' + totalBill.toFixed(2);
    document.getElementById('totalPaidCard').textContent = '৳' + totalPaid.toFixed(2);
    document.getElementById('totalDueCard').textContent = '৳' + totalDue.toFixed(2);
    document.getElementById('pendingCount').textContent = pendingCount;
}

// Search payments
function searchPayment() {
    const query = document.getElementById('pSearch').value.toLowerCase().trim();

    if (!query) {
        loadPayments();
        return;
    }

    const filtered = payments.filter(p =>
        p.phone.includes(query) ||
        p.name.toLowerCase().includes(query)
    );

    const tbody = document.getElementById('paymentTable');

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;padding:30px;color:#94a3b8;">
                    🔍 No payments found for "${query}"
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map((p, index) => {
        const due = parseFloat(p.due) || 0;
        const paid = parseFloat(p.paid) || 0;
        const total = parseFloat(p.total) || 0;

        let status, badgeClass;
        if (due === 0) {
            status = 'Paid';
            badgeClass = 'badge-paid';
        } else if (paid > 0) {
            status = 'Partial';
            badgeClass = 'badge-partial';
        } else {
            status = 'Due';
            badgeClass = 'badge-due';
        }

        const originalIndex = payments.indexOf(p);

        return `
            <tr>
                <td>${p.date || '-'}</td>
                <td><strong>${p.phone}</strong></td>
                <td>${p.name || 'Customer'}</td>
                <td>${p.dress || 'N/A'}</td>
                <td>৳${total.toFixed(2)}</td>
                <td>৳${paid.toFixed(2)}</td>
                <td>৳${due.toFixed(2)}</td>
                <td>${p.method || 'Cash'}</td>
                <td><span class="badge ${badgeClass}">${status}</span></td>
                <td>
                    <button class="invoice-btn" onclick="showInvoice(${originalIndex})" style="background:#16a34a;color:white;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;width:auto;font-size:12px;margin-bottom:4px;">🧾 Invoice</button>
                    <button class="delete-btn" onclick="deletePayment(${originalIndex})">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Filter payments by status
function filterPayments() {
    const filter = document.getElementById('pStatusFilter').value;

    if (filter === 'All') {
        loadPayments();
        return;
    }

    const filtered = payments.filter(p => {
        const due = parseFloat(p.due) || 0;
        const paid = parseFloat(p.paid) || 0;

        if (filter === 'Paid') return due === 0;
        if (filter === 'Partial') return paid > 0 && due > 0;
        if (filter === 'Due') return paid === 0 && due > 0;
        return true;
    });

    const tbody = document.getElementById('paymentTable');

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;padding:30px;color:#94a3b8;">
                    🔍 No ${filter} payments found
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map((p, index) => {
        const due = parseFloat(p.due) || 0;
        const paid = parseFloat(p.paid) || 0;
        const total = parseFloat(p.total) || 0;

        let status, badgeClass;
        if (due === 0) {
            status = 'Paid';
            badgeClass = 'badge-paid';
        } else if (paid > 0) {
            status = 'Partial';
            badgeClass = 'badge-partial';
        } else {
            status = 'Due';
            badgeClass = 'badge-due';
        }

        const originalIndex = payments.indexOf(p);

        return `
            <tr>
                <td>${p.date || '-'}</td>
                <td><strong>${p.phone}</strong></td>
                <td>${p.name || 'Customer'}</td>
                <td>${p.dress || 'N/A'}</td>
                <td>৳${total.toFixed(2)}</td>
                <td>৳${paid.toFixed(2)}</td>
                <td>৳${due.toFixed(2)}</td>
                <td>${p.method || 'Cash'}</td>
                <td><span class="badge ${badgeClass}">${status}</span></td>
                <td>
                    <button class="invoice-btn" onclick="showInvoice(${originalIndex})" style="background:#16a34a;color:white;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;width:auto;font-size:12px;margin-bottom:4px;">🧾 Invoice</button>
                    <button class="delete-btn" onclick="deletePayment(${originalIndex})">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Delete payment
function deletePayment(index) {
    if (!confirm('⚠️ Are you sure you want to delete this payment?')) {
        return;
    }

    const payment = payments[index];
    if (!payment) return;

    // Remove from array
    payments.splice(index, 1);
    localStorage.setItem('payments', JSON.stringify(payments));

    // Update order due if exists
    const order = orders.find(o => o.phone === payment.phone);
    if (order) {
        const customerPayments = payments.filter(p => p.phone === payment.phone);
        const totalPaid = customerPayments.reduce((sum, p) => sum + (parseFloat(p.paid) || 0), 0);
        const totalBill = parseFloat(order.total) || 0;
        order.due = (totalBill - totalPaid).toFixed(2);
        localStorage.setItem('orders', JSON.stringify(orders));
    }

    alert('✅ Payment deleted successfully!');
    loadPayments();
    updatePaymentSummary();
}

// ==================== INVOICE ====================
// FIX: this function used to be defined TWICE in the file. The first
// definition (a simpler version without measurement lookup or the
// `currentInvoice` localStorage entry needed by downloadInvoice()) was
// silently overwritten by the second one at runtime. That's harmless in
// modern browsers but it's dead code that hides the real implementation and
// is confusing to maintain, so the duplicate has been removed and only the
// complete version below is kept.
function showInvoice(index) {
    const payment = payments[index];
    if (!payment) {
        alert('❌ Payment not found!');
        return;
    }

    // Find the order for this customer
    const order = orders.find(o => o.phone === payment.phone);

    // Get customer measurements
    const measurement = measurements.find(m => m.phone === payment.phone);

    // Generate Invoice Number
    const invoiceNo = 'INV-' + String(index + 1).padStart(4, '0') + '-' + new Date().getFullYear();

    // Get shop info
    const shopName = localStorage.getItem('shopName') || 'Top Ten Plus Tailors & Fabrics';
    const shopPhone = localStorage.getItem('shopPhone') || '01XXXXXXXXX';
    const shopAddress = localStorage.getItem('shopAddress') || 'Dhaka, Bangladesh';

    // Update shop info in invoice
    document.querySelector('.invoice .header h1').textContent = '✂️ ' + shopName;
    document.getElementById('shopPhoneDisplay').textContent = shopPhone;
    document.getElementById('shopAddressDisplay').textContent = shopAddress;

    // Fill Customer Information
    document.getElementById('invCustomerName').textContent = payment.name || 'Customer';
    document.getElementById('invCustomerPhone').textContent = payment.phone;
    document.getElementById('invCustomerAddress').textContent = measurement?.address || 'Not Provided';

    // Fill Order Information
    document.getElementById('invInvoiceNo').textContent = invoiceNo;
    document.getElementById('invOrderDate').textContent = order?.orderDate || payment.date || new Date().toLocaleDateString();
    document.getElementById('invDeliveryDate').textContent = order?.deliveryDate || 'Not Set';
    document.getElementById('invFabric').textContent = order?.fabric || 'N/A';

    // Calculate unit price
    const pieces = parseInt(order?.pieces) || 1;
    const total = parseFloat(payment.total) || 0;
    const unitPrice = (total / pieces).toFixed(2);

    // Fill Order Details
    document.getElementById('invDressType').textContent = payment.dress || order?.dressType || 'N/A';
    document.getElementById('invPieces').textContent = pieces;
    document.getElementById('invUnitPrice').textContent = '৳' + unitPrice;
    document.getElementById('invTotalBill').textContent = '৳' + payment.total;
    document.getElementById('invPaidAmount').textContent = '৳' + payment.paid;
    document.getElementById('invDueAmount').textContent = '৳' + payment.due;

    // Fill Payment Details
    document.getElementById('invMethod').textContent = payment.method || 'Cash';
    document.getElementById('invTrx').textContent = payment.transaction || 'N/A';
    document.getElementById('invPaymentDate').textContent = payment.date || new Date().toLocaleDateString();
    document.getElementById('invNotes').textContent = payment.notes || 'None';

    // Status
    const status = parseFloat(payment.due) == 0 ? '✅ Paid' : parseFloat(payment.paid) > 0 ? '🟡 Partial' : '🔴 Due';
    const statusColor = parseFloat(payment.due) == 0 ? '#16a34a' : parseFloat(payment.paid) > 0 ? '#ca8a04' : '#dc2626';
    document.getElementById('invStatus').textContent = status;
    document.getElementById('invStatus').style.color = statusColor;

    // Navigate to invoice page
    showPage('invoice');

    // Store current invoice for print/download
    localStorage.setItem('currentInvoice', JSON.stringify({
        payment,
        order,
        measurement,
        invoiceNo,
        shopName,
        shopPhone,
        shopAddress
    }));
}

// ==================== DOWNLOAD INVOICE AS TEXT ====================
function downloadInvoice() {
    const invoiceData = localStorage.getItem('currentInvoice');
    if (!invoiceData) {
        alert('❌ No invoice to download!');
        return;
    }

    const data = JSON.parse(invoiceData);
    const { payment, order, invoiceNo, shopName, shopPhone, shopAddress } = data;

    const text = `
╔══════════════════════════════════════════════════════╗
║              ${shopName}              ║
║              Professional Tailoring Service          ║
║              📞 ${shopPhone}                         ║
║              📍 ${shopAddress}                       ║
╚══════════════════════════════════════════════════════╝

📋 INVOICE #${invoiceNo}
📅 Date: ${payment.date}

👤 CUSTOMER INFORMATION
─────────────────────────────────────────────
Name    : ${payment.name}
Phone   : ${payment.phone}
Address : ${payment.address || 'N/A'}

📦 ORDER DETAILS
─────────────────────────────────────────────
Dress   : ${payment.dress}
Pieces  : ${order?.pieces || 1}
Total   : ৳${payment.total}
Paid    : ৳${payment.paid}
Due     : ৳${payment.due}

💳 PAYMENT DETAILS
─────────────────────────────────────────────
Method  : ${payment.method}
Transaction : ${payment.transaction || 'N/A'}
Status  : ${parseFloat(payment.due) == 0 ? '✅ PAID' : parseFloat(payment.paid) > 0 ? '🟡 PARTIAL' : '🔴 DUE'}

${parseFloat(payment.due) > 0 ? '⚠️ Please pay the due amount: ৳' + payment.due : '✅ Invoice fully paid'}

─────────────────────────────────────────────
🙏 Thank you for your business!
Visit Again
─────────────────────────────────────────────
    `;

    // Create and download text file
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice_${invoiceNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ==================== SEARCH ====================
function searchCustomer() {
    const phone = document.getElementById('searchPhone').value;
    const result = document.getElementById('searchResult');

    if (!phone) {
        result.innerHTML = '<div class="box"><p>⚠️ Please enter a phone number.</p></div>';
        return;
    }

    const order = orders.find(o => o.phone === phone);
    const measurement = measurements.find(m => m.phone === phone);

    if (!order && !measurement) {
        result.innerHTML = '<div class="box"><p>❌ No customer found with this phone number.</p></div>';
        return;
    }

    let html = '<div class="box"><h3>👤 Customer Details</h3>';
    if (order) {
        html += `
            <p><b>📱 Phone:</b> ${order.phone}</p>
            <p><b>👗 Dress:</b> ${order.dressType}</p>
            <p><b>💰 Total Bill:</b> ৳${order.total}</p>
            <p><b>💳 Due:</b> ৳${order.due}</p>
            <p><b>📅 Delivery:</b> ${order.deliveryDate || 'Not set'}</p>
        `;
    }
    if (measurement) {
        html += `
            <h4 style="margin-top:15px;">📏 Measurements</h4>
            <p><b>Chest:</b> ${measurement.chest || '-'}</p>
            <p><b>Waist:</b> ${measurement.waist || '-'}</p>
            <p><b>Shoulder:</b> ${measurement.shoulder || '-'}</p>
            <p><b>Sleeve:</b> ${measurement.sleeve || '-'}</p>
        `;
    }
    html += '</div>';
    result.innerHTML = html;
}

// ==================== REPORTS ====================
function loadReports() {
    const customers = new Set(orders.map(o => o.phone)).size;
    document.getElementById('rTotalCustomers').textContent = customers;
    document.getElementById('rTotalOrders').textContent = orders.length;

    let totalIncome = 0, totalDue = 0;
    orders.forEach(o => {
        totalIncome += parseFloat(o.total) || 0;
        totalDue += parseFloat(o.due) || 0;
    });
    document.getElementById('rTotalIncome').textContent = '৳' + totalIncome.toFixed(2);
    document.getElementById('rTotalDue').textContent = '৳' + totalDue.toFixed(2);

    const orderTbody = document.getElementById('rOrderReport');
    if (orders.length === 0) {
        orderTbody.innerHTML = '<tr><td colspan="5">No orders found</td></tr>';
    } else {
        orderTbody.innerHTML = orders.map(o => `
            <tr>
                <td>${o.phone}</td>
                <td>${o.dressType}</td>
                <td>৳${o.total}</td>
                <td>৳${o.due}</td>
                <td>${o.deliveryDate || '-'}</td>
            </tr>
        `).join('');
    }

    const paymentTbody = document.getElementById('rPaymentReport');
    if (payments.length === 0) {
        paymentTbody.innerHTML = '<tr><td colspan="5">No payments found</td></tr>';
    } else {
        paymentTbody.innerHTML = payments.map(p => {
            const status = parseFloat(p.due) == 0 ? 'Paid' : parseFloat(p.paid) > 0 ? 'Partial' : 'Due';
            return `
                <tr>
                    <td>${p.date}</td>
                    <td>${p.name}</td>
                    <td>৳${p.paid}</td>
                    <td>${p.method}</td>
                    <td><span class="badge ${status === 'Paid' ? 'badge-paid' : status === 'Partial' ? 'badge-partial' : 'badge-due'}">${status}</span></td>
                </tr>
            `;
        }).join('');
    }
}

// ==================== SETTINGS ====================
function loadSettings() {
    document.getElementById('shopName').value = localStorage.getItem('shopName') || '';
    document.getElementById('shopPhone').value = localStorage.getItem('shopPhone') || '';
    document.getElementById('shopAddress').value = localStorage.getItem('shopAddress') || '';
    document.getElementById('adminName').value = localStorage.getItem('adminName') || '';
}

function saveShop() {
    localStorage.setItem('shopName', document.getElementById('shopName').value);
    localStorage.setItem('shopPhone', document.getElementById('shopPhone').value);
    localStorage.setItem('shopAddress', document.getElementById('shopAddress').value);
    alert('✅ Shop information saved!');
}

function changePassword() {
    const newPass = document.getElementById('newPassword').value;
    if (newPass.length < 4) {
        alert('⚠️ Password must be at least 4 characters!');
        return;
    }
    localStorage.setItem('adminPassword', newPass);
    alert('✅ Password changed successfully!');
    document.getElementById('newPassword').value = '';
}

function enableDarkMode() {
    document.body.classList.add('dark-mode');
    localStorage.setItem('darkMode', 'true');
}

function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    localStorage.setItem('darkMode', 'false');
}

function backupData() {
    const data = {
        measurements, orders, payments,
        shopName: localStorage.getItem('shopName'),
        shopPhone: localStorage.getItem('shopPhone'),
        shopAddress: localStorage.getItem('shopAddress'),
        adminName: localStorage.getItem('adminName'),
        backupDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    alert('✅ Backup downloaded successfully!');
}

function clearAllData() {
    if (confirm('⚠️ Are you sure? This will delete ALL data!')) {
        if (confirm('❌ This cannot be undone! Are you absolutely sure?')) {
            measurements = [];
            orders = [];
            payments = [];
            localStorage.clear();
            alert('🗑️ All data cleared!');
            location.reload();
        }
    }
}

// ==================== INITIALIZATION ====================
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

document.addEventListener('DOMContentLoaded', function () {
    checkLoginState();
    loadMeasurements();
    loadOrders();
    loadPayments();
    updatePaymentSummary();
});

console.log('✅ Top Ten Plus Tailors & Fabrics System Loaded!');
console.log('📊 Data:', { measurements: measurements.length, orders: orders.length, payments: payments.length });
console.log('👥 Registered Users:', registeredUsers.length);
console.log('🔑 Default Admin: admin@admin.com / admin123');
