// qris-utils/src/crc16.js

/**
 * Calculate CRC16-CCITT checksum for QRIS/EMVCo QR codes.
 * Polynomial: 0x1021, Initial value: 0xFFFF
 * 
 * @param {string} str - Input string to calculate CRC16 for
 * @returns {string} 4-character uppercase hex string
 */
function calculateCRC16(str) {
  let crc = 0xFFFF;
  
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Validate CRC16 of a QRIS string
 * 
 * @param {string} qrisString - Full QRIS string with CRC
 * @returns {boolean} True if CRC is valid
 */
function validateCRC16(qrisString) {
  if (qrisString.length < 8) return false;
  
  const data = qrisString.slice(0, -4);
  const expectedCRC = qrisString.slice(-4).toUpperCase();
  const calculatedCRC = calculateCRC16(data);
  
  return expectedCRC === calculatedCRC;
}

module.exports = {
  calculateCRC16,
  validateCRC16
};