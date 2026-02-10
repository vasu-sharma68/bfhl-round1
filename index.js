import express from "express";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const EMAIL = process.env.EMAIL;

app.get("/", (req, res) => {
  res.send("API is running");
});

// Fibonacci
function fibonacci(n) {
  const res = [];
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    res.push(a);
    [a, b] = [b, a + b];
  }
  return res;
}

// Prime check
function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

// GCD (safe)
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  return b === 0 ? a : gcd(b, a % b);
}

// LCM
function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}


// HEALTH CHECK
app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

// MAIN API
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Exactly one key is required"
      });
    }

    const key = keys[0];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(body.fibonacci) || body.fibonacci < 0) {
          throw new Error("Invalid fibonacci input");
        }
        data = fibonacci(body.fibonacci);
        break;

      case "prime":
        if (!Array.isArray(body.prime)) {
          throw new Error("Invalid prime input");
        }
        data = body.prime.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(body.lcm) || body.lcm.length === 0) {
          throw new Error("Invalid lcm input");
        }
        data = body.lcm.reduce((acc, val) => lcm(acc, val));
        break;

      case "hcf":
        if (!Array.isArray(body.hcf) || body.hcf.length === 0) {
          throw new Error("Invalid hcf input");
        }
        data = body.hcf.reduce((acc, val) => gcd(acc, val));
        break;

      case "AI":
        if (typeof body.AI !== "string") {
          throw new Error("Invalid AI input");
        }

        const aiResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [
              {
                parts: [
                  {
                    text: `Answer in ONE WORD only:\n${body.AI}`
                  }
                ]
              }
            ]
          }
        );

        data =
          aiResponse.data.candidates?.[0]?.content?.parts?.[0]?.text
            ?.replace(/[^a-zA-Z]/g, "") || "Unknown";
        break;

      default:
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
          error: "Unsupported key"
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      official_email: EMAIL,
      error: err.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
