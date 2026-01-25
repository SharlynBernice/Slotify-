// ================= GLOBAL VARIABLES =================
let vehicle = localStorage.getItem('vehicle');
let shift = localStorage.getItem('shift');
let selectedSlot = null;
// ================= PAGE LOAD =================
document.addEventListener('DOMContentLoaded', () => {

    // ================= INDEX.HTML =================
    const proceedBtn = document.getElementById('proceedBtn');
    if (proceedBtn) {
        proceedBtn.onclick = () => {
            const vehicleInput = document.getElementById('vehicle');
            const msg = document.getElementById('msg');

            if (!vehicleInput || !vehicleInput.value.trim()) {
                msg.innerText = 'Please enter a vehicle number';
                return;
            }

            vehicle = vehicleInput.value.trim();
            console.log('Vehicle entered:', vehicle);

            fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vehicle })
            })
            .then(res => res.json())
            .then(data => {
                console.log('Auth response:', data);
                if (data.success) {
                    localStorage.setItem('vehicle', vehicle);
                    window.location.href = 'shift.html';
                } else {
                    msg.innerText = data.message;
                }
            })
            .catch(err => console.error('Auth error:', err));
        };
    }

    // ================= PARKING.HTML =================
    if (window.location.pathname.endsWith('parking.html')) {

        vehicle = localStorage.getItem('vehicle');
        shift = localStorage.getItem('shift');

        console.log('Parking page loaded');
        console.log('Vehicle:', vehicle);
        console.log('Shift:', shift);

        if (!vehicle || !shift) {
            alert('Session expired. Please start again.');
            window.location.href = 'index.html';
            return;
        }

        fetch('http://localhost:3000/api/parking/slots')
            .then(res => res.json())
            .then(slots => {
                console.log('Slots received:', slots);

                const container = document.getElementById('parking');
                if (!container) {
                    console.error('Parking container not found');
                    return;
                }

                container.innerHTML = '';

                slots.forEach((v, i) => {
    const div = document.createElement('div');
    div.className = 'slot';
    div.style.backgroundColor = v ? 'red' : 'green';
    div.innerText = `Slot ${i + 1}`;

    if (!v) {
        div.onclick = () => selectSlot(div, i + 1);
    }

    container.appendChild(div);
});

            })
            .catch(err => console.error('Slot fetch error:', err));
    }
});

// ================= SHIFT.HTML =================
function saveShift() {
    const start = document.getElementById('start');
    const end = document.getElementById('end');

    if (!start || !end || !start.value || !end.value) {
        alert('Please select both start and end time');
        return;
    }

    const shiftValue = `${start.value}-${end.value}`;
    localStorage.setItem('shift', shiftValue);

    console.log('Shift selected:', shiftValue);

    window.location.href = 'parking.html';
}

// ================= BOOK SLOT =================
function bookSlot(slot) {
    const vehicle = localStorage.getItem('vehicle');
    const shift = localStorage.getItem('shift');

    if (!vehicle || !shift) {
        alert('Vehicle or shift missing!');
        return;
    }

    fetch('http://localhost:3000/api/parking/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicle, slot, shift })
    })
    .then(res => res.json())
    .then(data => {
        const status = document.getElementById('status');
        if (status) {
            status.innerText = data.success
                ? '✅ Booking Successful!'
                : data.message;
        }

        if (data.success) {
            setTimeout(() => location.reload(), 800);
        }
    })
    .catch(err => console.error('Booking error:', err));
}
// ================= SLOT SELECTION WITH CONFIRMATION =================
function selectSlot(element, slotNumber) {

    // Unselect previously selected slot
    if (selectedSlot && selectedSlot.element !== element) {
        selectedSlot.element.style.border = 'none';
    }

    // Toggle unselect if same slot clicked again
    if (selectedSlot && selectedSlot.slot === slotNumber) {
        element.style.border = 'none';
        selectedSlot = null;
        return;
    }

    // Temporarily select new slot
    element.style.border = '4px solid black';
    selectedSlot = { element, slot: slotNumber };

    const confirmBooking = confirm(`Confirm booking for Slot ${slotNumber}?`);

    if (confirmBooking) {
        bookSlot(slotNumber);
        selectedSlot = null;
    } else {
        element.style.border = 'none';
        selectedSlot = null;
    }
}

