const GEMINI_MODEL = 'gemini-2.0-flash-exp';
const GEMINI_IMAGE_MODEL = 'imagen-3.0-generate-002';

const getApiKey = () => {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) {
    throw new Error('VITE_GEMINI_API_KEY is not set.');
  }
  return key;
};

export const callGemini = async (systemPrompt, text) => {
  const apiKey = getApiKey();
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text }],
          },
        ],
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
      }),
    }
  );

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error?.message || response.statusText);
  }

  const result = await response.json();
  const suggestion = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!suggestion) {
    throw new Error('No suggestion returned by Gemini');
  }
  return suggestion;
};

export const generateImage = async (prompt) => {
  const apiKey = getApiKey();
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_IMAGE_MODEL}:predict?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: { sampleCount: 1 },
      }),
    }
  );

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error?.message || response.statusText);
  }

  const result = await response.json();
  const base64 = result.predictions?.[0]?.bytesBase64Encoded;
  if (!base64) {
    throw new Error('Image bytes missing from Gemini response');
  }
  return `data:image/png;base64,${base64}`;
};
