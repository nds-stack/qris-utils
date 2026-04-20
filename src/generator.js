// qris-utils/src/generator.js

const QRCode = require('qrcode');

/**
 * Generate QR code as data URL (base64 image)
 * 
 * @param {string} qrisString - QRIS string
 * @param {Object} options - QR code options
 * @param {string} options.errorCorrectionLevel - 'L', 'M', 'Q', 'H' (default: 'M')
 * @param {number} options.width - Width in pixels (optional)
 * @param {number} options.margin - Margin in modules (default: 4)
 * @returns {Promise<string>} Data URL (e.g., "data:image/png;base64,...")
 */
async function generateQRDataURL(qrisString, options = {}) {
  const { errorCorrectionLevel = 'M', width, margin = 4 } = options;
  
  try {
    return await QRCode.toDataURL(qrisString, {
      errorCorrectionLevel,
      width,
      margin
    });
  } catch (error) {
    throw new Error(`Failed to generate QR data URL: ${error.message}`);
  }
}

/**
 * Generate QR code as Buffer (PNG image)
 * 
 * @param {string} qrisString - QRIS string
 * @param {Object} options - QR code options
 * @returns {Promise<Buffer>} PNG image buffer
 */
async function generateQRBuffer(qrisString, options = {}) {
  const { errorCorrectionLevel = 'M', width, margin = 4 } = options;
  
  try {
    return await QRCode.toBuffer(qrisString, {
      errorCorrectionLevel,
      width,
      margin,
      type: 'png'
    });
  } catch (error) {
    throw new Error(`Failed to generate QR buffer: ${error.message}`);
  }
}

/**
 * Generate QR code as base64 string (without data URI prefix)
 * 
 * @param {string} qrisString - QRIS string
 * @param {Object} options - QR code options
 * @returns {Promise<string>} Base64 string
 */
async function generateQRBase64(qrisString, options = {}) {
  const dataURL = await generateQRDataURL(qrisString, options);
  return dataURL.replace(/^data:image\/\w+;base64,/, '');
}

/**
 * Save QR code to file
 * 
 * @param {string} qrisString - QRIS string
 * @param {string} filePath - Output file path
 * @param {Object} options - QR code options
 * @returns {Promise<void>}
 */
async function generateQRFile(qrisString, filePath, options = {}) {
  const { errorCorrectionLevel = 'M', width, margin = 4 } = options;
  
  try {
    await QRCode.toFile(filePath, qrisString, {
      errorCorrectionLevel,
      width,
      margin,
      type: 'png'
    });
  } catch (error) {
    throw new Error(`Failed to save QR file: ${error.message}`);
  }
}

/**
 * Generate QR code as SVG string
 * 
 * @param {string} qrisString - QRIS string
 * @param {Object} options - QR code options
 * @returns {Promise<string>} SVG string
 */
async function generateQRSVG(qrisString, options = {}) {
  const { errorCorrectionLevel = 'M', margin = 4 } = options;
  
  try {
    return await QRCode.toString(qrisString, {
      errorCorrectionLevel,
      margin,
      type: 'svg'
    });
  } catch (error) {
    throw new Error(`Failed to generate QR SVG: ${error.message}`);
  }
}

/**
 * Generate QR code as ASCII/terminal output
 * 
 * @param {string} qrisString - QRIS string
 * @param {Object} options - QR code options
 * @returns {Promise<string>} ASCII string
 */
async function generateQRAscii(qrisString, options = {}) {
  const { errorCorrectionLevel = 'M', margin = 1 } = options;
  
  try {
    return await QRCode.toString(qrisString, {
      errorCorrectionLevel,
      margin,
      type: 'terminal',
      small: true
    });
  } catch (error) {
    throw new Error(`Failed to generate QR ASCII: ${error.message}`);
  }
}

module.exports = {
  generateQRDataURL,
  generateQRBuffer,
  generateQRBase64,
  generateQRFile,
  generateQRSVG,
  generateQRAscii
};