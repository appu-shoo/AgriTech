import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function detectDisease(imageBase64: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64,
            },
          },
          {
            text: "Analyze this plant leaf image. Identify the disease (if any), provide a brief description, a warning message, and treatment recommendations. Return the result in JSON format with keys: 'diseaseName', 'description', 'warning', 'treatment'. If healthy, say 'Healthy' for diseaseName.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error detecting disease:", error);
    return null;
  }
}

export async function getCropRecommendation(soilParams: {
  n: number;
  p: number;
  k: number;
  ph: number;
  rainfall: number;
  location: string;
}) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on these soil parameters: Nitrogen=${soilParams.n}, Phosphorus=${soilParams.p}, Potassium=${soilParams.k}, pH=${soilParams.ph}, Rainfall=${soilParams.rainfall}mm, Location=${soilParams.location}. Recommend the best crop to grow. Provide the recommendation in JSON format with keys: 'recommendedCrop', 'reasoning', 'cultivationTips'.`,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error getting crop recommendation:", error);
    return null;
  }
}

export async function predictYield(params: {
  rainfall: number;
  temp: number;
  humidity: number;
  soilType: string;
  cropType: string;
  area: number;
}) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Predict the crop yield (in tons) for: Crop=${params.cropType}, Area=${params.area} acres, Soil=${params.soilType}, Rainfall=${params.rainfall}mm, Temp=${params.temp}°C, Humidity=${params.humidity}%. Provide the prediction in JSON format with keys: 'predictedYield', 'confidence', 'factors'.`,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error predicting yield:", error);
    return null;
  }
}
