// qris-utils/src/converter.js

const { parseTLV } = require('./parser');
const { calculateCRC16 } = require('./crc16');

/**
 * Rebuild a QRIS string from TLV elements (without CRC)
 * 
 * @param {Array} elements - TLV elements
 * @returns {string} QRIS string without CRC
 */
function buildTLVString(elements) {
  return elements
    .map((el) => {
      const value = el.children ? buildTLVString(el.children) : el.value;
      const length = value.length.toString().padStart(2, '0');
      return `${el.tag}${length}${value}`;
    })
    .join('');
}

/**
 * Create a TLV element
 * 
 * @param {string} tag - Tag ID
 * @param {string} value - Tag value
 * @param {string} name - Tag name (optional)
 * @returns {Object} TLV element
 */
function makeTLV(tag, value, name = '') {
  return { tag, name, length: value.length, value };
}

/**
 * Convert static QRIS to dynamic QRIS with amount
 * 
 * @param {string} qrisString - Static QRIS string
 * @param {Object} options - Convert options
 * @param {number} options.amount - Transaction amount
 * @returns {string} Dynamic QRIS string
 */
function convertQRIS(qrisString, options) {
  const { amount } = options;
  
  if (!amount || amount <= 0) {
    throw new Error('Amount is required and must be > 0');
  }
  
  const elements = parseTLV(qrisString);
  const result = [];
  let amountInserted = false;
  
  // Tags to skip (will be re-inserted)
  const managedTags = new Set(['54', '63']);
  
  for (const el of elements) {
    if (managedTags.has(el.tag)) continue;
    
    if (el.tag === '01') {
      // Change static (11) → dynamic (12)
      result.push(makeTLV('01', '12', 'Point of Initiation Method'));
      continue;
    }
    
    // Insert amount before tag 58 (Country Code)
    if (el.tag === '58' && !amountInserted) {
      const amountStr = amount.toString();
      result.push(makeTLV('54', amountStr, 'Transaction Amount'));
      amountInserted = true;
    }
    
    result.push(el);
  }
  
  // Build string without CRC, then append CRC
  const withoutCRC = buildTLVString(result);
  const crcInput = withoutCRC + '6304';
  const crc = calculateCRC16(crcInput);
  
  return crcInput + crc;
}

/**
 * Convert static QRIS to dynamic QRIS with amount and optional fee
 * 
 * @param {string} qrisString - Static QRIS string
 * @param {Object} options - Convert options
 * @param {number} options.amount - Transaction amount
 * @param {Object} options.fee - Optional fee
 * @param {string} options.fee.type - 'fixed' or 'percentage'
 * @param {number} options.fee.value - Fee value
 * @returns {string} Dynamic QRIS string
 */
function convertQRISWithFee(qrisString, options) {
  const { amount, fee } = options;
  
  if (!amount || amount <= 0) {
    throw new Error('Amount is required and must be > 0');
  }
  
  const elements = parseTLV(qrisString);
  const result = [];
  let amountInserted = false;
  
  const managedTags = new Set(['54', '55', '56', '57', '63']);
  
  for (const el of elements) {
    if (managedTags.has(el.tag)) continue;
    
    if (el.tag === '01') {
      result.push(makeTLV('01', '12', 'Point of Initiation Method'));
      continue;
    }
    
    // Insert amount + fee before tag 58 (Country Code)
    if (el.tag === '58' && !amountInserted) {
      const amountStr = amount.toString();
      result.push(makeTLV('54', amountStr, 'Transaction Amount'));
      
      if (fee) {
        if (fee.type === 'fixed') {
          result.push(makeTLV('55', '02', 'Tip or Convenience Indicator'));
          result.push(makeTLV('56', fee.value.toString(), 'Value of Convenience Fee (Fixed)'));
        } else if (fee.type === 'percentage') {
          result.push(makeTLV('55', '03', 'Tip or Convenience Indicator'));
          result.push(makeTLV('57', fee.value.toString(), 'Value of Convenience Fee (%)'));
        }
      }
      
      amountInserted = true;
    }
    
    result.push(el);
  }
  
  const withoutCRC = buildTLVString(result);
  const crcInput = withoutCRC + '6304';
  const crc = calculateCRC16(crcInput);
  
  return crcInput + crc;
}

module.exports = {
  buildTLVString,
  makeTLV,
  convertQRIS,
  convertQRISWithFee
};