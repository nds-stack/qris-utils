// qris-utils/src/decoder.js

const { Jimp } = require('jimp');
const jsQR = require('jsqr');

/**
 * Decode QR code from base64 image string
 * 
 * @param {string} base64Image - Base64 encoded image (with or without data URI prefix)
 * @returns {Promise<string|null>} Decoded QRIS string or null if not found
 */
async function decodeQRFromBase64(base64Image) {
  try {
    // Remove data URI prefix if present (e.g., "data:image/png;base64,")
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
    
    // Convert base64 to Buffer
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Read image with JIMP
    const image = await Jimp.read(buffer);
    
    // Get pixel data for jsQR
    const qrCode = jsQR(
      image.bitmap.data,
      image.bitmap.width,
      image.bitmap.height
    );
    
    return qrCode?.data || null;
  } catch (error) {
    throw new Error(`Failed to decode QR from base64: ${error.message}`);
  }
}

/**
 * Decode QR code from image Buffer
 * 
 * @param {Buffer} imageBuffer - Image buffer
 * @returns {Promise<string|null>} Decoded QRIS string or null if not found
 */
async function decodeQRFromBuffer(imageBuffer) {
  try {
    const image = await Jimp.read(imageBuffer);
    
    const qrCode = jsQR(
      image.bitmap.data,
      image.bitmap.width,
      image.bitmap.height
    );
    
    return qrCode?.data || null;
  } catch (error) {
    throw new Error(`Failed to decode QR from buffer: ${error.message}`);
  }
}

/**
 * Decode QR code from image file path
 * 
 * @param {string} filePath - Path to image file
 * @returns {Promise<string|null>} Decoded QRIS string or null if not found
 */
async function decodeQRFromFile(filePath) {
  try {
    const image = await Jimp.read(filePath);
    
    const qrCode = jsQR(
      image.bitmap.data,
      image.bitmap.width,
      image.bitmap.height
    );
    
    return qrCode?.data || null;
  } catch (error) {
    throw new Error(`Failed to decode QR from file: ${error.message}`);
  }
}

/**
 * Decode QR code from image URL
 * 
 * @param {string} imageUrl - URL to image file
 * @param {Object} fetchOptions - Optional fetch options (headers, etc.)
 * @returns {Promise<string|null>} Decoded QRIS string or null if not found
 */
async function decodeQRFromUrl(imageUrl, fetchOptions = {}) {
  try {
    const response = await fetch(imageUrl, fetchOptions);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    return await decodeQRFromBuffer(buffer);
  } catch (error) {
    throw new Error(`Failed to decode QR from URL: ${error.message}`);
  }
}

/**
 * Check if a string is a valid QRIS string
 * 
 * @param {string} qrisString - String to check
 * @returns {boolean} True if valid QRIS format
 */
function isValidQRISString(qrisString) {
  if (!qrisString || typeof qrisString !== 'string') return false;
  
  // QRIS must start with "000201"
  if (!qrisString.startsWith('000201')) return false;
  
  // Minimum length (header + CRC = at least 20 chars)
  if (qrisString.length < 20) return false;
  
  return true;
}

module.exports = {
  decodeQRFromBase64,
  decodeQRFromBuffer,
  decodeQRFromFile,
  decodeQRFromUrl,
  isValidQRISString
};