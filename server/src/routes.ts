import { Router, Request, Response } from "express";
import { SubscriptionRequest, SubscriptionResponse } from "./types";

const router = Router();

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

router.post("/subscribe-price-drop", async (req: Request, res: Response) => {
  console.log("POST /subscribe-price-drop received");
  console.log("Body:", req.body);
  try {
    const data: SubscriptionRequest = req.body;

    if (!data.email || !data.product) {
      return res.status(400).json({
        ok: false,
        error: "invalid_email",
      } as SubscriptionResponse);
    }

    const { email, product } = data;

    if (!isValidEmail(email)) {
      return res.status(400).json({
        ok: false,
        error: "invalid_email",
      } as SubscriptionResponse);
    }

    // 10% chance of server error
    if (Math.random() < 0.1) {
      return res.status(500).json({
        ok: false,
        error: "server_error",
      } as SubscriptionResponse);
    }

    // Already subscribed if email starts with 'test'
    if (email.toLowerCase().startsWith("test") || Math.random() < 0.1) {
      return res.status(409).json({
        ok: false,
        error: "already_subscribed",
      } as SubscriptionResponse);
    }

    console.log("✅ Subscription:", {
      email,
      product: product.name,
      price: product.price,
    });

    return res.status(200).json({
      ok: true,
    } as SubscriptionResponse);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      ok: false,
      error: "server_error",
    } as SubscriptionResponse);
  }
});

router.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

export default router;
