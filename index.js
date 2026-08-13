import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import path from "path";

dotenv.config();

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

let videoReady = false;
let promptText = "";

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Gemini Text to Video</title>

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

        video {
          width: 100%;
          margin-top: 20px;
          border-radius: 8px;
        }
      </style>
    </head>

    <body>

      <h1>Generate Video with Gemini</h1>

      <form action="/generate-video" method="POST">

        <textarea
          name="prompt"
          rows="5"
          placeholder="A cinematic sunset over the mountains..."
          required
        ></textarea>

        <br>

        <button type="submit">
          Generate Video
        </button>

      </form>

      ${
        videoReady
          ? `
            <hr>

            <h2>Generated Video</h2>

            <p>
              <strong>Prompt:</strong>
              ${promptText}
            </p>

            <video controls>
              <source
                src="/generated-video.mp4?v=${Date.now()}"
                type="video/mp4"
              />
            </video>
          `
          : ""
      }

    </body>
    </html>
  `);
});

app.post("/generate-video", async (req, res) => {
  try {
    promptText = req.body.prompt;

    console.log("Generating video...");
    console.log("Prompt:", promptText);

    // Start video generation
    let operation = await ai.models.generateVideos({
      model: "veo-3.1-generate-preview",
      prompt: promptText,
    });

    // Video generation is asynchronous
    while (!operation.done) {
      console.log("Video is still generating...");

      await new Promise((resolve) =>
        setTimeout(resolve, 10000)
      );

      operation = await ai.operations.getVideosOperation({
        operation,
      });
    }

    console.log("Video generated!");

    // Download generated video
    await ai.files.download({
      file: operation.response.generatedVideos[0].video,
      downloadPath: path.join(
        process.cwd(),
        "public",
        "generated-video.mp4"
      ),
    });

    videoReady = true;

    res.redirect("/");

  } catch (error) {
    console.error("Video generation error:", error);

    res.status(500).send(`
      <h2>Video generation failed</h2>
      <pre>${error.message}</pre>
      <a href="/">Go Back</a>
    `);
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});