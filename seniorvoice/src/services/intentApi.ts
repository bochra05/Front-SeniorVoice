import axios from 'axios';

export async function detectIntent(text: string): Promise<{ intent: string; entities: Record<string, any> }> {
  const apiUrl = import.meta.env.VITE_INTENT_API_URL || 'http://localhost:3002/api/intent';

  try {
    const response = await axios.post(apiUrl, { text });
    return {
      intent: response.data.intent,
      entities: response.data.entities || {},
    };
  } catch (error) {
    console.error('Intent API Error:', error);
    throw new Error('Je n’ai pas bien compris. Répétez s’il vous plaît.');
  }
}
