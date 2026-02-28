import axios from 'axios';

export async function transcribeAudio(audioBlob: Blob): Promise<{ text: string }> {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'audio.webm');

  const apiUrl = import.meta.env.VITE_SPEECH_API_URL || 'http://localhost:3001/api/speech';

  try {
    const response = await axios.post(apiUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { text: response.data.text };
  } catch (error) {
    console.error('Speech API Error:', error);
    throw new Error('Erreur de reconnaissance vocale.');
  }
}
