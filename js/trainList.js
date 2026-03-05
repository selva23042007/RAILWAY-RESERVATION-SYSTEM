document.addEventListener('DOMContentLoaded', () => {
    initTrainList();
});

let allTrains = [];
let filteredTrains = [];
let displayedCount = 0;
const BATCH_SIZE = 5;

// Elements
const container = document.getElementById('train-list-container');
const loadingSpinner = document.getElementById('loading-spinner');
const resultsCountEl = document.getElementById('results-count');
const searchSummaryEl = document.getElementById('search-summary');

// Current Search Params
let currentSearch = null;

function initTrainList() {
    loadSearchParams();
    loadTrainData();
    setupFilters();
    setupSorting();
    setupInfiniteScroll();
}

function loadSearchParams() {
    const paramsMap = localStorage.getItem('railnova-recent-search');
    if (paramsMap) {
        currentSearch = JSON.parse(paramsMap);

        if (searchSummaryEl) {
            searchSummaryEl.innerHTML = `
                <h3 style="margin: 0; display: flex; align-items: center; gap: 1rem;">
                    <span>${currentSearch.from.split('(')[0].trim()}</span>
                    <i class="fa-solid fa-arrow-right" style="color: var(--primary-color);"></i>
                    <span>${currentSearch.to.split('(')[0].trim()}</span>
                </h3>
                <p style="margin: 0.5rem 0 0; color: var(--text-muted); font-size: 0.875rem;">
                    <i class="fa-regular fa-calendar"></i> ${formatDate(currentSearch.date)} | 
                    <i class="fa-solid fa-users"></i> ${currentSearch.passengers} Passenger(s) | 
                    <i class="fa-solid fa-couch"></i> Class: ${currentSearch.class === 'ALL' ? 'Any' : currentSearch.class}
                </p>
                <button class="btn btn-outline btn-sm" style="margin-top: 1rem;" onclick="window.location.href='index.html'">Modify Search</button>
            `;
        }
    } else {
        window.location.href = 'index.html'; // Redirect to home if no search params
    }
}

function loadTrainData() {
    const stored = localStorage.getItem('railnova-trains');
    if (stored) {
        // Base trains
        const baseTrains = JSON.parse(stored);

        // Simulating a larger database by duplicating trains with slight variations for infinite scroll
        allTrains = generateExtendedTrains(baseTrains, 30);

        applyFiltersAndSort();
    }
}

