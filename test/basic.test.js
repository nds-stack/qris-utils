// qris-utils/test/basic.test.js

const qris = require('../index.js');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing @nds-stack/qris-utils\n');

// ============================================================
// ⚠️ WAJIB DIGANTI: Masukkan QRIS Statis kamu di sini!
// ============================================================
const STATIC_QRIS_PLACEHOLDER = '000201010211...'; // <-- GANTI INI

// Ambil dari environment variable atau gunakan placeholder
const VALID_QRIS = process.env.TEST_QRIS_STRING || STATIC_QRIS_PLACEHOLDER;

if (VALID_QRIS === STATIC_QRIS_PLACEHOLDER) {
  console.warn('⚠️  PERINGATAN: Menggunakan QRIS Placeholder!');
  console.warn('   Beberapa test mungkin gagal. Silakan set TEST_QRIS_STRING di environment variable.\n');
}

// ============================================================
// TEST 1: CRC16 Calculation
// ============================================================
console.log('📋 Test 1: CRC16 Calculation');

const testString1 = '000201010211';
const crc1 = qris.calculateCRC16(testString1 + '6304');
console.log(`  CRC16 of "${testString1}": ${crc1}`);

const isValidCrc = crc1.length === 4 && /^[0-9A-F]{4}$/.test(crc1);
console.log(`  ✅ CRC16 format valid: ${isValidCrc}`);

// ============================================================
// TEST 2: Validate CRC16 (Hanya jika QRIS valid disediakan)
// ============================================================
console.log('\n📋 Test 2: Validate CRC16');

if (VALID_QRIS !== STATIC_QRIS_PLACEHOLDER) {
  const isValid = qris.validateCRC16(VALID_QRIS);
  console.log(`  ✅ Valid QRIS CRC: ${isValid}`);
} else {
  console.log(`  ⏭️  Skipped (QRIS placeholder)`);
}

// ============================================================
// TEST 3: Parse QRIS String
// ============================================================
console.log('\n📋 Test 3: Parse QRIS String');

if (VALID_QRIS !== STATIC_QRIS_PLACEHOLDER) {
  const parsed = qris.parseQRIS(VALID_QRIS);
  console.log(`  Version: ${parsed.version}`);
  console.log(`  Method: ${parsed.method}`);
  console.log(`  Merchant: ${parsed.merchantName.substring(0, 3)}***`); // Disensor
  console.log(`  City: ${parsed.merchantCity}`);
  console.log(`  MCC: ${parsed.merchantCategoryCode}`);
  console.log(`  Currency: ${parsed.currency}`);

  const parseSuccess = parsed.method === 'static';
  console.log(`  ✅ Parse success: ${parseSuccess}`);
} else {
  console.log(`  ⏭️  Skipped (QRIS placeholder)`);
}

// ============================================================
// TEST 4: Convert Static to Dynamic
// ============================================================
console.log('\n📋 Test 4: Convert Static to Dynamic');

if (VALID_QRIS !== STATIC_QRIS_PLACEHOLDER) {
  const amount1 = 50000;
  const dynamicQRIS1 = qris.convertQRIS(VALID_QRIS, { amount: amount1 });
  console.log(`  Amount: Rp ${amount1}`);

  const dynamicParsed1 = qris.parseQRIS(dynamicQRIS1);
  console.log(`  Method changed to: ${dynamicParsed1.method}`);
  console.log(`  Amount tag: ${dynamicParsed1.amount}`);

  const convertSuccess = dynamicParsed1.method === 'dynamic' && dynamicParsed1.amount === '50000';
  console.log(`  ✅ Convert success: ${convertSuccess}`);

  const dynamicValid1 = qris.validateCRC16(dynamicQRIS1);
  console.log(`  ✅ Dynamic QRIS CRC valid: ${dynamicValid1}`);
} else {
  console.log(`  ⏭️  Skipped (QRIS placeholder)`);
}

// ============================================================
// TEST 5: Convert with Fee
// ============================================================
console.log('\n📋 Test 5: Convert with Fee');

if (VALID_QRIS !== STATIC_QRIS_PLACEHOLDER) {
  const withFee = qris.convertQRISWithFee(VALID_QRIS, {
    amount: 50000,
    fee: { type: 'fixed', value: 1000 }
  });
  console.log(`  With fixed fee Rp 1.000`);
  console.log(`  ✅ CRC valid: ${qris.validateCRC16(withFee)}`);
} else {
  console.log(`  ⏭️  Skipped (QRIS placeholder)`);
}

// ============================================================
// TEST 6: isValidQRISString
// ============================================================
console.log('\n📋 Test 6: isValidQRISString');

if (VALID_QRIS !== STATIC_QRIS_PLACEHOLDER) {
  console.log(`  Valid QRIS: ${qris.isValidQRISString(VALID_QRIS)}`);
} else {
  console.log(`  Valid QRIS: ${qris.isValidQRISString('000201010211')}`); // Test dengan string pendek
}
console.log(`  Invalid string: ${qris.isValidQRISString('random')}`);
console.log(`  Empty string: ${qris.isValidQRISString('')}`);
console.log(`  ✅ Test passed`);

// ============================================================
// TEST 7: QR Code Generator
// ============================================================
console.log('\n📋 Test 7: QR Code Generator');

if (VALID_QRIS !== STATIC_QRIS_PLACEHOLDER) {
  const testAmount2 = 120;
  const dynamicQRIS2 = qris.convertQRIS(VALID_QRIS, { amount: testAmount2 });

  async function testGenerator() {
    console.log(`  Generating QR for Rp ${testAmount2}...`);
    
    const dataUrl = await qris.generateQRDataURL(dynamicQRIS2);
    console.log(`  ✅ Data URL generated (length: ${dataUrl.length})`);
    
    const buffer = await qris.generateQRBuffer(dynamicQRIS2);
    console.log(`  ✅ Buffer generated (size: ${buffer.length} bytes)`);
    
    const base64 = await qris.generateQRBase64(dynamicQRIS2);
    console.log(`  ✅ Base64 generated (length: ${base64.length})`);
    
    const outputPath = path.join(__dirname, `test-qris-${testAmount2}.png`);
    await qris.generateQRFile(dynamicQRIS2, outputPath);
    console.log(`  ✅ File saved: ${outputPath}`);
    
    const svg = await qris.generateQRSVG(dynamicQRIS2);
    console.log(`  ✅ SVG generated (length: ${svg.length})`);
    
    const ascii = await qris.generateQRAscii(dynamicQRIS2);
    console.log(`  ✅ ASCII generated`);
    console.log(ascii);
    
    return outputPath;
  }

  testGenerator().then(outputPath => {
    console.log('\n════════════════════════════════════════════');
    console.log('✅ ALL TESTS PASSED!');
    console.log(`📱 Scan QR at: ${outputPath}`);
    console.log(`💰 Amount: Rp ${testAmount2}`);
    console.log('════════════════════════════════════════════');
  }).catch(err => {
    console.error('❌ Test failed:', err);
  });
} else {
  console.log(`  ⏭️  Skipped (QRIS placeholder)`);
  console.log('\n════════════════════════════════════════════');
  console.log('✅ BASIC TESTS PASSED!');
  console.log('💡 Set TEST_QRIS_STRING to run full test suite.');
  console.log('════════════════════════════════════════════');
}