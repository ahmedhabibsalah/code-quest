import express, { Request, Response } from "express";
import cors from "cors";
import path from "path";
import routes from "./routes";
import {
  requestLogger,
  randomDelaySimulator,
  getCorsOptions,
} from "./middleware";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors(getCorsOptions()));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);
app.use(randomDelaySimulator);

// Static assets - serve widget bundles
const publicPath = path.join(__dirname, "..", "public", "assets");
console.log("Serving static files from:", publicPath);
app.use(
  "/assets",
  express.static(publicPath, {
    maxAge: "7d",
    etag: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".js")) {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=604800");
      }
    },
  }),
);

// Demo page with CSP
const demoPath = path.join(__dirname, "..", "..", "demo");
console.log("Serving demo from:", demoPath);
app.use(
  "/demo",
  (req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self';",
    );
    next();
  },
  express.static(demoPath),
);

// API routes
app.use("/", routes);

// Iframe embed page
app.get("/embed/price-drop.html", (req: Request, res: Response) => {
  const { name, price, url } = req.query;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Price Drop Widget</title>
  <style>body { margin: 0; padding: 0; }</style>
</head>
<body>
  <div id="widget-container"></div>
  <script src="/assets/price-drop-widget.umd.min.js"></script>
  <script>
    (function() {
      const params = new URLSearchParams(window.location.search);
      const widget = new PriceDropWidget.PriceDropWidget({
        apiUrl: '/subscribe-price-drop',
        product: {
          name: params.get('name') || 'Unknown Product',
          price: params.get('price') || '$0.00',
          url: params.get('url') || window.location.href
        }
      });
      widget.mount('#widget-container');
    })();
  </script>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not found", path: req.path });
});

// Start server
app.listen(PORT, () => {
  console.log("\n Price Drop Notifier Server");
  console.log("================================");
  console.log(` Server: http://localhost:${PORT}`);
  console.log(` Assets: http://localhost:${PORT}/assets/`);
  console.log(` Demo: http://localhost:${PORT}/demo/`);
  console.log(` API: POST http://localhost:${PORT}/subscribe-price-drop`);
  console.log("================================\n");
});

export default app;