function applyFiltersAndSort() {
    // Basic Search Routing Filter
    filteredTrains = allTrains.filter(t => {
        // Since we have limited mock data, if from/to aren't matched, just show everything as a fallback
        // In a real app, this would be a strict filter
        const fromMatch = t.from.toLowerCase().includes(currentSearch.from.split('(')[0].trim().toLowerCase());
        const toMatch = t.to.toLowerCase().includes(currentSearch.to.split('(')[0].trim().toLowerCase());

        return (fromMatch && toMatch) || (!fromMatch && !toMatch); // Fake flexibility for demo
    });

    // 1. Class Filter
    const classCheckboxes = document.querySelectorAll('#class-filters input[type="checkbox"]:checked');
    const selectedClasses = Array.from(classCheckboxes).map(cb => cb.value);

    if (!selectedClasses.includes('ALL')) {
        filteredTrains = filteredTrains.filter(t => {
            return t.classes.some(c => selectedClasses.includes(c));
        });
    }

    // 2. Time Filter
    const timeCheckboxes = document.querySelectorAll('#time-filters input[type="checkbox"]:checked');
    if (timeCheckboxes.length > 0) {
        const timeRanges = Array.from(timeCheckboxes).map(cb => cb.value);
        filteredTrains = filteredTrains.filter(t => {
            const hour = parseInt(t.departureTime.split(':')[0]);
            let matches = false;

            if (timeRanges.includes('morning') && hour >= 6 && hour < 12) matches = true;
            if (timeRanges.includes('afternoon') && hour >= 12 && hour < 18) matches = true;
            if (timeRanges.includes('evening') && hour >= 18 && hour < 24) matches = true;
            if (timeRanges.includes('night') && hour >= 0 && hour < 6) matches = true;

            return matches;
        });
    }

    // Sort Logic
    const sortBy = document.getElementById('sort-trains').value;
    sortTrainsArray(filteredTrains, sortBy);

    // Update UI
    if (resultsCountEl) {
        resultsCountEl.textContent = `Found ${filteredTrains.length} trains`;
    }

    // Reset Display
    container.innerHTML = '';
    displayedCount = 0;

    if (filteredTrains.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 4rem; background: var(--surface-color); border-radius: var(--border-radius-md);">
                <i class="fa-solid fa-train-subway" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <h3>No Trains Found</h3>
                <p style="color: var(--text-muted);">Try adjusting your filters or date to find available trains.</p>
            </div>
        `;
    } else {
        loadMoreTrains();
    }
}

function sortTrainsArray(arr, criteria) {
    arr.sort((a, b) => {
        if (criteria === 'time-asc') {
            return a.departureTime.localeCompare(b.departureTime);
        } else if (criteria === 'time-desc') {
            return b.departureTime.localeCompare(a.departureTime);
        } else if (criteria === 'price-asc') {
            return a.priceBase - b.priceBase;
        } else if (criteria === 'duration') {
            const getMins = dur => {
                const parts = dur.split(' ');
                const h = parseInt(parts[0].replace('h', '')) || 0;
                const m = parseInt(parts[1].replace('m', '')) || 0;
                return (h * 60) + m;
            };
            return getMins(a.duration) - getMins(b.duration);
        } else if (criteria === 'eco') {
            return b.ecoScore - a.ecoScore; // Higher is better
        }
        return 0;
    });
}

function setupFilters() {
    const checkboxes = document.querySelectorAll('.filters-sidebar input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.addEventListener('change', (e) => {
            // Handle "All" class toggle specially
            if (cb.value === 'ALL') {
                if (cb.checked) {
                    document.querySelectorAll('#class-filters input[type="checkbox"]:not([value="ALL"])')
                        .forEach(otherCb => otherCb.checked = false);
                }
            } else if (cb.closest('#class-filters')) {
                document.querySelector('#class-filters input[value="ALL"]').checked = false;
            }

            applyFiltersAndSort();
        });
    });
}

function setupSorting() {
    const sortSelect = document.getElementById('sort-trains');
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            applyFiltersAndSort();
        });
    }
}

function setupInfiniteScroll() {
    window.addEventListener('scroll', () => {
        if (!loadingSpinner) return;

        // If we still have items to load and user is near bottom
        if (displayedCount < filteredTrains.length) {
            const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
            if (scrollTop + clientHeight >= scrollHeight - 100) {
                loadingSpinner.classList.add('visible');

                // Simulate network delay
                setTimeout(() => {
                    loadMoreTrains();
                    loadingSpinner.classList.remove('visible');
                }, 800);
            }
        }
    });
}

function loadMoreTrains() {
    const end = Math.min(displayedCount + BATCH_SIZE, filteredTrains.length);
    const toRender = filteredTrains.slice(displayedCount, end);

    toRender.forEach(train => {
        const card = createTrainCard(train);
        container.appendChild(card);
    });

    displayedCount = end;
}

function createTrainCard(train) {
    const card = document.createElement('div');
    card.className = 'train-card';

    // Generate classes UI
    let classesHTML = '';
    train.classes.forEach(c => {
        const isRequestedClass = currentSearch.class === 'ALL' || currentSearch.class === c;
        const availableCount = train.availableSeats[c] || 0;
        const statusClass = availableCount > 20 ? 'available' : (availableCount > 0 ? 'waiting' : 'sold-out');
        const statusText = availableCount > 0 ? `AVL - ${availableCount}` : 'WL - 15';

        // Calculate price roughly based on class
        let priceMult = 1;
        if (c === '1A') priceMult = 2.5;
        if (c === '2A') priceMult = 1.5;
        if (c === 'CC') priceMult = 1.2;
        if (c === 'SL') priceMult = 0.5;

        const currentPrice = Math.floor(train.priceBase * priceMult);

        classesHTML += `
            <div class="class-card ${statusClass} ${isRequestedClass ? 'selected' : ''}" onclick="selectClass(this, '${train.id}', '${c}', ${currentPrice})">
                <h4>${c}</h4>
                <div class="price">₹${currentPrice}</div>
                <div class="status" style="color: ${availableCount > 0 ? 'inherit' : 'var(--danger)'}">${statusText}</div>
            </div>
        `;
    });

    card.innerHTML = `
        <div class="train-header">
            <div class="train-name">
                <i class="fa-solid fa-train"></i>
                <strong>${train.trainNumber} - ${train.trainName}</strong>
            </div>
            <div class="eco-badge animate-glow">
                <i class="fa-solid fa-leaf"></i> Eco Score: ${train.ecoScore}/100
            </div>
        </div>
        <div class="train-body">
            <div class="journey-details">
                <div class="station-time">
                    <h3>${train.departureTime}</h3>
                    <p>${train.from}</p>
                </div>
                <div class="journey-duration">
                    <span style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 0.5rem;">${train.duration}</span>
                    <i class="fa-solid fa-arrow-right"></i>
                    <span style="font-size: 0.875rem; color: var(--success); margin-top: 0.5rem;">Direct</span>
                </div>
                <div class="station-time">
                    <h3>${train.arrivalTime}</h3>
                    <p>${train.to}</p>
                </div>
            </div>
            <div style="margin-bottom: 0.5rem; font-weight: 600; font-size: 0.875rem;">Select Class:</div>
            <div class="class-availabilities">
                ${classesHTML}
            </div>
        </div>
        <div class="train-footer">
            <div style="font-size: 0.875rem; color: var(--text-muted);">
                <i class="fa-solid fa-calendar-check"></i> Runs On: ${train.days.join(', ')}
            </div>
            <div class="book-btn-wrapper">
                <button class="btn btn-primary btn-sm" onclick="proceedToBooking('${train.id}')" id="btn-book-${train.id}">
                    Book Now <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        </div>
    `;

    return card;
}

// Global functions for card interactions
window.selectClass = function (el, trainId, cls, price) {
    // Remove selected from siblings
    const parent = el.closest('.class-availabilities');
    parent.querySelectorAll('.class-card').forEach(c => c.classList.remove('selected'));

    // Add to clicked
    el.classList.add('selected');

    // Store temp selection
    localStorage.setItem(`railnova-temp-${trainId}`, JSON.stringify({ class: cls, price: price }));
};

window.proceedToBooking = function (trainId) {
    const currentUser = localStorage.getItem('railnova-current-user');
    if (!currentUser) {
        alert("Please login or register to continue booking.");
        window.location.href = 'login.html';
        return;
    }

    const train = allTrains.find(t => t.id === trainId);

    // Get class selection
    const tempSelectionStr = localStorage.getItem(`railnova-temp-${trainId}`);

    let selectedClass = 'SL';
    let selectedPrice = train.priceBase * 0.5; // Default Sleeper

    if (tempSelectionStr) {
        const temp = JSON.parse(tempSelectionStr);
        selectedClass = temp.class;
        selectedPrice = temp.price;
    } else {
        // Find default selected class card logic if not manually clicked
        // (Assuming the first 'selected' card from HTML generation)
        const matchCard = document.querySelector(`.train-card:has(#btn-book-${trainId}) .class-card.selected h4`);
        if (matchCard) {
            selectedClass = matchCard.textContent;
        }
    }

    const bookingDetails = {
        ...currentSearch,
        trainId: train.id,
        trainNumber: train.trainNumber,
        trainName: train.trainName,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        duration: train.duration,
        selectedClass,
        basePricePerTicket: selectedPrice,
        totalPassengers: parseInt(currentSearch.passengers)
    };

    localStorage.setItem('railnova-current-booking', JSON.stringify(bookingDetails));

    // Move to seat selection
    window.location.href = 'seat-selection.html';
};

// Utils: Generate dummy data to fill infinite scroll
function generateExtendedTrains(base, count) {
    let extended = [...base];
    for (let i = 0; i < count; i++) {
        const baseTrain = base[i % base.length];
        // Create slightly altered variations
        let newT = JSON.parse(JSON.stringify(baseTrain));
        newT.id = `T${1000 + i + 10}`;
        newT.trainNumber = `${parseInt(baseTrain.trainNumber) + i + 1}`;

        // Offset time slightly
        let [h, m] = newT.departureTime.split(':').map(Number);
        h = (h + i) % 24;
        newT.departureTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

        let [ah, am] = newT.arrivalTime.split(':').map(Number);
        ah = (ah + i) % 24;
        newT.arrivalTime = `${String(ah).padStart(2, '0')}:${String(am).padStart(2, '0')}`;

        newT.priceBase = newT.priceBase + (i * 50);
        newT.ecoScore = Math.max(50, newT.ecoScore - (i % 20));

        extended.push(newT);
    }
    return extended;
}

function formatDate(dateString) {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}
