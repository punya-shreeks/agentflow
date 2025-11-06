// DLP (Data Loss Prevention) Scanner

/**
 * Types of sensitive data that can be detected
 */
export enum SensitiveDataType {
  CreditCard = 'CREDIT_CARD',
  SSN = 'SSN',
  Email = 'EMAIL',
  PhoneNumber = 'PHONE_NUMBER',
  Password = 'PASSWORD',
  APIKey = 'API_KEY',
  IPAddress = 'IP_ADDRESS',
  PersonalIdentifier = 'PERSONAL_IDENTIFIER',
}

/**
 * Result of a DLP scan
 */
export interface DLPScanResult {
  hasSensitiveData: boolean;
  detections: DLPDetection[];
  scanId: string;
  timestamp: string;
}

/**
 * Individual sensitive data detection
 */
export interface DLPDetection {
  type: SensitiveDataType;
  confidence: number;
  excerpt: string;
  position: {
    start: number;
    end: number;
  };
}

/**
 * Regular expressions for detecting different types of sensitive data
 */
const DETECTION_PATTERNS = {
  [SensitiveDataType.CreditCard]: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
  [SensitiveDataType.SSN]: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
  [SensitiveDataType.Email]: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  [SensitiveDataType.PhoneNumber]: /\b(?:\+\d{1,3}[-\s]?)?\(?\d{3}\)?[-\s]?\d{3}[-\s]?\d{4}\b/g,
  [SensitiveDataType.Password]: /\b(?:password|passwd|pwd)\s*[=:]\s*["']?[^"'\s]+["']?/gi,
  [SensitiveDataType.APIKey]: /\b(?:api[_-]?key|access[_-]?token|secret[_-]?key)\s*[=:]\s*["']?[A-Za-z0-9_\-\.]{16,}["']?/gi,
  [SensitiveDataType.IPAddress]: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
  [SensitiveDataType.PersonalIdentifier]: /\b(?:passport|license|id number|social security)\s*[:#=]\s*["']?[\w\d]+["']?/gi,
};

/**
 * Scans text for sensitive data
 * @param text Text to scan
 * @returns Scan result with detections
 */
export function scanForSensitiveData(text: string): DLPScanResult {
  const detections: DLPDetection[] = [];
  
  // Check each pattern
  Object.entries(DETECTION_PATTERNS).forEach(([type, pattern]) => {
    const matches = [...text.matchAll(pattern as RegExp)];
    
    matches.forEach(match => {
      if (match.index !== undefined) {
        const excerpt = match[0];
        const start = match.index;
        const end = start + excerpt.length;
        
        // Calculate confidence based on pattern type and match characteristics
        const confidence = calculateConfidence(type as SensitiveDataType, excerpt);
        
        detections.push({
          type: type as SensitiveDataType,
          confidence,
          excerpt,
          position: { start, end }
        });
      }
    });
  });
  
  return {
    hasSensitiveData: detections.length > 0,
    detections,
    scanId: generateScanId(),
    timestamp: new Date().toISOString()
  };
}

/**
 * Calculates confidence score for a detection
 * @param type Type of sensitive data
 * @param excerpt Detected text
 * @returns Confidence score between 0 and 1
 */
function calculateConfidence(type: SensitiveDataType, excerpt: string): number {
  // Simple confidence calculation based on pattern type and length
  // In a real implementation, this would use more sophisticated heuristics
  switch (type) {
    case SensitiveDataType.CreditCard:
      // Higher confidence for credit card numbers that pass Luhn algorithm
      return passesLuhnCheck(excerpt.replace(/\D/g, '')) ? 0.95 : 0.7;
    case SensitiveDataType.SSN:
      return 0.9;
    case SensitiveDataType.Email:
      return excerpt.includes('.') ? 0.85 : 0.6;
    case SensitiveDataType.APIKey:
      return excerpt.length > 20 ? 0.8 : 0.5;
    default:
      return 0.7;
  }
}

/**
 * Simple implementation of Luhn algorithm for credit card validation
 * @param digits Credit card number digits
 * @returns Whether the number passes the Luhn check
 */
function passesLuhnCheck(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  
  // Loop from right to left
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i));
    
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  
  return sum % 10 === 0;
}

/**
 * Generates a unique scan ID
 * @returns Unique scan ID
 */
function generateScanId(): string {
  return `scan-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * Redacts sensitive information from text
 * @param text Original text
 * @param detections List of sensitive data detections
 * @returns Redacted text
 */
export function redactSensitiveData(text: string, detections: DLPDetection[]): string {
  // Sort detections by position in reverse order to avoid offset issues
  const sortedDetections = [...detections].sort((a, b) => b.position.start - a.position.start);
  
  let redactedText = text;
  
  sortedDetections.forEach(detection => {
    const { start, end } = detection.position;
    const redactionText = getRedactionText(detection.type);
    redactedText = redactedText.substring(0, start) + redactionText + redactedText.substring(end);
  });
  
  return redactedText;
}

/**
 * Gets appropriate redaction text for a type of sensitive data
 * @param type Type of sensitive data
 * @returns Redaction text
 */
function getRedactionText(type: SensitiveDataType): string {
  switch (type) {
    case SensitiveDataType.CreditCard:
      return '[REDACTED CREDIT CARD]';
    case SensitiveDataType.SSN:
      return '[REDACTED SSN]';
    case SensitiveDataType.Email:
      return '[REDACTED EMAIL]';
    case SensitiveDataType.PhoneNumber:
      return '[REDACTED PHONE]';
    case SensitiveDataType.Password:
      return '[REDACTED PASSWORD]';
    case SensitiveDataType.APIKey:
      return '[REDACTED API KEY]';
    case SensitiveDataType.IPAddress:
      return '[REDACTED IP]';
    case SensitiveDataType.PersonalIdentifier:
      return '[REDACTED PERSONAL ID]';
    default:
      return '[REDACTED]';
  }
}