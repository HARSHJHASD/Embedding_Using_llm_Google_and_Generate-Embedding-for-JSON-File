import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";

dotenv.config();

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.urlencoded({ extended: true }));

const publicDir = path.join(process.cwd(), "public");

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir);
}

app.use(express.static(publicDir));

let prompt = "";

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Gemini Image Generator</title>

      <style>
        body {
          font-family: Arial;
          max-width: 800px;
          margin: 40px auto;
          padding: 20px;
        }

        textarea {
          width: 100%;
          padding: 10px;
          box-sizing: border-box;
        }

        button {
          margin-top: 10px;
          padding: 10px 20px;
          background: black;
          color: white;
          border: 0;
          cursor: pointer;
        }

        img {
          max-width: 100%;
          margin-top: 20px;
          border-radius: 8px;
        }
      </style>
    </head>

    <body>

      <h1>Generate Image with Gemini</h1>

      <form action="/generate-image" method="POST">

        <textarea
          name="prompt"
          rows="4"
          placeholder="A futuristic city at sunset..."
          required
        ></textarea>

        <br>

        <button type="submit">
          Generate Image
        </button>

      </form>

      ${
        prompt
          ? `
            <hr>

            <h2>Generated Image</h2>

            <p>${prompt}</p>

            <img
              src="/generated-image.png?v=${Date.now()}"
              alt="Generated image"
            />
          `
          : ""
      }

    </body>
    </html>
  `);
});

app.post("/generate-image", async (req, res) => {
  try {
    prompt = req.body.prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: prompt,
    });

    const part = response.candidates[0].content.parts.find(
      (part) => part.inlineData
    );

    if (!part) {
      throw new Error("No image returned");
    }

    const imageBuffer = Buffer.from(
      part.inlineData.data,
      "base64"
    );

    fs.writeFileSync(
      path.join(publicDir, "generated-image.png"),
      imageBuffer
    );

    res.redirect("/");
  } catch (error) {
    console.error(error);

    res.status(500).send(`
      <h2>Image generation failed</h2>
      <p>${error.message}</p>
      <a href="/">Go Back</a>
    `);
  }
});

app.listen(3000, () => {
  console.log("http://localhost:3000");
});