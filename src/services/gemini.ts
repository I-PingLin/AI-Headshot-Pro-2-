import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function extractBase64AndMimeType(dataUrl: string) {
  const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid base64 string');
  }
  return {
    mimeType: matches[1],
    data: matches[2]
  };
}

export async function generateHeadshot(imageDataUrl: string, style: string): Promise<string> {
  const { mimeType, data } = extractBase64AndMimeType(imageDataUrl);
  
  const prompt = `Transform this casual selfie into a professional corporate headshot. The person should be wearing professional business attire. The background should be: ${style}. Maintain the person's facial features, likeness, and expression as much as possible. High quality, photorealistic, professional lighting.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: data,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const outMimeType = part.inlineData.mimeType || 'image/jpeg';
      return `data:${outMimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}

export async function editImage(imageDataUrl: string, editPrompt: string): Promise<string> {
  const { mimeType, data } = extractBase64AndMimeType(imageDataUrl);

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: data,
            mimeType: mimeType,
          },
        },
        {
          text: editPrompt,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const outMimeType = part.inlineData.mimeType || 'image/jpeg';
      return `data:${outMimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}
