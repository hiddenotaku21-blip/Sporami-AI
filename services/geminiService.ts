import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, UploadedFile } from "../types";

// In a real backend, this would be server-side.
// We are using the client SDK directly as requested for the SPA demo.
const apiKey = process.env.API_KEY || ''; 

const ai = new GoogleGenAI({ apiKey });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary_manager: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 bullet points summarizing the document for a manager.",
    },
    summary_ceo: {
      type: Type.STRING,
      description: "A single paragraph summary for the CEO.",
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
          provenance: { type: Type.STRING, description: "Quote from doc supporting this issue" },
        },
        required: ["text", "severity", "provenance"],
      },
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          impact: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
          confidence: { type: Type.NUMBER, description: "0-100 score" },
          provenance: { type: Type.STRING },
        },
        required: ["text", "impact", "confidence", "provenance"],
      },
    },
    sop: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.INTEGER },
          description: { type: Type.STRING },
          owner_role: { type: Type.STRING },
          due_timeline: { type: Type.STRING },
        },
        required: ["step", "description", "owner_role", "due_timeline"],
      },
      description: "Exactly 6 steps.",
    },
    numeric_highlights: {
      type: Type.ARRAY,
      description: "Key numeric data points extracted (e.g. Revenue: $1M).",
      items: {
        type: Type.OBJECT,
        properties: {
            label: { type: Type.STRING, description: "Label of the metric, e.g. Revenue" },
            value: { type: Type.STRING, description: "Value of the metric, e.g. $1M" }
        },
        required: ["label", "value"]
      }, 
    },
    confidence_score: {
      type: Type.NUMBER,
      description: "Overall confidence score of the analysis (0-100).",
    },
    provenance_snippets: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Key text snippets from the document used for analysis.",
    },
  },
  required: [
    "summary_manager",
    "summary_ceo",
    "issues",
    "opportunities",
    "sop",
    "numeric_highlights",
    "confidence_score",
    "provenance_snippets",
  ],
};

export const analyzeDocument = async (
  file: UploadedFile,
  refineInstruction?: string
): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please set it in your environment.");
  }

  const modelId = "gemini-3-pro-preview"; // Multimodal support

  const systemInstruction = `
    You are Sporami AI, an elite business consultant. 
    Analyze the provided document (Image, PDF, CSV, or Text) meticulously.
    Extract insights, identify critical issues, score opportunities, and generate an executable 6-step SOP.
    
    ${refineInstruction ? `Refinement Instruction: ${refineInstruction}` : ""}
    
    Ensure all outputs are strictly grounded in the provided document content.
  `;

  let parts: any[] = [];

  if (file.type === 'text' || file.type === 'csv') {
    parts.push({ text: file.content });
  } else {
    // PDF or Image
    parts.push({
      inlineData: {
        mimeType: file.mimeType,
        data: file.content,
      },
    });
  }

  parts.push({ text: "Perform the comprehensive Sporami business analysis." });

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        thinkingConfig: { thinkingBudget: 2048 } // Leveraging thinking for deep analysis
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini.");

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const askFollowUp = async (
  contextText: string,
  history: { role: string; parts: { text: string }[] }[],
  question: string
): Promise<string> => {
    if (!apiKey) throw new Error("API Key missing");

    const chat = ai.chats.create({
        model: "gemini-3-pro-preview",
        history: [
            {
                role: "user",
                parts: [{ text: `Context from document analysis:\n${contextText}` }],
            },
            {
                role: "model",
                parts: [{ text: "Understood. I have the context. What would you like to know?" }],
            },
            ...history
        ],
    });

    const result = await chat.sendMessage({ message: question });
    return result.text || "I could not generate a response.";
};