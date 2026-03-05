document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('pnr-form');
    if (form) {
        form.addEventListener('submit', handlePNRSearch);
    }
});

function handlePNRSearch(e) {
    e.preventDefault();

    const input = document.getElementById('pnr-input').value.toUpperCase();
    const errorEl = document.getElementById('pnr-error');
    const resultSec = document.getElementById('pnr-result-section');

    errorEl.textContent = '';
    resultSec.style.display = 'none';

    if (!input || input.length !== 10) {
        errorEl.textContent = 'Please enter a valid 10-character PNR number.';
        return;
    }

    // Add visual loading state
    const btn = e.target.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Fetching...';

    setTimeout(() => {
        btn.innerHTML = originalText;

        const allBookings = JSON.parse(localStorage.getItem('railnova-bookings') || '[]');
        const booking = allBookings.find(b => b.pnr === input);

        if (booking) {
            renderPNRResult(booking);
        } else {
            errorEl.textContent = 'Invalid PNR Number. Booking not found.';
        }
    }, 800);
}

function renderPNRResult(booking) {
    const resultSec = document.getElementById('pnr-result-section');

    // Status color class
    let statusClass = 'cnf';
    if (booking.status === 'CANCELLED') statusClass = 'can';
    if (booking.status === 'WAITLISTED') statusClass = 'wl';

    let paxRows = '';
    booking.passengers.forEach((p, index) => {
        paxRows += `
            <tr>
                <td>Passenger ${index + 1}</td>
                <td>${p.name.split(' ')[0]}*** (${p.age})</td>
                <td><span class="badge-status ${statusClass}" style="padding: 0.25rem 0.75rem;">${booking.status === 'CONFIRMED' ? 'CNF' : booking.status}</span></td>
                <td>${booking.selectedClass}</td>
                <td>${booking.status === 'CANCELLED' ? '-' : p.seat}</td>
            </tr>
        `;
    });

    resultSec.innerHTML = `
        <div class="status-card">
            <div class="status-header">
                <h3 style="margin: 0;">PNR: <span style="font-family: monospace; color: var(--primary-color);">${booking.pnr}</span></h3>
                <span class="badge-status ${statusClass}"><i class="fa-solid fa-circle"></i> ${booking.status}</span>
            </div>
            
            <div class="route-info">
                <div>
                    <div style="color: var(--text-muted); font-size: 0.875rem; text-transform: uppercase;">Train</div>
                    <strong style="font-size: 1.125rem;">${booking.trainNumber} - ${booking.trainName}</strong>
                </div>
                
                <div style="text-align: center; flex: 1; padding: 0 2rem;">
                    <strong style="font-size: 1.25rem;">${booking.from.split('(')[0]} <i class="fa-solid fa-arrow-right-long" style="color: var(--primary-light);"></i> ${booking.to.split('(')[0]}</strong><br>
                    <span style="color: var(--text-muted); font-size: 0.875rem;"><i class="fa-regular fa-calendar"></i> ${new Date(booking.date).toDateString()}</span>
                </div>
                
                <div style="text-align: right;">
                    <div style="color: var(--text-muted); font-size: 0.875rem; text-transform: uppercase;">Class</div>
                    <strong style="font-size: 1.125rem;">${booking.selectedClass}</strong>
                </div>
            </div>

            <table class="pax-table">
                <thead>
                    <tr>
                        <th style="color: var(--text-muted);">S.No.</th>
                        <th style="color: var(--text-muted);">Passenger</th>
                        <th style="color: var(--text-muted);">Booking Status</th>
                        <th style="color: var(--text-muted);">Class</th>
                        <th style="color: var(--text-muted);">Coach/Seat</th>
                    </tr>
                </thead>
                <tbody>
                    ${paxRows}
                </tbody>
            </table>
            
            <div style="margin-top: 1.5rem; text-align: right;">
                 <span style="color: var(--text-muted); font-size: 0.875rem;">Total Fare: </span> 
                 <strong style="color: var(--primary-color);">₹${booking.finalAmount}</strong>
            </div>
        </div>
    `;

    resultSec.style.display = 'block';
}
