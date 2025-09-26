function estimatedRideDurationHours(fromPincode, toPincode) {
    const a = parseInt(fromPincode || '0', 10);
    const b = parseInt(toPincode || '0', 10);
    if (Number.isNaN(a) || Number.isNaN(b)) return 0;
    return Math.abs(a - b) % 24;
}

module.exports = { estimatedRideDurationHours };
