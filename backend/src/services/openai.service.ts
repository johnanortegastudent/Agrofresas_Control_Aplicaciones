import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export class OpenAIService {
  /**
   * Transcribe audio a texto usando Whisper
   * @param audioPath Ruta del archivo de audio
   * @returns Texto transcrito e idioma detectado
   */
  static async transcribeAudio(audioPath: string): Promise<{
    text: string;
    language: string;
  }> {
    try {
      const audioFile = fs.createReadStream(audioPath);

      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
        language: undefined, // Auto-detectar idioma
        response_format: 'verbose_json',
      });

      return {
        text: transcription.text,
        language: (transcription as any).language || 'unknown',
      };
    } catch (error: any) {
      console.error('Error al transcribir audio:', error);
      throw new Error(`Error en transcripción: ${error.message}`);
    }
  }

  /**
   * Traduce texto a español
   * @param text Texto a traducir
   * @param sourceLanguage Idioma de origen (opcional)
   * @returns Texto traducido
   */
  static async translateToSpanish(
    text: string,
    sourceLanguage?: string
  ): Promise<string> {
    try {
      // Si ya está en español, no traducir
      if (sourceLanguage === 'es' || sourceLanguage === 'spanish') {
        return text;
      }

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `Eres un traductor profesional. Traduce el siguiente texto a español manteniendo el contexto y significado original. Si el texto ya está en español, devuélvelo tal cual. Responde SOLO con la traducción, sin explicaciones adicionales.`,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      });

      return completion.choices[0]?.message?.content || text;
    } catch (error: any) {
      console.error('Error al traducir texto:', error);
      // Si falla la traducción, devolver el texto original
      return text;
    }
  }

  /**
   * Detecta el idioma de un texto
   * @param text Texto a analizar
   * @returns Código de idioma (ej: 'es', 'en', 'fr')
   */
  static async detectLanguage(text: string): Promise<string> {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Detecta el idioma del siguiente texto y responde SOLO con el código ISO 639-1 del idioma (ej: 'es' para español, 'en' para inglés, 'fr' para francés). Responde únicamente con 2 letras.`,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        temperature: 0,
        max_tokens: 10,
      });

      const detectedLang = completion.choices[0]?.message?.content?.trim().toLowerCase() || 'unknown';
      return detectedLang;
    } catch (error: any) {
      console.error('Error al detectar idioma:', error);
      return 'unknown';
    }
  }

  /**
   * Procesa un audio completo: transcripción + traducción
   * @param audioPath Ruta del archivo de audio
   * @returns Objeto con transcripción original y traducción
   */
  static async processAudio(audioPath: string): Promise<{
    originalText: string;
    translatedText: string;
    detectedLanguage: string;
  }> {
    // 1. Transcribir audio
    const { text, language } = await this.transcribeAudio(audioPath);

    // 2. Traducir a español si no está en español
    const translatedText = await this.translateToSpanish(text, language);

    return {
      originalText: text,
      translatedText: translatedText,
      detectedLanguage: language,
    };
  }
}
