document.addEventListener('DOMContentLoaded', () => {
    initTicket();
});

let ticketData = null;

function initTicket() {
    const dataStr = localStorage.getItem('railnova-last-ticket');
    if (!dataStr) {
        window.location.href = 'index.html';
        return;
    }

    ticketData = JSON.parse(dataStr);

    renderTicket();

    document.getElementById('download-btn').addEventListener('click', () => {
        const btn = document.getElementById('download-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating PDF...';

        const element = document.getElementById('ticket-visual');
        const opt = {
            margin: 0.5,
            filename: `RailNova_Ticket_${ticketData.pnr}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            btn.innerHTML = originalText;
        }).catch(err => {
            console.error('PDF generation error:', err);
            alert('Failed to generate PDF. Please try again.');
            btn.innerHTML = originalText;
        });
    });
}

function renderTicket() {
    document.getElementById('display-pnr').textContent = ticketData.pnr;

    document.getElementById('t-from').textContent = ticketData.from.split('(')[0];
    document.getElementById('t-to').textContent = ticketData.to.split('(')[0];
    document.getElementById('t-train').textContent = `${ticketData.trainNumber} - ${ticketData.trainName}`;

    document.getElementById('t-date').textContent = new Date(ticketData.date).toLocaleDateString('en-GB');
    document.getElementById('t-class').textContent = ticketData.selectedClass;
    document.getElementById('t-amt').textContent = `₹${ticketData.finalAmount}`;

    const tbody = document.getElementById('t-pax-body');
    tbody.innerHTML = '';

    ticketData.passengers.forEach(pax => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${pax.name}</strong></td>
            <td>${pax.age} / ${pax.gender.charAt(0)}</td>
            <td>${ticketData.selectedClass} / ${pax.seat} / CNF</td>
            <td>${pax.idType} ending with ${pax.idNum.slice(-4)}</td>
        `;
        tbody.appendChild(tr);
    });
}
