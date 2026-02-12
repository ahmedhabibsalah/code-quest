(function () {
  "use strict";

  const script = document.createElement("script");
  script.src = "/assets/price-drop-widget.umd.min.js";
  script.async = false;

  script.onload = function () {
    console.log("✅ Widget loaded");

    const widget = new PriceDropWidget.PriceDropWidget({
      apiUrl: "/subscribe-price-drop",
      product: {
        name: "Premium Wireless Headphones",
        price: "$129.99",
        url: "https://example.com/products/headphones",
      },
      theme: {
        accent: "#667eea",
        background: "#ffffff",
        text: "#333333",
        errorColor: "#dc3545",
        successColor: "#28a745",
      },
    });

    widget.mount("#widget-container");
    console.log("✅ Widget mounted");
  };

  script.onerror = function () {
    console.error("❌ Failed to load widget");
    document.getElementById("widget-container").innerHTML =
      '<p style="color: red;">Failed to load widget</p>';
  };

  document.head.appendChild(script);
})();
