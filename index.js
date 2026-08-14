import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import {
  readFileSync,
  writeFileSync,
} from "fs";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});


// ============================================
// READ data.json
// ============================================

function readData() {
  const data = readFileSync(
    "data.json",
    "utf-8"
  );

  return JSON.parse(data);
}


// ============================================
// CREATE EMBEDDING
// ============================================

async function createEmbedding(text) {

  const response =
    await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
    });

  return response.embeddings[0].values;
}


// ============================================
// GENERATE ALL EMBEDDINGS
// ============================================

async function generateEmbeddings() {

  const data = readData();

  console.log(
    `Found ${data.length} items`
  );


  const embeddedData = [];


  for (
    let i = 0;
    i < data.length;
    i++
  ) {

    const text = data[i];

    console.log(
      `Generating embedding ${i + 1}/${data.length}: ${text}`
    );


    const embedding =
      await createEmbedding(text);


    embeddedData.push({

      text: text,

      embedding: embedding,

    });

  }


  // ============================================
  // CREATE embedding.json
  // ============================================

  writeFileSync(

    "embedding.json",

    JSON.stringify(
      embeddedData,
      null,
      2
    ),

    "utf-8"

  );


  console.log(
    "\n✅ embedding.json created successfully."
  );

  console.log(
    `✅ Total embeddings: ${embeddedData.length}`
  );

  console.log(
    `✅ Vector dimensions: ${embeddedData[0]?.embedding.length}`
  );
}


// ============================================
// RUN ONCE
// ============================================

generateEmbeddings()

  .then(() => {

    console.log(
      "\nEmbedding process completed."
    );

    process.exit(0);

  })

  .catch((error) => {

    console.error(
      "\n❌ Error generating embeddings:",
      error
    );

    process.exit(1);

  });