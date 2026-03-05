document.addEventListener('DOMContentLoaded', () => {
    initAdminPanel();
});

let allTrains = [];
let allBookings = [];

function initAdminPanel() {
    const currentUser = JSON.parse(localStorage.getItem('railnova-current-user'));

    if (!currentUser || currentUser.role !== 'admin') {
        alert("Unauthorized access. Admin privileges required.");
        window.location.href = 'index.html';
        return;
    }

    allTrains = JSON.parse(localStorage.getItem('railnova-trains') || '[]');
    allBookings = JSON.parse(localStorage.getItem('railnova-bookings') || '[]');

    setupNavigation();
    loadOverview();
    loadTrainsTable();
    loadBookingsTable();
    renderRevenueChart();
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.admin-nav-item');
    const sections = document.querySelectorAll('.admin-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(n => n.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            item.classList.add('active');
            const target = document.getElementById(item.dataset.target);
            if (target) target.classList.add('active');
        });
    });
}

function loadOverview() {
    let rev = 0;

    // Calculate non-cancelled revenue
    allBookings.forEach(b => {
        if (b.status !== 'CANCELLED') {
            rev += b.finalAmount || 0;
        }
    });

    document.getElementById('stat-rev').textContent = `₹${rev.toLocaleString()}`;
    document.getElementById('stat-bookings').textContent = allBookings.length;
    document.getElementById('stat-trains').textContent = allTrains.length;
}

function loadTrainsTable() {
    const tbody = document.getElementById('admin-trains-tbl');
    tbody.innerHTML = '';

    allTrains.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${t.trainNumber}</strong></td>
            <td>${t.trainName}</td>
            <td>${t.source} <i class="fa-solid fa-arrow-right" style="font-size: 0.75rem; color: var(--text-muted);"></i> ${t.destination}</td>
            <td>${t.departureTime} - ${t.arrivalTime}</td>
            <td>₹${t.classes.find(c => c.type === 'SL')?.price || t.classes[0].price}</td>
            <td>
                <button class="btn btn-outline btn-sm" style="padding: 0.25rem 0.5rem;" onclick="alert('Simulation: Edit ${t.trainNumber}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-outline btn-sm" style="padding: 0.25rem 0.5rem; color: var(--danger); border-color: var(--danger);" onclick="alert('Simulation: Delete ${t.trainNumber}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadBookingsTable() {
    const tbody = document.getElementById('admin-bookings-tbl');
    tbody.innerHTML = '';

    // Sort descending
    const sorted = [...allBookings].sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));

    sorted.forEach(b => {
        let sc = 'cnf';
        if (b.status === 'CANCELLED') sc = 'can';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><span style="font-family: monospace; color: var(--primary-color); font-weight: 600;">${b.pnr}</span></td>
            <td>${new Date(b.bookingDate).toLocaleDateString('en-GB')}</td>
            <td>${b.contactEmail}</td>
            <td>${b.trainNumber}</td>
            <td><span style="padding: 0.25rem 0.5rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; background: ${sc === 'cnf' ? 'rgba(46,125,50,0.1)' : 'rgba(211,47,47,0.1)'}; color: ${sc === 'cnf' ? 'var(--success)' : 'var(--danger)'};">${b.status}</span></td>
            <td>₹${b.finalAmount}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;

    // Aggregate revenue over the last 7 days mock up
    // Just a simulated array for dummy display
    const labels = [];
    const data = [];

    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        labels.push(d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
        // Mock random revenue based on date day + some noise
        const noise = Math.floor(Math.random() * 5000) + 1000;
        data.push(noise * (8 - i));
    }

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Simulated Revenue (₹)',
                data: data,
                borderColor: '#1e3c72',
                backgroundColor: 'rgba(30, 60, 114, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#f76707',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}
