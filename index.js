// qris-utils/index.js

// CRC16
const { calculateCRC16, validateCRC16 } = require('./src/crc16');

// Parser
const { parseTLV, parseQRIS, TAG_NAMES, NESTED_TAGS } = require('./src/parser');

// Converter
const {
  buildTLVString,
  makeTLV,
  convertQRIS,
  convertQRISWithFee
} = require('./src/converter');

// Decoder
const {
  decodeQRFromBase64,
  decodeQRFromBuffer,
  decodeQRFromFile,
  decodeQRFromUrl,
  isValidQRISString
} = require('./src/decoder');

// Generator (NEW!)
const {
  generateQRDataURL,
  generateQRBuffer,
  generateQRBase64,
  generateQRFile,
  generateQRSVG,
  generateQRAscii
} = require('./src/generator');

// Export all public APIs
module.exports = {
  // CRC16
  calculateCRC16,
  validateCRC16,
  
  // Parser
  parseTLV,
  parseQRIS,
  TAG_NAMES,
  NESTED_TAGS,
  
  // Converter
  buildTLVString,
  makeTLV,
  convertQRIS,
  convertQRISWithFee,
  
  // Decoder
  decodeQRFromBase64,
  decodeQRFromBuffer,
  decodeQRFromFile,
  decodeQRFromUrl,
  isValidQRISString,
  
  // Generator
  generateQRDataURL,
  generateQRBuffer,
  generateQRBase64,
  generateQRFile,
  generateQRSVG,
  generateQRAscii
};