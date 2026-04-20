// qris-utils/index.d.ts

declare module '@nds-stack/qris-utils' {
  // TLV Types
  export interface TLVElement {
    tag: string;
    name: string;
    length: number;
    value: string;
    children?: TLVElement[];
  }
  
  export interface MerchantAccountInfo {
    tag: string;
    globallyUniqueId: string;
    merchantId?: string;
    merchantCriteria?: string;
    fields: TLVElement[];
  }
  
  export interface QRISData {
    version: string;
    method: 'static' | 'dynamic';
    merchantAccountInfo: MerchantAccountInfo[];
    merchantCategoryCode: string;
    currency: string;
    amount?: string;
    countryCode: string;
    merchantName: string;
    merchantCity: string;
    postalCode: string;
    additionalData?: TLVElement[];
    crc: string;
    raw: TLVElement[];
  }
  
  export interface ConvertOptions {
    amount: number;
  }
  
  export interface ConvertWithFeeOptions {
    amount: number;
    fee?: {
      type: 'fixed' | 'percentage';
      value: number;
    };
  }
  
  // CRC16
  export function calculateCRC16(str: string): string;
  export function validateCRC16(qrisString: string): boolean;
  
  // Parser
  export function parseTLV(data: string): TLVElement[];
  export function parseQRIS(qrisString: string): QRISData;
  export const TAG_NAMES: Record<string, string>;
  export const NESTED_TAGS: Set<string>;
  
  // Converter
  export function buildTLVString(elements: TLVElement[]): string;
  export function makeTLV(tag: string, value: string, name?: string): TLVElement;
  export function convertQRIS(qrisString: string, options: ConvertOptions): string;
  export function convertQRISWithFee(qrisString: string, options: ConvertWithFeeOptions): string;
  
  // Decoder
  export function decodeQRFromBase64(base64Image: string): Promise<string | null>;
  export function decodeQRFromBuffer(imageBuffer: Buffer): Promise<string | null>;
  export function decodeQRFromFile(filePath: string): Promise<string | null>;
  export function decodeQRFromUrl(imageUrl: string, fetchOptions?: any): Promise<string | null>;
  export function isValidQRISString(qrisString: string): boolean;

  // Generator
  export function generateQRDataURL(qrisString: string, options?: QRGeneratorOptions): Promise<string>;
  export function generateQRBuffer(qrisString: string, options?: QRGeneratorOptions): Promise<Buffer>;
  export function generateQRBase64(qrisString: string, options?: QRGeneratorOptions): Promise<string>;
  export function generateQRFile(qrisString: string, filePath: string, options?: QRGeneratorOptions): Promise<void>;
  export function generateQRSVG(qrisString: string, options?: QRGeneratorOptions): Promise<string>;
  export function generateQRAscii(qrisString: string, options?: QRGeneratorOptions): Promise<string>;

  export interface QRGeneratorOptions {
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
    width?: number;
    margin?: number;
  }
}