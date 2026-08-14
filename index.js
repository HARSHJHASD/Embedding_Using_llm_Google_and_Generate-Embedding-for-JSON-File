import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());


// =====================================================
// GEMINI EMBEDDING
// =====================================================

async function getEmbedding(text) {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
  });

  return response.embeddings[0].values;
}


// =====================================================
// COSINE SIMILARITY
// =====================================================

function cosineSimilarity(vectorA, vectorB) {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];

    magnitudeA += vectorA[i] ** 2;
    magnitudeB += vectorB[i] ** 2;
  }

  const denominator =
    Math.sqrt(magnitudeA) *
    Math.sqrt(magnitudeB);

  if (denominator === 0) {
    return 0;
  }

  return dotProduct / denominator;
}


// =====================================================
// RELATIONSHIP
// =====================================================

function getRelationship(score) {
  if (score >= 0.85) {
    return "Very Highly Related";
  }

  if (score >= 0.70) {
    return "Highly Related";
  }

  if (score >= 0.50) {
    return "Moderately Related";
  }

  if (score >= 0.30) {
    return "Slightly Related";
  }

  return "Not Strongly Related";
}


// =====================================================
// COMPARE API
// =====================================================

app.post("/api/compare", async (req, res) => {
  try {
    const { text1, text2 } = req.body;

    if (!text1 || !text2) {
      return res.status(400).json({
        message: "Both values are required",
      });
    }

    console.log("\n==============================");
    console.log("TEXT 1:", text1);
    console.log("TEXT 2:", text2);

    // -----------------------------------------------
    // Generate embedding for TEXT 1
    // -----------------------------------------------

    console.log(
      "Generating embedding for:",
      text1
    );

    const embedding1 = await getEmbedding(text1);

    console.log(
      "Embedding 1 generated:",
      embedding1.length,
      "dimensions"
    );


    // -----------------------------------------------
    // Generate embedding for TEXT 2
    // -----------------------------------------------

    console.log(
      "Generating embedding for:",
      text2
    );

    const embedding2 = await getEmbedding(text2);

    console.log(
      "Embedding 2 generated:",
      embedding2.length,
      "dimensions"
    );


    // -----------------------------------------------
    // Calculate similarity
    // -----------------------------------------------

    const similarity = cosineSimilarity(
      embedding1,
      embedding2
    );

    const percentage = similarity * 100;

    const relationship =
      getRelationship(similarity);


    console.log(
      "Similarity:",
      similarity
    );

    console.log(
      "Percentage:",
      percentage
    );

    console.log(
      "Relationship:",
      relationship
    );


    // -----------------------------------------------
    // Send response
    // -----------------------------------------------

    return res.json({
      text1,
      text2,

      similarity:
        Number(similarity.toFixed(4)),

      percentage:
        Number(percentage.toFixed(2)),

      relationship,

      vectorSize:
        embedding1.length,
    });

  } catch (error) {

    console.error(
      "Embedding error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to generate embeddings",

      error:
        error.message,
    });
  }
});


// =====================================================
// UI
// =====================================================

