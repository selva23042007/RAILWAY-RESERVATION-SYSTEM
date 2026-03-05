document.addEventListener('DOMContentLoaded', () => {
    initSearchForms();
    seedInitialTrains();
});

// Seed Initial Trains
async function seedInitialTrains() {
    if (!localStorage.getItem('railnova-trains')) {
        try {
            const response = await fetch('data/trains.json');
            if (response.ok) {
                const trains = await response.json();
                localStorage.setItem('railnova-trains', JSON.stringify(trains));
            }
        } catch (e) {
            console.error('Failed to load initial trains data from JSON', e);
        }
    }
}

// Stations List for Autocomplete
const stations = [
    "Mumbai Central (MMCT)",
    "Mumbai CSMT",
    "New Delhi (NDLS)",
    "Ahmedabad (ADI)",
    "Varanasi (BSB)",
    "KSR Bengaluru (SBC)",
    "Howrah (HWH)",
    "Chennai Central (MAS)",
    "Pune (PUNE)",
    "Hyderabad (HYB)",
    "Kolkata (KOAA)"
];

function initSearchForms() {
    const searchForm = document.getElementById('hero-search-form');
    if (!searchForm) return;

    // Date constraint (Disallow past dates)
    const dateInput = document.getElementById('travel-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    // Autocomplete handling
    const fromInput = document.getElementById('from-station');
    const toInput = document.getElementById('to-station');

    if (fromInput) setupAutocomplete(fromInput, document.getElementById('from-autocomplete'));
    if (toInput) setupAutocomplete(toInput, document.getElementById('to-autocomplete'));

    // Swap stations button
    const swapBtn = document.getElementById('swap-stations');
    if (swapBtn && fromInput && toInput) {
        swapBtn.addEventListener('click', () => {
            const temp = fromInput.value;
            fromInput.value = toInput.value;
            toInput.value = temp;
        });
    }

    // Handle Form Submit
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const from = document.getElementById('from-station').value;
        const to = document.getElementById('to-station').value;
        const date = document.getElementById('travel-date').value;
        const travelClass = document.getElementById('travel-class').value;
        const passengers = document.getElementById('passenger-count').value;

        if (from === to) {
            alert('Source and destination cannot be the same!');
            return;
        }

        // Save search parameters to local storage to persist across pages
        const searchParams = {
            from, to, date, class: travelClass, passengers
        };
        localStorage.setItem('railnova-recent-search', JSON.stringify(searchParams));

        // Add visual loading state
        const btn = searchForm.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Searching Trains...';

        setTimeout(() => {
            window.location.href = `train-list.html`;
        }, 800);
    });
}

function setupAutocomplete(inputEl, listEl) {
    if (!inputEl || !listEl) return;

    inputEl.addEventListener('input', () => {
        const val = inputEl.value;
        listEl.innerHTML = '';

        if (!val) {
            listEl.classList.remove('active');
            return;
        }

        const matches = stations.filter(s => s.toLowerCase().includes(val.toLowerCase()));

        if (matches.length > 0) {
            listEl.classList.add('active');
            matches.forEach(match => {
                const li = document.createElement('li');
                li.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${match}`;
                li.addEventListener('click', () => {
                    inputEl.value = match;
                    listEl.classList.remove('active');
                });
                listEl.appendChild(li);
            });
        } else {
            listEl.classList.remove('active');
        }
    });

    // Close autocomplete when clicking outside
    document.addEventListener('click', (e) => {
        if (!inputEl.contains(e.target) && !listEl.contains(e.target)) {
            listEl.classList.remove('active');
        }
    });
}
