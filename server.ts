import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // Health & AI availability check
  app.get("/api/health", (_req, res) => {
    const hasKey = Boolean(getGeminiClient());
    res.json({ ok: true, geminiConfigured: hasKey });
  });

  // Real server-side Gemini Vision waste classification endpoint
  app.post("/api/classify-waste", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server.",
        code: "API_NOT_CONFIGURED",
      });
      return;
    }

    try {
      const { imageDataUrl, hintLocation } = req.body as {
        imageDataUrl?: string;
        hintLocation?: string;
      };

      if (!imageDataUrl || typeof imageDataUrl !== "string") {
        res.status(400).json({ error: "Missing imageDataUrl in request body." });
        return;
      }

      let mimeType = "image/jpeg";
      let base64Data = "";

      if (imageDataUrl.startsWith("data:")) {
        const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (!match) {
          res.status(400).json({ error: "Invalid base64 data URL format." });
          return;
        }
        mimeType = match[1];
        base64Data = match[2];
      } else if (imageDataUrl.startsWith("/src/assets/")) {
        // Safe local asset lookup within src/assets/images
        const safeRel = path.normalize(imageDataUrl).replace(/^\/+/, "");
        if (!safeRel.startsWith("src/assets/")) {
          res.status(400).json({ error: "Invalid asset path." });
          return;
        }
        const absPath = path.resolve(__dirname, safeRel);
        if (!fs.existsSync(absPath)) {
          res.status(404).json({ error: "Asset file not found." });
          return;
        }
        base64Data = fs.readFileSync(absPath).toString("base64");
        mimeType = absPath.endsWith(".png") ? "image/png" : "image/jpeg";
      } else {
        res.status(400).json({ error: "Unsupported image format." });
        return;
      }

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        store: false,
        system_instruction:
          "You are EcoLoop AI's environmental waste vision analyzer. Inspect the uploaded photograph and classify plastic waste into one of exactly four categories: 'bottles', 'plastic bags', 'packaging', or 'mixed plastic'. Estimate realistic weight in kg (0.5 to 50), polymer resin grade (e.g., PET #1, HDPE #2, LDPE #4, PP #5, Mixed), contamination/cleanliness level, urgency ('Standard', 'Elevated', 'Urgent'), and provide a concise 1-sentence operational note for the collection crew.",
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: base64Data,
          },
          {
            type: "text",
            text: `Classify the plastic waste in this photo.${hintLocation ? ` Location context: ${hintLocation}.` : ""}`,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              category: {
                type: "string",
                enum: ["bottles", "plastic bags", "packaging", "mixed plastic"],
              },
              estimatedKg: { type: "number" },
              confidence: { type: "number" },
              polymerType: { type: "string" },
              urgency: {
                type: "string",
                enum: ["Standard", "Elevated", "Urgent"],
              },
              summary: { type: "string" },
            },
            required: [
              "category",
              "estimatedKg",
              "confidence",
              "polymerType",
              "urgency",
              "summary",
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty response from Gemini Vision model." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        source: "gemini-live",
        model: "gemini-4-hydrogen",
        ...parsed,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to classify waste image.";
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EcoLoop AI server running at http://localhost:${PORT}`);
  });
}

startServer();
