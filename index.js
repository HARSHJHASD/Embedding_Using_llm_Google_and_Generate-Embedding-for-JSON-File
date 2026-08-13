import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import multer from "multer";

dotenv.config();

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Multer
const upload = multer({
  dest: "uploads/",
});

// Store result temporarily for rendering
let result = null;

// Home page
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>

      <head>
        <title>Gemini Image Understanding</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
          }

          h1 {
            margin-bottom: 30px;
          }

          form {
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 10px;
          }

          input[type="text"] {
            width: 95%;
            padding: 10px;
            margin-top: 10px;
          }

          input[type="file"] {
            margin-bottom: 10px;
          }

          button {
            padding: 10px 20px;
            background: black;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
          }

          button:hover {
            background: #333;
          }

          .result {
            margin-top: 30px;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 10px;
            background: #f8f8f8;
          }

          .result h2 {
            margin-top: 0;
          }

          .error {
            margin-top: 30px;
            padding: 15px;
            background: #ffe5e5;
            color: #b00000;
            border-radius: 8px;
          }

          pre {
            white-space: pre-wrap;
            word-wrap: break-word;
            font-family: Arial, sans-serif;
            line-height: 1.6;
          }
        </style>

      </head>

      <body>

        <h1>Read & Understand Image using Gemini</h1>

        <form
          action="/analyze-image"
          method="POST"
          enctype="multipart/form-data"
        >

          <label>
            <strong>Select Image</strong>
          </label>

          <br /><br />

          <input
            type="file"
            name="image"
            accept="image/*"
            required
          />

          <br /><br />

          <label>
            <strong>Ask Gemini</strong>
          </label>

          <br />

          <input
            type="text"
            name="prompt"
            placeholder="What do you want to know about this image?"
          />

          <br /><br />

          <button type="submit">
            Analyze Image
          </button>

        </form>

        ${
          result
            ? `
              <div class="result">

                <h2>Gemini Response</h2>

                <p>
                  <strong>Prompt:</strong>
                  ${result.prompt}
                </p>

                <hr />

                <pre>${result.text}</pre>

              </div>
            `
            : ""
        }

      </body>

    </html>
  `);
});

// Analyze image
app.post(
  "/analyze-image",
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        result = {
          error: "No image uploaded",
        };

        return res.redirect("/");
      }

      const imagePath = req.file.path;

      const prompt =
        req.body.prompt ||
        "Describe this image in detail. Explain what you see and identify any important text, objects, or information.";

      // Read image
      const imageData = fs.readFileSync(imagePath);

      // Convert image to Base64
      const base64Image = imageData.toString("base64");

      // Send image + prompt to Gemini
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",

        contents: [
          {
            role: "user",

            parts: [
              {
                text: prompt,
              },

              {
                inlineData: {
                  mimeType: req.file.mimetype,
                  data: base64Image,
                },
              },
            ],
          },
        ],
      });

      console.log("Gemini response:");
      console.log(response.text);

      // Store result
      result = {
        prompt: prompt,
        text: response.text,
      };

      Delete uploaded image
      fs.unlink(imagePath, (error) => {
        if (error) {
          console.error("Failed to delete image:", error);
        }
      });

      // Go back to same page
      res.redirect("/");

    } catch (error) {
      console.error("Gemini error:", error);

      result = {
        error: error.message,
      };

      res.redirect("/");
    }
  }
);

// Start server
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});