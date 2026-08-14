import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ------------------------------------
// 1. Generate embedding
// ------------------------------------
async function getEmbedding(text) {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
  });

  return response.embeddings[0].values;
}

// ------------------------------------
// 2. Calculate Cosine Similarity
// ------------------------------------
function cosineSimilarity(vectorA, vectorB) {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] * vectorA[i];
    magnitudeB += vectorB[i] * vectorB[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  return dotProduct / (magnitudeA * magnitudeB);
}

// ------------------------------------
// 3. Compare two texts
// ------------------------------------
async function compareTexts(textA, textB) {
  console.log("\n--------------------------------");
  console.log(`Text A: ${textA}`);
  console.log(`Text B: ${textB}`);
  console.log("--------------------------------");

  const embeddingA = await getEmbedding(textA);
  const embeddingB = await getEmbedding(textB);

  console.log("Embedding A length:", embeddingA.length);
  console.log("Embedding B length:", embeddingB.length);

  const similarity = cosineSimilarity(
    embeddingA,
    embeddingB
  );

  console.log("Cosine Similarity:", similarity);
}

// ------------------------------------
// 4. Run examples
// ------------------------------------
async function main() {

  await compareTexts(
    "dog",
    "puppy"
  );

  await compareTexts(
    "dog",
    "cat"
  );

  await compareTexts(
    "dog",
    "car"
  );

  await compareTexts(
    "The food was delicious",
    "The meal was amazing"
  );

  await compareTexts(
    "The food was delicious",
    "I bought a new laptop"
  );
}

main();