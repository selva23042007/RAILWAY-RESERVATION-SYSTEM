document.addEventListener('DOMContentLoaded', () => {
    initSeatSelection();
});

let bookingData = null;
let selectedSeats = [];
const COLS = 4; // Basic 2+2 seating for most classes for simplicity
const ROWS = 15;

// Elements
const layoutGrid = document.getElementById('coach-layout-grid');
const selectedSeatsContainer = document.getElementById('selected-seats-list');
const proceedBtn = document.getElementById('proceed-btn');

function initSeatSelection() {
    const dataStr = localStorage.getItem('railnova-current-booking');
    if (!dataStr) {
        window.location.href = 'index.html';
        return;
    }

    bookingData = JSON.parse(dataStr);

    updateHeaderSummary();
    generateSeatLayout();
    updateSidebarSummary();

    proceedBtn.addEventListener('click', proceedToPassengerDetails);
}

function updateHeaderSummary() {
    const headerEl = document.getElementById('booking-header-info');
    if (headerEl) {
        headerEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h2 style="margin: 0; color: var(--primary-color);">
                        <i class="fa-solid fa-train"></i> ${bookingData.trainNumber} - ${bookingData.trainName}
                    </h2>
                    <p style="margin: 0.5rem 0 0; color: var(--text-muted);">
                        ${bookingData.from.split('(')[0]} <i class="fa-solid fa-arrow-right"></i> ${bookingData.to.split('(')[0]} | 
                        <i class="fa-regular fa-calendar"></i> ${new Date(bookingData.date).toDateString()}
                    </p>
                </div>
                <div style="text-align: right;">
                    <span style="font-size: 1.25rem; font-weight: 700;">Class: ${bookingData.selectedClass}</span><br>
                    <span style="color: var(--text-muted); font-size: 0.875rem;">Requires ${bookingData.totalPassengers} Seat(s)</span>
                </div>
            </div>
        `;
    }
}

function generateSeatLayout() {
    layoutGrid.innerHTML = '';

    // Simulate some booked seats randomly based on an arbitrary seed
    const seedStr = bookingData.trainId + bookingData.date;
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) seed += seedStr.charCodeAt(i);

    for (let r = 1; r <= ROWS; r++) {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'seat-row';

        // Left side seats
        const leftGroup = document.createElement('div');
        leftGroup.className = 'seat-group';
        leftGroup.appendChild(createSeat(r, 'A', seed));
        leftGroup.appendChild(createSeat(r, 'B', seed));

        // Aisle
        const aisle = document.createElement('div');
        aisle.className = 'aisle';
        aisle.textContent = `ROW ${r}`;

        // Right side seats
        const rightGroup = document.createElement('div');
        rightGroup.className = 'seat-group';
        rightGroup.appendChild(createSeat(r, 'C', seed));
        rightGroup.appendChild(createSeat(r, 'D', seed));

        rowDiv.appendChild(leftGroup);
        rowDiv.appendChild(aisle);
        rowDiv.appendChild(rightGroup);

        layoutGrid.appendChild(rowDiv);
    }
}

function createSeat(row, col, seed) {
    const seatId = `${row}${col}`;
    const seatEl = document.createElement('div');

    // Pseudo-random booking simulation
    const rand = Math.sin(seed + row * 10 + col.charCodeAt(0)) * 10000;
    const isBooked = (rand - Math.floor(rand)) > 0.6; // ~40% booked

    seatEl.className = `seat ${isBooked ? 'booked' : 'available'}`;
    seatEl.textContent = seatId;
    seatEl.dataset.seatId = seatId;

    if (!isBooked) {
        seatEl.addEventListener('click', () => toggleSeatSelection(seatEl, seatId));
    } else {
        seatEl.title = 'Current Seat is Booked';
    }

    return seatEl;
}

function toggleSeatSelection(seatEl, seatId) {
    const isSelected = selectedSeats.includes(seatId);

    if (isSelected) {
        selectedSeats = selectedSeats.filter(s => s !== seatId);
        seatEl.classList.remove('selected');
    } else {
        // Enforce max passengers limit
        if (selectedSeats.length >= bookingData.totalPassengers) {
            alert(`You can only select up to ${bookingData.totalPassengers} seat(s). Please tap a selected seat to deselect it first.`);
            return;
        }
        selectedSeats.push(seatId);
        seatEl.classList.add('selected');
    }

    updateSidebarSummary();
}

function updateSidebarSummary() {
    document.getElementById('summary-class').textContent = bookingData.selectedClass;
    document.getElementById('summary-passengers').textContent = `${selectedSeats.length} / ${bookingData.totalPassengers}`;

    // Update seat badges
    if (selectedSeats.length > 0) {
        selectedSeatsContainer.innerHTML = '';
        selectedSeats.forEach(s => {
            const badge = document.createElement('div');
            badge.className = 'selected-seat-badge';
            badge.innerHTML = `<i class="fa-solid fa-couch"></i> ${s}`;
            selectedSeatsContainer.appendChild(badge);
        });
    } else {
        selectedSeatsContainer.innerHTML = '<span style="color: var(--text-muted); font-size: 0.875rem;">Click purely available (green) seats to select.</span>';
    }

    // Fares
    const baseTotal = bookingData.basePricePerTicket * selectedSeats.length;
    const taxes = Math.floor(baseTotal * 0.05); // 5% simulated tax

    document.getElementById('summary-base-fare').textContent = `₹${baseTotal}`;
    document.getElementById('summary-taxes').textContent = `₹${taxes}`;
    document.getElementById('summary-total').textContent = `₹${baseTotal + taxes}`;

    // Button state
    if (selectedSeats.length === bookingData.totalPassengers) {
        proceedBtn.disabled = false;
        proceedBtn.classList.add('animate-glow');
    } else {
        proceedBtn.disabled = true;
        proceedBtn.classList.remove('animate-glow');
    }
}

function proceedToPassengerDetails() {
    if (selectedSeats.length !== bookingData.totalPassengers) return;

    // Save selections
    bookingData.selectedSeatsList = selectedSeats;

    const baseTotal = bookingData.basePricePerTicket * selectedSeats.length;
    const taxes = Math.floor(baseTotal * 0.05);
    bookingData.totalAmount = baseTotal + taxes;

    localStorage.setItem('railnova-current-booking', JSON.stringify(bookingData));

    // Next Step
    window.location.href = 'passenger-details.html';
}
