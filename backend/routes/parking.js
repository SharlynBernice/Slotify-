const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '../data/employees.json');

// Read data from employees.json
function readData() {
    const raw = fs.readFileSync(dataFile);
    return JSON.parse(raw);
}

// Write data to employees.json
function writeData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// ---------------------------
// GET /slots - return parking slots for selected shift
// ---------------------------
router.get('/slots', (req, res) => {
    const shift = req.query.shift; // shift passed from frontend
    if (!shift) return res.status(400).json({ error: 'Shift query parameter required' });

    const data = readData();
    const totalSlots = 10;
    const slots = Array(totalSlots).fill(null); // All slots free initially

    // Mark slots booked for this shift
    data.bookings.forEach(b => {
        if (b.shift === shift) {
            slots[b.slot - 1] = b.vehicle; // slot index = slot number - 1
        }
    });

    res.json(slots);
});

// ---------------------------
// POST /book - book a parking slot
// ---------------------------
router.post('/book', (req, res) => {
    const { vehicle, slot, shift } = req.body;
    if (!vehicle || !slot || !shift) return res.json({ success: false, message: 'Incomplete data' });

    const data = readData();
    const existing = data.bookings.find(b => b.slot === slot && b.shift === shift);

    if (existing) {
        res.json({ success: false, message: 'Slot already booked' });
    } else {
        data.bookings.push({ vehicle, slot, shift });
        writeData(data);
        res.json({ success: true });
    }
});

// ---------------------------
// POST /free - free a booked parking slot
// ---------------------------
router.post('/free', (req, res) => {
    const { vehicle, slot, shift } = req.body;
    if (!vehicle || !slot || !shift) return res.json({ success: false, message: 'Incomplete data' });

    const data = readData();
    data.bookings = data.bookings.filter(b => !(b.vehicle === vehicle && b.slot === slot && b.shift === shift));
    writeData(data);
    res.json({ success: true });
});

module.exports = router;
