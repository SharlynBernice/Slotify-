class Slot {
    constructor(number, bookedBy = null, shift = null) {
        this.number = number;       // Slot number
        this.bookedBy = bookedBy;   // Vehicle number
        this.shift = shift;         // Shift string "09:00-17:00"
    }
}

module.exports = Slot;
