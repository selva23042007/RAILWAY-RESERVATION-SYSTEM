document.addEventListener('DOMContentLoaded', () => {
    initPassengerForm();
});

let bookingData = null;

function initPassengerForm() {
    const dataStr = localStorage.getItem('railnova-current-booking');
    if (!dataStr) {
        window.location.href = 'index.html';
        return;
    }

    bookingData = JSON.parse(dataStr);

    // Auto fill contact details if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('railnova-current-user'));
    if (currentUser) {
        document.getElementById('contact-email').value = currentUser.email;
        // Mock phone since it isn't always in user model
        document.getElementById('contact-phone').value = currentUser.phone || '9999999999';
    }

    generatePassengerFields();

    document.getElementById('passenger-form').addEventListener('submit', handlePassengerSubmit);
}

function generatePassengerFields() {
    const wrapper = document.getElementById('passengers-wrapper');
    wrapper.innerHTML = '';

    for (let i = 0; i < bookingData.totalPassengers; i++) {
        const assignedSeat = bookingData.selectedSeatsList[i] || 'Auto-Assigned';

        const card = document.createElement('div');
        card.className = 'passenger-card';
        card.innerHTML = `
            <div class="passenger-header">
                <h4><i class="fa-solid fa-user"></i> Passenger ${i + 1}</h4>
                <span style="background: var(--primary-light); color: var(--primary-color); padding: 0.25rem 0.75rem; border-radius: var(--border-radius-pill); font-size: 0.875rem; font-weight: 600;">
                    Seat: ${assignedSeat}
                </span>
            </div>
            
            <div class="form-row grid-3">
                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" class="pass-name" placeholder="Name as per ID" required>
                </div>
                <div class="form-group">
                    <label>Age</label>
                    <input type="number" class="pass-age" min="1" max="120" placeholder="Age" required>
                </div>
                <div class="form-group">
                    <label>Gender</label>
                    <select class="pass-gender" required>
                        <option value="" disabled selected>Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Transgender">Transgender</option>
                    </select>
                </div>
            </div>
            
            <div class="form-row grid-3" style="margin-top: 1rem;">
                <div class="form-group">
                    <label>Berth Preference (Optional)</label>
                    <select class="pass-berth">
                        <option value="No Preference">No Preference</option>
                        <option value="Lower">Lower</option>
                        <option value="Middle">Middle</option>
                        <option value="Upper">Upper</option>
                        <option value="Side Lower">Side Lower</option>
                        <option value="Side Upper">Side Upper</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>ID Card Type</label>
                    <select class="pass-id-type" required>
                        <option value="Aadhaar">Aadhaar Card</option>
                        <option value="PAN">PAN Card</option>
                        <option value="Passport">Passport</option>
                        <option value="Driving License">Driving License</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>ID Number</label>
                    <input type="text" class="pass-id-num" placeholder="Simulation ID" required>
                </div>
            </div>
        `;
        wrapper.appendChild(card);
    }
}

function handlePassengerSubmit(e) {
    e.preventDefault();

    // Gather passenger details
    const names = document.querySelectorAll('.pass-name');
    const ages = document.querySelectorAll('.pass-age');
    const genders = document.querySelectorAll('.pass-gender');
    const berths = document.querySelectorAll('.pass-berth');
    const idTypes = document.querySelectorAll('.pass-id-type');
    const idNums = document.querySelectorAll('.pass-id-num');

    const passengerList = [];

    for (let i = 0; i < bookingData.totalPassengers; i++) {
        passengerList.push({
            name: names[i].value,
            age: ages[i].value,
            gender: genders[i].value,
            berthPref: berths[i].value,
            idType: idTypes[i].value,
            idNum: idNums[i].value,
            seat: bookingData.selectedSeatsList[i] || 'TBD'
        });
    }

    bookingData.passengers = passengerList;
    bookingData.contactEmail = document.getElementById('contact-email').value;
    bookingData.contactPhone = document.getElementById('contact-phone').value;

    localStorage.setItem('railnova-current-booking', JSON.stringify(bookingData));

    // Add visual loading state
    const btn = document.getElementById('proceed-payment');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

    setTimeout(() => {
        window.location.href = 'payment.html';
    }, 800);
}
