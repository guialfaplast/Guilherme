
import { GoogleGenAI, Type } from "@google/genai";
import { OrderFormData, OrderStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractFormDataFromImage = async (base64Image: string): Promise<Partial<OrderFormData>> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: `Extract all fields from this "PEDIDO DE ARTE E CYREL" form into a JSON object. 
          Use the following keys: item, data, fabricante, cliente, contato, telefone, vendedor, medidaSaco, pigmento, medidaArte, tipoArte (one of: Nova, Encaixe, Modificacao), pesoLiquido, pesoEmbalagem, validade, codigoBarras, repeticoes, placa (one of: Sim, Nao), numPistas, cores (array of EXACTLY 8 strings), cilindro, maquina, bobina, lineatura, espessuraCyrel (one of: 1.14, 2.8), tipoImpressao (one of: Interna, Externa), observacao, localSaida, arteEntregueEm, arteEntregueResp, aprovadoEm, aprovadoResp, precoCyrel.
          If a field is empty, return an empty string. If the form has fewer than 8 colors listed, fill the remaining array items with empty strings.`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          data: { type: Type.STRING },
          fabricante: { type: Type.STRING },
          cliente: { type: Type.STRING },
          contato: { type: Type.STRING },
          telefone: { type: Type.STRING },
          vendedor: { type: Type.STRING },
          medidaSaco: { type: Type.STRING },
          pigmento: { type: Type.STRING },
          medidaArte: { type: Type.STRING },
          tipoArte: { type: Type.STRING },
          pesoLiquido: { type: Type.STRING },
          pesoEmbalagem: { type: Type.STRING },
          validade: { type: Type.STRING },
          codigoBarras: { type: Type.STRING },
          repeticoes: { type: Type.STRING },
          placa: { type: Type.STRING },
          numPistas: { type: Type.STRING },
          cores: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          cilindro: { type: Type.STRING },
          maquina: { type: Type.STRING },
          bobina: { type: Type.STRING },
          lineatura: { type: Type.STRING },
          espessuraCyrel: { type: Type.STRING },
          tipoImpressao: { type: Type.STRING },
          observacao: { type: Type.STRING },
          localSaida: { type: Type.STRING },
          arteEntregueEm: { type: Type.STRING },
          arteEntregueResp: { type: Type.STRING },
          aprovadoEm: { type: Type.STRING },
          aprovadoResp: { type: Type.STRING },
          precoCyrel: { type: Type.STRING },
        }
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse OCR result", error);
    return {};
  }
};
