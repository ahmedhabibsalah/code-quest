import { Request, Response, NextFunction } from "express";

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const startTime = Date.now();

  res.on("finish", () => {
    const latency = Date.now() - startTime;
    const statusColor =
      res.statusCode >= 500
        ? "\x1b[31m"
        : res.statusCode >= 400
          ? "\x1b[33m"
          : res.statusCode >= 300
            ? "\x1b[36m"
            : "\x1b[32m";

    console.log(
      `${statusColor}${req.method}\x1b[0m ${req.path} - ` +
        `${statusColor}${res.statusCode}\x1b[0m - ${latency}ms`,
    );
  });

  next();
}

export function randomDelaySimulator(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.path.startsWith("/subscribe-price-drop")) {
    const delay = Math.random() * 2000 + 800; // 800-2800ms
    setTimeout(() => next(), delay);
  } else {
    next();
  }
}

export function getCorsOptions() {
  return {
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      /^https?:\/\/.*\.amazon\..*/,
      /^https?:\/\/.*\.ebay\..*/,
      /^https?:\/\/.*\.noon\..*/,
      /^https?:\/\/.*\.aliexpress\..*/,
    ],
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
  };
}
