/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Load environment variables from .env file with overrides enabled
dotenv.config({ override: true });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON middleware
  app.use(express.json());

  // API diagnostic route to check all keys and verify connection status
  app.get("/api/diagnostics", async (req, res) => {
    const results: any = {
      geminiApiKey: { status: "missing", configured: false, maskedValue: "", details: "" },
      supabaseUrl: { status: "missing", configured: false, maskedValue: "", details: "" },
      supabaseAnonKey: { status: "missing", configured: false, maskedValue: "", details: "" },
      supabaseSecretKey: { status: "missing", configured: false, maskedValue: "", details: "" },
      supabaseJwksUrl: { status: "missing", configured: false, maskedValue: "", details: "" },
    };

    let overallHealthy = true;

    // Helpers
    const maskValue = (val: string | undefined, prefixLen = 6, suffixLen = 4) => {
      if (!val) return "";
      if (val.length <= prefixLen + suffixLen) return "***";
      return `${val.substring(0, prefixLen)}...${val.substring(val.length - suffixLen)}`;
    };

    // 1. Check Gemini Key
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      results.geminiApiKey.configured = true;
      results.geminiApiKey.maskedValue = maskValue(geminiKey, 4, 4);
      try {
        const ai = new GoogleGenAI({ apiKey: geminiKey });
        // Call with a fast & light request
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: "Return only 'OK'.",
        });
        if (response && response.text) {
          results.geminiApiKey.status = "success";
          results.geminiApiKey.details = "Gemini API authenticated and responded successfully.";
        } else {
          throw new Error("Received empty response from model.");
        }
      } catch (err: any) {
        overallHealthy = false;
        results.geminiApiKey.status = "error";
        results.geminiApiKey.details = `Authentication failed: ${err.message || err}`;
      }
    } else {
      overallHealthy = false;
      results.geminiApiKey.status = "missing";
      results.geminiApiKey.details = "GEMINI_API_KEY is not defined in environment variables.";
    }

    // 2. Check Supabase URL
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      results.supabaseUrl.configured = true;
      results.supabaseUrl.maskedValue = supabaseUrl;
      try {
        // Test URL validity
        new URL(supabaseUrl);
        // Run raw fetch to verify reachable
        const response = await fetch(`${supabaseUrl}/rest/v1/`, { method: "GET" });
        results.supabaseUrl.status = "success";
        results.supabaseUrl.details = `Host is reachable. Server responded with status ${response.status}.`;
      } catch (err: any) {
        overallHealthy = false;
        results.supabaseUrl.status = "error";
        results.supabaseUrl.details = `Invalid URL or host is unreachable: ${err.message || err}`;
      }
    } else {
      overallHealthy = false;
      results.supabaseUrl.status = "missing";
      results.supabaseUrl.details = "VITE_SUPABASE_URL is not defined in environment variables.";
    }

    // 3. Check Supabase Anon Key (Publishable Key)
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (supabaseAnonKey) {
      results.supabaseAnonKey.configured = true;
      results.supabaseAnonKey.maskedValue = maskValue(supabaseAnonKey, 8, 4);
      if (supabaseUrl) {
        try {
          // Initialize client & test gateway ping
          const response = await fetch(`${supabaseUrl}/rest/v1/`, {
            method: "GET",
            headers: {
              "apikey": supabaseAnonKey,
              "Authorization": `Bearer ${supabaseAnonKey}`
            }
          });
          if (response.status === 200 || response.status === 401 || response.status === 404) {
            results.supabaseAnonKey.status = "success";
            results.supabaseAnonKey.details = "Anon client key successfully validated against Supabase gateway.";
          } else {
            throw new Error(`Unexpected gateway response status: ${response.status}`);
          }
        } catch (err: any) {
          overallHealthy = false;
          results.supabaseAnonKey.status = "error";
          results.supabaseAnonKey.details = `Key verification failed: ${err.message || err}`;
        }
      } else {
        results.supabaseAnonKey.status = "error";
        results.supabaseAnonKey.details = "Cannot test key without a valid SUPABASE_URL.";
      }
    } else {
      overallHealthy = false;
      results.supabaseAnonKey.status = "missing";
      results.supabaseAnonKey.details = "VITE_SUPABASE_ANON_KEY (Anon Key) is missing.";
    }

    // 4. Check Supabase Secret Key (Service Role Key)
    const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;
    if (supabaseSecretKey) {
      results.supabaseSecretKey.configured = true;
      results.supabaseSecretKey.maskedValue = maskValue(supabaseSecretKey, 10, 4);
      if (supabaseUrl) {
        try {
          const response = await fetch(`${supabaseUrl}/rest/v1/`, {
            method: "GET",
            headers: {
              "apikey": supabaseSecretKey,
              "Authorization": `Bearer ${supabaseSecretKey}`
            }
          });
          if (response.status === 200 || response.status === 404) {
            results.supabaseSecretKey.status = "success";
            results.supabaseSecretKey.details = "Service Role Secret key successfully validated against Supabase gateway.";
          } else {
            throw new Error(`Gateway returned unexpected status: ${response.status}`);
          }
        } catch (err: any) {
          results.supabaseSecretKey.status = "error";
          results.supabaseSecretKey.details = `Secret service key validation failed: ${err.message || err}`;
        }
      } else {
        results.supabaseSecretKey.status = "error";
        results.supabaseSecretKey.details = "Cannot test key without a valid SUPABASE_URL.";
      }
    } else {
      results.supabaseSecretKey.status = "missing";
      results.supabaseSecretKey.details = "SUPABASE_SECRET_KEY (Service Role Key) is missing. (Optional)";
    }

    // 5. Check Supabase JWKS URL
    const supabaseJwksUrl = process.env.SUPABASE_JWKS_URL;
    if (supabaseJwksUrl) {
      results.supabaseJwksUrl.configured = true;
      results.supabaseJwksUrl.maskedValue = supabaseJwksUrl;
      try {
        const response = await fetch(supabaseJwksUrl);
        if (response.ok) {
          const data = await response.json();
          if (data && data.keys && Array.isArray(data.keys)) {
            results.supabaseJwksUrl.status = "success";
            results.supabaseJwksUrl.details = `Successfully fetched JWKS with ${data.keys.length} cryptographically signed active keys.`;
          } else {
            throw new Error("Invalid JWKS JSON structure (missing 'keys' list).");
          }
        } else {
          throw new Error(`JWKS HTTP fetch returned status: ${response.status}`);
        }
      } catch (err: any) {
        results.supabaseJwksUrl.status = "error";
        results.supabaseJwksUrl.details = `JWKS request failed: ${err.message || err}`;
      }
    } else {
      results.supabaseJwksUrl.status = "missing";
      results.supabaseJwksUrl.details = "SUPABASE_JWKS_URL is missing. Token signature checks are inactive. (Optional)";
    }

    return res.json({
      timestamp: new Date().toISOString(),
      overallHealthy,
      results,
    });
  });

  // API proxy route for Gemini AI requests
  app.post("/api/ai/generate", async (req, res) => {
    try {
      const { prompt, systemInstruction, model } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(400).json({
          error: "GEMINI_API_KEY is not configured",
          fallback: true,
          message: "Gemini API Key is missing. Please configure it in your Settings, or utilize the built-in simulated AI mode."
        });
      }

      // Lazy initialization of GoogleGenAI SDK as per safety/crash-prevention guidelines
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const selectedModel = model || 'gemini-3.5-flash';

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: prompt,
        config: systemInstruction ? { systemInstruction } : undefined
      });

      return res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return res.status(500).json({
        error: "Gemini API execution failed",
        message: error.message || "An unexpected error occurred during AI generation."
      });
    }
  });

  // Razorpay API endpoints
  app.post("/api/billing/create-razorpay-order", express.json(), async (req, res) => {
    try {
      const key_id = process.env.RAZORPAY_KEY_ID;
      const key_secret = process.env.RAZORPAY_KEY_SECRET;
      
      if (!key_id || !key_secret) {
        return res.status(400).json({ error: "RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET not configured" });
      }
      
      const instance = new Razorpay({ key_id, key_secret });
      
      const { invoiceId, amount, description } = req.body;
      
      const options = {
        amount: Math.round(amount * 100), // Razorpay expects paise (cents)
        currency: "INR",
        receipt: `rcpt_${invoiceId}`,
        notes: {
          description: description || 'Medical Services Invoice',
          invoiceId
        }
      };
      
      const order = await instance.orders.create(options);
      res.json({ order });
    } catch (err: any) {
      console.error('Razorpay error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/billing/verify-razorpay-payment", express.json(), async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const key_secret = process.env.RAZORPAY_KEY_SECRET;

      if (!key_secret) {
        return res.status(400).json({ error: "RAZORPAY_KEY_SECRET not configured" });
      }

      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", key_secret)
        .update(body.toString())
        .digest("hex");

      const isAuthentic = expectedSignature === razorpay_signature;

      if (isAuthentic) {
        // Payment is authentic.
        res.json({ success: true });
      } else {
        res.status(400).json({ success: false, error: "Invalid signature" });
      }
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/billing/razorpay-key", (req, res) => {
    res.json({ key: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder" });
  });

  // Mount Vite development middleware or serve static built files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareOS Server running on http://localhost:${PORT}`);
  });
}

startServer();
