const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '../data/employees.json');

function readData() {
    const raw = fs.readFileSync(dataFile);
    return JSON.parse(raw);
}

router.post('/login', (req, res) => {
    const { vehicle } = req.body;
    const data = readData();
    const emp = data.employees.find(e => e.vehicle === vehicle);
    if (emp) res.json({ success: true, name: emp.name });
    else res.json({ success: false, message: 'Vehicle not registered' });
});

module.exports = router;
