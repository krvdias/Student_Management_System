export function generateOTP () {
    // Generate a number between 100000 and 999999 (inclusive)
    return Math.floor(100000 + Math.random() * 900000).toString();
};