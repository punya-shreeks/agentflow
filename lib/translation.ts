// Translation utility functions

/**
 * Available languages for translation
 */
export const availableLanguages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
];

/**
 * Translates text to the target language
 * @param text Text to translate
 * @param targetLang Target language code
 * @returns Promise with translated text
 */
export async function translateText(text: string, targetLang: string): Promise<string> {
  // In a production environment, this would call a translation API like Google Translate or DeepL
  // For this demo, we'll simulate translation with a mock implementation
  
  try {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return mock translated text based on language
    return mockTranslation(text, targetLang);
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text on error
  }
}

/**
 * Mock translation function for demo purposes
 * In production, this would be replaced with actual API calls
 */
function mockTranslation(text: string, targetLang: string): string {
  // Simple mock translations for demo purposes
  const mockPrefixes: Record<string, string> = {
    'es': '[ES] ',
    'fr': '[FR] ',
    'de': '[DE] ',
    'it': '[IT] ',
    'pt': '[PT] ',
    'ru': '[RU] ',
    'zh': '[ZH] ',
    'ja': '[JA] ',
    'ko': '[KO] ',
    'ar': '[AR] ',
    'hi': '[HI] ',
  };
  
  // If target is English or unknown language, return original text
  if (targetLang === 'en' || !mockPrefixes[targetLang]) {
    return text;
  }
  
  // Add language prefix to simulate translation
  return mockPrefixes[targetLang] + text;
}

/**
 * Detects the language of the provided text
 * @param text Text to analyze
 * @returns Detected language code
 */
export function detectLanguage(text: string): string {
  // In production, this would use a language detection API
  // For this demo, we'll always return English
  return 'en';
}