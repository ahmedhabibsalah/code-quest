import { ProductData } from "./types";

const extractors = {
  amazon: {
    selectors: {
      name: ["#productTitle", "#title"],
      price: [
        ".a-price .a-offscreen",
        ".a-price-whole",
        "#priceblock_ourprice",
      ],
    },
  },
  ebay: {
    selectors: {
      name: [".x-item-title__mainTitle", ".it-ttl"],
      price: [".x-price-primary .ux-textspans", "#prcIsum"],
    },
  },
  noon: {
    selectors: {
      name: ['[data-qa="product-name"]', ".product-title"],
      price: [".priceNow", '[data-qa="product-price"]'],
    },
  },
  aliexpress: {
    selectors: {
      name: [".product-title-text", 'h1[data-pl="product-title"]'],
      price: [".product-price-value", '[itemprop="price"]'],
    },
  },
};

export function detectSite(): keyof typeof extractors | null {
  const hostname = window.location.hostname.toLowerCase();

  if (hostname.includes("amazon")) return "amazon";
  if (hostname.includes("ebay")) return "ebay";
  if (hostname.includes("noon")) return "noon";
  if (hostname.includes("aliexpress")) return "aliexpress";

  return null;
}

export function extractProductData(): ProductData | null {
  const site = detectSite();
  if (!site) return null;

  const config = extractors[site];
  const name = extractText(config.selectors.name);
  const price = extractText(config.selectors.price);

  if (!name || !price) return null;

  return {
    name,
    price,
    url: window.location.href.split("?")[0],
  };
}

function extractText(selectors: string[]): string | null {
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.textContent?.trim();
      if (text) return text;
    }
  }
  return null;
}