app.get("/", (req, res) => {

  res.send(`

<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<meta
  name="viewport"
  content="width=device-width, initial-scale=1.0"
/>

<title>
  Gemini Semantic Similarity
</title>

<style>

* {
  box-sizing: border-box;
}

body {
  margin: 0;

  font-family:
    Inter,
    Arial,
    Helvetica,
    sans-serif;

  background:
    #0f172a;

  color:
    #f8fafc;

  min-height:
    100vh;

  padding:
    50px 20px;
}

.container {
  width:
    100%;

  max-width:
    900px;

  margin:
    0 auto;
}

.header {
  text-align:
    center;

  margin-bottom:
    35px;
}

.header h1 {
  margin:
    0 0 10px;

  font-size:
    40px;

  font-weight:
    700;
}

.header p {
  margin:
    0;

  color:
    #94a3b8;

  font-size:
    16px;
}

.card {
  background:
    #1e293b;

  border:
    1px solid #334155;

  border-radius:
    18px;

  padding:
    30px;

  margin-bottom:
    25px;
}

.inputs {
  display:
    grid;

  grid-template-columns:
    1fr 1fr;

  gap:
    20px;
}

.field label {
  display:
    block;

  margin-bottom:
    8px;

  color:
    #cbd5e1;

  font-size:
    14px;

  font-weight:
    600;
}

.field input {
  width:
    100%;

  padding:
    15px;

  border:
    1px solid #475569;

  border-radius:
    10px;

  background:
    #0f172a;

  color:
    white;

  font-size:
    17px;

  outline:
    none;
}

.field input:focus {
  border-color:
    #818cf8;
}

.compare-button {
  width:
    100%;

  margin-top:
    25px;

  padding:
    15px;

  border:
    none;

  border-radius:
    10px;

  background:
    #6366f1;

  color:
    white;

  font-size:
    16px;

  font-weight:
    600;

  cursor:
    pointer;
}

.compare-button:hover {
  background:
    #4f46e5;
}

.compare-button:disabled {
  opacity:
    0.6;

  cursor:
    not-allowed;
}

.examples {
  display:
    flex;

  gap:
    10px;

  flex-wrap:
    wrap;

  margin-top:
    20px;
}

.example {
  padding:
    8px 14px;

  border:
    1px solid #475569;

  border-radius:
    20px;

  background:
    #0f172a;

  color:
    #cbd5e1;

  cursor:
    pointer;
}

.example:hover {
  background:
    #334155;
}

.result {
  display:
    none;
}

.words {
  display:
    grid;

  grid-template-columns:
    1fr 80px 1fr;

  align-items:
    center;

  gap:
    20px;
}

.word {
  padding:
    25px;

  background:
    #0f172a;

  border:
    1px solid #334155;

  border-radius:
    14px;

  text-align:
    center;
}

.word-label {
  color:
    #64748b;

  font-size:
    12px;

  margin-bottom:
    8px;
}

.word-value {
  font-size:
    24px;

  font-weight:
    700;

  word-break:
    break-word;
}

.arrow {
  text-align:
    center;

  font-size:
    30px;

  color:
    #818cf8;
}

.score {
  text-align:
    center;

  margin-top:
    35px;
}

.percentage {
  font-size:
    64px;

  font-weight:
    800;
}

.score-label {
  color:
    #94a3b8;

  font-size:
    14px;
}

.progress-container {
  height:
    15px;

  background:
    #0f172a;

  border-radius:
    20px;

  overflow:
    hidden;

  margin-top:
    25px;
}

.progress {
  height:
    100%;

  width:
    0%;

  background:
    linear-gradient(
      90deg,
      #6366f1,
      #8b5cf6
    );

  transition:
    width 0.8s ease;
}

.relationship {
  text-align:
    center;

  margin-top:
    25px;

  font-size:
    22px;

  font-weight:
    700;
}

.details {
  display:
    grid;

  grid-template-columns:
    1fr 1fr;

  gap:
    15px;

  margin-top:
    30px;
}

.detail {
  padding:
    18px;

  background:
    #0f172a;

  border-radius:
    10px;

  text-align:
    center;
}

.detail-label {
  color:
    #64748b;

  font-size:
    12px;

  margin-bottom:
    6px;
}

.detail-value {
  font-size:
    18px;

  font-weight:
    600;
}

.loading {
  text-align:
    center;

  padding:
    40px;

  color:
    #94a3b8;
}

.error {
  padding:
    18px;

  border:
    1px solid #7f1d1d;

  border-radius:
    10px;

  background:
    #450a0a;

  color:
    #fecaca;
}

@media (max-width: 650px) {

  .inputs {
    grid-template-columns:
      1fr;
  }

  .words {
    grid-template-columns:
      1fr;
  }

  .arrow {
    transform:
      rotate(90deg);
  }

  .percentage {
    font-size:
      48px;
  }

}

</style>

</head>


<body>

<div class="container">


  <div class="header">

    <h1>
      Gemini Semantic Similarity
    </h1>

    <p>
      Compare the semantic meaning of two words or sentences
    </p>

  </div>


  <!-- INPUT CARD -->

  <div class="card">

    <div class="inputs">


      <div class="field">

        <label>
          Word / Sentence 1
        </label>

        <input
          id="text1"
          type="text"
          placeholder="dog"
        >

      </div>


      <div class="field">

        <label>
          Word / Sentence 2
        </label>

        <input
          id="text2"
          type="text"
          placeholder="puppy"
        >

      </div>


    </div>


    <button
      id="compareButton"
      class="compare-button"
      onclick="compare()"
    >
      Compare Semantic Meaning
    </button>


    <div class="examples">

      <button
        class="example"
        onclick="setExample('dog', 'puppy')"
      >
        dog ↔ puppy
      </button>


      <button
        class="example"
        onclick="setExample('dog', 'car')"
      >
        dog ↔ car
      </button>


      <button
        class="example"
        onclick="setExample('pizza', 'food')"
      >
        pizza ↔ food
      </button>


      <button
        class="example"
        onclick="setExample('car', 'vehicle')"
      >
        car ↔ vehicle
      </button>

    </div>

  </div>


  <!-- RESULT CARD -->

  <div
    id="result"
    class="card result"
  >

    <div class="words">


      <div class="word">

        <div class="word-label">
          TEXT 1
        </div>

        <div
          id="resultText1"
          class="word-value"
        ></div>

      </div>


      <div class="arrow">
        ↔
      </div>


      <div class="word">

        <div class="word-label">
          TEXT 2
        </div>

        <div
          id="resultText2"
          class="word-value"
        ></div>

      </div>


    </div>


    <div class="score">

      <div
        id="percentage"
        class="percentage"
      >
        0%
      </div>

      <div class="score-label">
        Cosine Similarity
      </div>

    </div>


    <div class="progress-container">

      <div
        id="progress"
        class="progress"
      ></div>

    </div>


    <div
      id="relationship"
      class="relationship"
    ></div>


    <div class="details">


      <div class="detail">

        <div class="detail-label">
          EMBEDDING VECTOR
        </div>

        <div
          id="vectorSize"
          class="detail-value"
        ></div>

      </div>


      <div class="detail">

        <div class="detail-label">
          CALCULATION
        </div>

        <div class="detail-value">
          Cosine Similarity
        </div>

      </div>


    </div>

  </div>


</div>


<script>


// =====================================================
// SET EXAMPLE
// =====================================================

function setExample(text1, text2) {

  document.getElementById("text1").value =
    text1;

  document.getElementById("text2").value =
    text2;
}


// =====================================================
// COMPARE
// =====================================================

async function compare() {

  const text1 =
    document.getElementById(
      "text1"
    ).value.trim();

  const text2 =
    document.getElementById(
      "text2"
    ).value.trim();


  if (!text1 || !text2) {

    alert(
      "Please enter both words or sentences."
    );

    return;
  }


  const button =
    document.getElementById(
      "compareButton"
    );

  const result =
    document.getElementById(
      "result"
    );


  button.disabled = true;

  button.innerText =
    "Generating Embeddings...";


  result.style.display =
    "block";


  result.innerHTML =
    '<div class="loading">' +
    'Generating embeddings and calculating similarity...' +
    '</div>';


  try {

    const response =
      await fetch(
        "/api/compare",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            text1: text1,
            text2: text2,
          }),
        }
      );


    const data =
      await response.json();


    if (!response.ok) {

      throw new Error(
        data.message ||
        "Comparison failed"
      );
    }


    // ---------------------------------------------
    // Restore result HTML
    // ---------------------------------------------

    result.innerHTML =
      '<div class="words">' +

        '<div class="word">' +

          '<div class="word-label">' +
            'TEXT 1' +
          '</div>' +

          '<div ' +
            'id="resultText1" ' +
            'class="word-value">' +
          '</div>' +

        '</div>' +


        '<div class="arrow">' +
          '↔' +
        '</div>' +


        '<div class="word">' +

          '<div class="word-label">' +
            'TEXT 2' +
          '</div>' +

          '<div ' +
            'id="resultText2" ' +
            'class="word-value">' +
          '</div>' +

        '</div>' +

      '</div>' +


      '<div class="score">' +

        '<div ' +
          'id="percentage" ' +
          'class="percentage">' +
          '0%' +
        '</div>' +

        '<div class="score-label">' +
          'Cosine Similarity' +
        '</div>' +

      '</div>' +


      '<div class="progress-container">' +

        '<div ' +
          'id="progress" ' +
          'class="progress">' +
        '</div>' +

      '</div>' +


      '<div ' +
        'id="relationship" ' +
        'class="relationship">' +
      '</div>' +


      '<div class="details">' +

        '<div class="detail">' +

          '<div class="detail-label">' +
            'EMBEDDING VECTOR' +
          '</div>' +

          '<div ' +
            'id="vectorSize" ' +
            'class="detail-value">' +
          '</div>' +

        '</div>' +


        '<div class="detail">' +

          '<div class="detail-label">' +
            'CALCULATION' +
          '</div>' +

          '<div class="detail-value">' +
            'Cosine Similarity' +
          '</div>' +

        '</div>' +

      '</div>';


    // ---------------------------------------------
    // Update result
    // ---------------------------------------------

    document.getElementById(
      "resultText1"
    ).innerText =
      data.text1;


    document.getElementById(
      "resultText2"
    ).innerText =
      data.text2;


    document.getElementById(
      "percentage"
    ).innerText =
      data.percentage + "%";


    document.getElementById(
      "relationship"
    ).innerText =
      data.relationship;


    document.getElementById(
      "vectorSize"
    ).innerText =
      data.vectorSize +
      " dimensions";


    setTimeout(function () {

      document.getElementById(
        "progress"
      ).style.width =
        Math.max(
          0,
          Math.min(
            100,
            data.percentage
          )
        ) + "%";

    }, 50);


  } catch (error) {

    result.innerHTML =
      '<div class="error">' +
        'Error: ' +
        error.message +
      '</div>';

  } finally {

    button.disabled = false;

    button.innerText =
      "Compare Semantic Meaning";
  }
}


</script>

</body>

</html>

  `);

});


// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {

  console.log(
    "Server running at http://localhost:" +
    PORT
  );

});