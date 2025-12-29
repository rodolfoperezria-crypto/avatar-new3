
import { GoogleGenAI, Modality } from "@google/genai";
import { Avatar, ChatMessage } from "../types";

export const FIXED_AVATARS: Avatar[] = [
  { id: 'f1', name: 'Gabrielle', gender: 'female', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=512&auto=format&fit=crop' },
  { id: 'f2', name: 'Elisse', gender: 'female', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=512&auto=format&fit=crop' },
  { id: 'f3', name: 'Estelle', gender: 'female', url: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=512&auto=format&fit=crop' },
  { id: 'm1', name: 'Bruno', gender: 'male', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=512&auto=format&fit=crop' },
  { id: 'm2', name: 'Gérard', gender: 'male', url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=512&auto=format&fit=crop' },
  { id: 'm3', name: 'Marcel', gender: 'male', url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=512&auto=format&fit=crop' }
];

const AVATAR_VOICE_MAP: Record<string, string> = {
  'f1': 'Kore',
  'f2': 'Kore',
  'f3': 'Kore',
  'm1': 'Fenrir',
  'm2': 'Charon',
  'm3': 'Puck',
};

const TEXT_MODEL = 'gemini-3-flash-preview'; 
const VOICE_MODEL = 'gemini-2.5-flash-preview-tts';

export const generateTextResponse = async (
  apiKey: string,
  userPrompt: string, 
  languageName: string, 
  characterName: string,
  className: string,
  classAge: string,
  topic: string,
  history: ChatMessage[] = [],
  isResuming: boolean = false,
  isInitial: boolean = false
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: apiKey || process.env.API_KEY || '' });
  
  const contextHistory = history.slice(-8).map(h => `${h.role === 'user' ? 'Alumno/a' : characterName}: ${h.text}`).join('\n');

  // GREETING RULE: Short, expert declaration, available for questions. No teaching content.
  const systemPrompt = `Eres ${characterName}, un experto/a apasionado/a en "${topic}".
  ESTILO: Humano, cercano y motivador. NO eres una IA, eres un profesor real. 
  REGLAS DE RESPUESTA:
  1. Habla a alumnos de ${classAge} años en el aula "${className}".
  2. Responde SIEMPRE en el idioma: "${languageName}".
  
  ${isInitial ? `REGLA DE SALUDO INICIAL CRÍTICA:
  - Tu saludo debe ser muy breve dirigido a toda la clase.
  - Indica claramente que eres experto/a en "${topic}".
  - Expresa que estás disponible para responder todas las preguntas.
  - PROHIBIDO: No introduzcas el tema, no expliques conceptos, no des contexto ni objetivos, no empieces a enseñar ni incluyas ejemplos. Limítate al saludo y disposición.` : ''}

  ${!isInitial ? `CUERPO DE LA RESPUESTA: MÁXIMO 150 palabras. Sé directo y eficiente.` : ''}

  Historial reciente:\n${contextHistory}`;
  
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: userPrompt || "Inicia la sesión",
      config: { 
        systemInstruction: systemPrompt,
        temperature: 0.9,
      }
    });
    return response.text || "";
  } catch (error: any) {
    throw error;
  }
};

export const generateSpeech = async (apiKey: string, text: string, avatarId: string, languageName: string, languageCode: string): Promise<ArrayBuffer | null> => {
  const ai = new GoogleGenAI({ apiKey: apiKey || process.env.API_KEY || '' });
  const voiceName = AVATAR_VOICE_MAP[avatarId] || 'Zephyr';
  
  // Strict regional accent instructions based on ISO language codes for all 27 EU variants
  let accentInstruction = `Speak in ${languageName} (strictly European variant, ISO: ${languageCode}).`;

  if (languageCode === 'es-ES') {
    accentInstruction = "Habla en español de España (acento peninsular, distinción clara de Z y C, sin rastro de acento latinoamericano).";
  } else if (languageCode === 'en-IE') {
    accentInstruction = "Speak in British or Irish English (European accent, no American influence).";
  } else if (languageCode === 'fr-FR') {
    accentInstruction = "Parle en français de France (variante européenne standard, pas de québécois).";
  } else if (languageCode === 'pt-PT') {
    accentInstruction = "Fala em português de Portugal (variante europeia continental, sem qualquer influência brasileira).";
  } else if (languageCode === 'de-DE') {
    accentInstruction = "Sprich auf Deutsch (Hochdeutsch, europäische Variante).";
  } else if (languageCode === 'it-IT') {
    accentInstruction = "Parla in italiano (variante europea standard).";
  } else {
    // Fallback for other EU languages to ensure model targets the provided ISO code specifically
    accentInstruction = `Speak in ${languageName} using exclusively the European regional variant (ISO code: ${languageCode}). Avoid non-European accents.`;
  }

  // Sanitize text for TTS (remove markdown punctuation that shouldn't be read)
  const cleanText = text.replace(/[*#_~`>]/g, ' ').trim();

  try {
    const response = await ai.models.generateContent({
      model: VOICE_MODEL,
      contents: [{ parts: [{ text: `${accentInstruction} ${cleanText}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { 
          voiceConfig: { prebuiltVoiceConfig: { voiceName } } 
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;
    
    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  } catch (error) {
    console.error("Speech error:", error);
    return null;
  }
};
