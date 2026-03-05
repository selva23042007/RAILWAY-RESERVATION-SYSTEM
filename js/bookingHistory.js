document.addEventListener('DOMContentLoaded', () => {
    initBookingHistory();
});

let allBookings = [];
let currentCancelPNR = null;

function initBookingHistory() {
    const currentUser = JSON.parse(localStorage.getItem('railnova-current-user'));

    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    const storedBookings = localStorage.getItem('railnova-bookings');
    if (storedBookings) {
        // In a real app, filter by user ID. For our simulation, we just show all if demo, or filter if we had strict auth mapping.
        // We'll filter by matching the contactEmail to currentUser email.
        const parsed = JSON.parse(storedBookings);
        allBookings = parsed.filter(b => b.contactEmail === currentUser.email);
    }

    renderBookings();

    // Modal Listeners
    document.getElementById('abort-cancel-btn').addEventListener('click', closeCancelModal);
    document.getElementById('confirm-cancel-btn').addEventListener('click', processCancellation);
}

function renderBookings() {
    const container = document.getElementById('bookings-container');
    container.innerHTML = '';

    if (allBookings.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-ticket-simple" style="font-size: 4rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <h3 style="margin-bottom: 0.5rem;">No Bookings Found</h3>
                <p style="color: var(--text-muted); margin-bottom: 1.5rem;">You haven't booked any train tickets yet.</p>
                <button class="btn btn-primary" onclick="window.location.href='search-train.html'">Book a Ticket</button>
            </div>
        `;
        return;
    }

    // Sort by booking date descending
    allBookings.sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));

    allBookings.forEach(booking => {
        const isCancelled = booking.status === 'CANCELLED';
        const cardClass = isCancelled ? 'style="opacity: 0.8;"' : '';
        const badgeClass = isCancelled ? 'can' : 'cnf';

        const card = document.createElement('div');
        card.className = 'booking-card';
        card.innerHTML = `
            <div class="booking-header" ${cardClass}>
                <div>
                    <span class="pnr-number">${booking.pnr}</span>
                    <span class="status-badge ${badgeClass}" style="margin-left: 1rem;">${booking.status}</span>
                </div>
                <div class="booking-date">
                    Booked on: ${new Date(booking.bookingDate).toLocaleDateString('en-GB')}
                </div>
            </div>
            
            <div class="booking-body" ${cardClass}>
                <div>
                    <div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 0.25rem;">Train</div>
                    <strong style="font-size: 1.125rem;">${booking.trainNumber} - ${booking.trainName}</strong>
                </div>
                
                <div>
                    <div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 0.25rem;">Journey Date</div>
                    <strong>${new Date(booking.date).toDateString()}</strong>
                </div>
                
                <div>
                    <div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 0.25rem;">Route</div>
                    <strong>${booking.from.split('(')[0]} <i class="fa-solid fa-arrow-right" style="font-size: 0.75rem;"></i> ${booking.to.split('(')[0]}</strong>
                </div>
            </div>
            
            <div class="booking-actions">
                ${!isCancelled ? `
                    <button class="btn btn-outline btn-sm" onclick="viewTicket('${booking.pnr}')"><i class="fa-solid fa-eye"></i> View</button>
                    <button class="btn btn-outline btn-sm" style="color: var(--danger); border-color: var(--danger);" onclick="openCancelModal('${booking.pnr}')"><i class="fa-solid fa-xmark"></i> Cancel Ticket</button>
                ` : `
                    <button class="btn btn-outline btn-sm" disabled><i class="fa-solid fa-ban"></i> Cancelled</button>
                `}
            </div>
        `;

        container.appendChild(card);
    });
}

window.viewTicket = function (pnr) {
    const booking = allBookings.find(b => b.pnr === pnr);
    if (booking) {
        localStorage.setItem('railnova-last-ticket', JSON.stringify(booking));
        window.location.href = 'ticket-confirmation.html';
    }
};

window.openCancelModal = function (pnr) {
    currentCancelPNR = pnr;
    document.getElementById('cancel-pnr-display').textContent = pnr;
    const modal = document.getElementById('cancel-modal');
    modal.style.display = 'flex';
};

window.closeCancelModal = function () {
    currentCancelPNR = null;
    const modal = document.getElementById('cancel-modal');
    modal.style.display = 'none';
};

window.processCancellation = function () {
    if (!currentCancelPNR) return;

    // Update local booking
    const bookingIndex = allBookings.findIndex(b => b.pnr === currentCancelPNR);
    if (bookingIndex > -1) {
        allBookings[bookingIndex].status = 'CANCELLED';
    }

    // Update global datastore
    const globalBookings = JSON.parse(localStorage.getItem('railnova-bookings') || '[]');
    const globalIndex = globalBookings.findIndex(b => b.pnr === currentCancelPNR);
    if (globalIndex > -1) {
        globalBookings[globalIndex].status = 'CANCELLED';
        localStorage.setItem('railnova-bookings', JSON.stringify(globalBookings));
    }

    closeCancelModal();
    renderBookings();

    // Notification
    alert(`Ticket ${currentCancelPNR} cancelled successfully. Refund will be processed in 3-5 business days.`);
};
