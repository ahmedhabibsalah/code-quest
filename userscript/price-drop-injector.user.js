// ==UserScript==
// @name         Price Drop Notifier
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Auto-inject price-drop widget on e-commerce sites
// @author       Ahmed
// @match        *://www.amazon.*/dp/*
// @match        *://www.amazon.*/gp/product/*
// @match        *://www.amazon.*/*dp/*
// @match        *://amazon.*/dp/*
// @match        *://amazon.*/*dp/*
// @match        *://*.amazon.com/*/dp/*
// @match        *://*.amazon.com/gp/product/*
// @match        *://www.ebay.*/itm/*
// @match        *://www.ebay.*/*itm/*
// @match        *://*.ebay.com/itm/*
// @match        *://ebay.com/itm/*
// @match        https://www.noon.com/*/p-*
// @match        https://www.aliexpress.com/item/*.html
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const CONFIG = {
    WIDGET_SCRIPT_URL:
      "http://localhost:3000/assets/price-drop-widget.umd.min.js",
    WIDGET_IFRAME_URL: "http://localhost:3000/embed/price-drop.html",
    API_URL: "http://localhost:3000/subscribe-price-drop",
  };

  const EXTRACTORS = {
    amazon: {
      detect: () => window.location.hostname.includes("amazon"),
      selectors: {
        name: ["#productTitle", "#title"],
        price: [
          ".a-price .a-offscreen",
          ".a-price-whole",
          ".priceToPay .a-offscreen",
        ],
        insertAfter: ["#productTitle", "#title"],
      },
    },
    ebay: {
      detect: () => window.location.hostname.includes("ebay"),
      selectors: {
        name: [".x-item-title__mainTitle", ".it-ttl"],
        price: [".x-price-primary .ux-textspans", "#prcIsum"],
        insertAfter: [".x-item-title__mainTitle", ".it-ttl", ".x-buybox"],
      },
    },
    noon: {
      detect: () => window.location.hostname.includes("noon"),
      selectors: {
        name: ['[data-qa="product-name"]'],
        price: [".priceNow"],
        insertAfter: ".productContainer",
      },
    },
    aliexpress: {
      detect: () => window.location.hostname.includes("aliexpress"),
      selectors: {
        name: [".product-title-text"],
        price: [".product-price-value"],
        insertAfter: ".product-price",
      },
    },
  };

  function detectSite() {
    for (const [name, extractor] of Object.entries(EXTRACTORS)) {
      if (extractor.detect()) {
        return { name, extractor };
      }
    }
    return null;
  }

  function extractText(selectors) {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        const text = element.textContent?.trim();
        if (text) return text;
      }
    }
    return null;
  }

  function extractProductData(extractor) {
    const name = extractText(extractor.selectors.name);
    const price = extractText(extractor.selectors.price);

    if (!name || !price) {
      console.log("[PriceDropNotifier] Could not extract product data");
      return null;
    }

    return {
      name,
      price,
      url: window.location.href.split("?")[0],
    };
  }

  function isAlreadySubscribed(productUrl) {
    const key = `pdw-subscribed-${productUrl}`;
    return GM_getValue(key, false);
  }

  function markAsSubscribed(productUrl) {
    const key = `pdw-subscribed-${productUrl}`;
    GM_setValue(key, true);
  }

  function createWidgetContainer() {
    const container = document.createElement("div");
    container.id = "pdw-injected-container";
    container.style.cssText = "margin: 20px 0; min-height: 80px;";
    return container;
  }

  function injectViaScript(container, product) {
    console.log("[PriceDropNotifier] Injecting via script...");

    const script = document.createElement("script");
    script.src = CONFIG.WIDGET_SCRIPT_URL;
    script.async = false;

    script.onload = () => {
      console.log("[PriceDropNotifier] Widget loaded");

      if (typeof PriceDropWidget !== "undefined") {
        const widget = new PriceDropWidget.PriceDropWidget({
          apiUrl: CONFIG.API_URL,
          product: product,
        });
        widget.mount(container);

        setTimeout(() => {
          if (widget.getState() === "success") {
            markAsSubscribed(product.url);
          }
        }, 1000);
      }
    };

    script.onerror = () => {
      console.log("[PriceDropNotifier] Script blocked, using iframe");
      fallbackToIframe(container, product);
    };

    document.head.appendChild(script);
  }

  function fallbackToIframe(container, product) {
    const iframe = document.createElement("iframe");
    iframe.src =
      `${CONFIG.WIDGET_IFRAME_URL}?` +
      `name=${encodeURIComponent(product.name)}&` +
      `price=${encodeURIComponent(product.price)}&` +
      `url=${encodeURIComponent(product.url)}`;

    iframe.style.cssText = "width: 100%; height: 200px; border: none;";
    container.innerHTML = "";
    container.appendChild(iframe);
  }

  function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error("Element not found"));
      }, timeout);
    });
  }

  async function waitForAnyElement(selectors, timeout = 5000) {
    for (const selector of selectors) {
      try {
        const element = await waitForElement(selector, timeout);
        return element;
      } catch (e) {
        // Try next selector
        continue;
      }
    }
    throw new Error("No matching element found");
  }

  async function injectWidget() {
    try {
      const site = detectSite();
      if (!site) {
        console.log("[PriceDropNotifier] Unsupported site");
        return;
      }

      console.log(`[PriceDropNotifier] Detected: ${site.name}`);

      const product = extractProductData(site.extractor);
      if (!product) return;

      console.log("[PriceDropNotifier] Product:", product);

      if (isAlreadySubscribed(product.url)) {
        console.log("[PriceDropNotifier] Already subscribed");
        return;
      }

      const insertionPoint = await waitForAnyElement(
        site.extractor.selectors.insertAfter,
      );
      const container = createWidgetContainer();
      insertionPoint.parentNode.insertBefore(
        container,
        insertionPoint.nextSibling,
      );

      injectViaScript(container, product);

      console.log("[PriceDropNotifier] Widget injected");
    } catch (error) {
      console.error("[PriceDropNotifier] Error:", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectWidget);
  } else {
    injectWidget();
  }

  console.log("[PriceDropNotifier] Userscript loaded");
})();
