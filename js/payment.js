document.addEventListener('DOMContentLoaded', () => {
    initPaymentGate();
});

let bookingData = null;
const convenienceFee = 35.40;
let finalAmount = 0;

function initPaymentGate() {
    const dataStr = localStorage.getItem('railnova-current-booking');
    if (!dataStr) {
        window.location.href = 'index.html';
        return;
    }

    bookingData = JSON.parse(dataStr);
    finalAmount = bookingData.totalAmount + convenienceFee;

    updateOrderSummary();
    setupPaymentTabs();
    setupCardFormatting();

    // Attach submit handlers
    document.getElementById('payment-form').addEventListener('submit', processPayment);
    document.querySelectorAll('.method-content form:not(#payment-form)').forEach(form => {
        form.addEventListener('submit', processPayment);
    });
}

function updateOrderSummary() {
    document.getElementById('sum-train').textContent = `${bookingData.trainNumber} - ${bookingData.trainName}`;
    document.getElementById('sum-journey').textContent = `${bookingData.from.split('(')[0]} to ${bookingData.to.split('(')[0]}`;
    document.getElementById('sum-date').textContent = new Date(bookingData.date).toLocaleDateString('en-GB');
    document.getElementById('sum-pax').textContent = bookingData.totalPassengers;
    document.getElementById('sum-fare').textContent = `₹${bookingData.totalAmount}`;
    document.getElementById('sum-total').textContent = `₹${finalAmount.toFixed(2)}`;

    // Update button amounts
    document.querySelectorAll('.final-amt').forEach(el => {
        el.textContent = `₹${finalAmount.toFixed(2)}`;
    });
}

function setupPaymentTabs() {
    const tabs = document.querySelectorAll('.method-tab');
    const contents = document.querySelectorAll('.method-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active from all
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            // Add to clicked
            tab.classList.add('active');
            const target = document.getElementById(tab.dataset.target);
            if (target) target.classList.add('active');
        });
    });
}

function setupCardFormatting() {
    const numInput = document.getElementById('cc-num');
    const nameInput = document.getElementById('cc-name');
    const expInput = document.getElementById('cc-exp');

    const dispNum = document.getElementById('display-num');
    const dispName = document.getElementById('display-name');
    const dispExp = document.getElementById('display-exp');

    if (numInput) {
        numInput.addEventListener('input', (e) => {
            // Format with spaces
            let val = e.target.value.replace(/\D/g, '');
            val = val.replace(/(.{4})/g, '$1 ').trim();
            e.target.value = val;

            dispNum.textContent = val || '•••• •••• •••• ••••';
        });
    }

    if (nameInput) {
        nameInput.addEventListener('input', (e) => {
            dispName.textContent = e.target.value.toUpperCase() || 'CARDHOLDER NAME';
        });
    }

    if (expInput) {
        expInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 2) {
                val = val.substring(0, 2) + '/' + val.substring(2, 4);
            }
            e.target.value = val;
            dispExp.textContent = val || 'MM/YY';
        });
    }
}

function processPayment(e) {
    e.preventDefault();

    const overlay = document.getElementById('processing-overlay');
    const dynamicText = document.getElementById('processing-text');
    overlay.classList.add('active');

    // Sequence of mock statuses
    setTimeout(() => { dynamicText.textContent = "Connecting to Bank Gateway..."; }, 1500);
    setTimeout(() => { dynamicText.textContent = "Authenticating Payment..."; }, 3000);
    setTimeout(() => { dynamicText.textContent = "Processing Transaction..."; }, 4500);

    setTimeout(() => {
        finalizeBooking();
    }, 6000);
}

function finalizeBooking() {
    // Generate PNR
    const pnr = generatePNR();
    bookingData.pnr = pnr;
    bookingData.bookingDate = new Date().toISOString();
    bookingData.status = 'CONFIRMED';
    bookingData.finalAmount = finalAmount;

    // Load existing bookings or start array
    const bookingsStr = localStorage.getItem('railnova-bookings') || '[]';
    const allBookings = JSON.parse(bookingsStr);

    allBookings.push(bookingData);
    localStorage.setItem('railnova-bookings', JSON.stringify(allBookings));

    // Also save as "last confirmed booking" for the success page
    localStorage.setItem('railnova-last-ticket', JSON.stringify(bookingData));

    // Clear current working booking
    localStorage.removeItem('railnova-current-booking');

    window.location.href = 'ticket-confirmation.html';
}
