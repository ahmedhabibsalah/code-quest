import "./styles.css";
import { WidgetConfig, WidgetState, ProductData } from "./types";
import { validateEmail } from "./validator";
import { submitPriceDrop } from "./api";
import { extractProductData } from "./extractor";

export class PriceDropWidget {
  private container: HTMLElement | null = null;
  private config: Required<WidgetConfig>;
  private state: WidgetState = "idle";
  private errorMessage: string = "";
  private emailInput: HTMLInputElement | null = null;
  private submitButton: HTMLButtonElement | null = null;

  constructor(config: WidgetConfig) {
    this.config = {
      apiUrl: config.apiUrl,
      product: config.product ||
        extractProductData() || { name: "", price: "", url: "" },
      theme: config.theme || {
        accent: "#ff6b35",
        background: "#ffffff",
        text: "#333333",
        errorColor: "#dc3545",
        successColor: "#28a745",
      },
      timeout: config.timeout || 10000,
    };
  }

  public mount(selector: string | HTMLElement): void {
    if (typeof selector === "string") {
      this.container = document.querySelector(selector);
    } else {
      this.container = selector;
    }

    if (!this.container) {
      console.error("[PriceDropWidget] Container not found");
      return;
    }

    this.render();
    this.applyTheme();
  }

  private render(): void {
    if (!this.container) return;

    const html = `
      <div class="pdw-widget">
        <h3 class="pdw-title">$ Price Drop Alert</h3>
        <form class="pdw-form" id="pdw-form">
          <div class="pdw-form-row">
            <input 
              type="email" 
              class="pdw-input" 
              id="pdw-email"
              placeholder="your@email.com"
              aria-label="Email address"
              required
            />
            <button type="submit" class="pdw-submit" id="pdw-submit">
              Notify Me
            </button>
          </div>
          <div class="pdw-status" id="pdw-status" role="status"></div>
        </form>
      </div>
    `;

    this.container.innerHTML = html;

    this.emailInput = this.container.querySelector("#pdw-email");
    this.submitButton = this.container.querySelector("#pdw-submit");

    const form = this.container.querySelector("#pdw-form");
    if (form) {
      form.addEventListener("submit", (e) => this.handleSubmit(e));
    }
  }

  private updateUI(): void {
    if (!this.container) return;

    const statusEl = this.container.querySelector("#pdw-status") as HTMLElement;
    const widgetEl = this.container.querySelector(".pdw-widget");

    if (!statusEl || !widgetEl) return;

    const isSubmitting = this.state === "submitting";

    if (this.submitButton) {
      this.submitButton.disabled = isSubmitting;
      this.submitButton.innerHTML = isSubmitting
        ? '<span class="pdw-spinner"></span>Submitting...'
        : "Notify Me";
    }

    if (this.emailInput) {
      this.emailInput.disabled = isSubmitting;
    }

    statusEl.className = "pdw-status";
    statusEl.textContent = "";

    switch (this.state) {
      case "idle":
        statusEl.style.display = "none";
        widgetEl.classList.remove("pdw-has-error");
        break;

      case "submitting":
        statusEl.style.display = "block";
        statusEl.textContent = "Subscribing...";
        break;

      case "success":
        statusEl.style.display = "block";
        statusEl.classList.add("pdw-success");
        statusEl.textContent = "✓ Success! We'll email you if the price drops.";
        if (this.emailInput) this.emailInput.disabled = true;
        if (this.submitButton) this.submitButton.disabled = true;
        break;

      case "error":
        statusEl.style.display = "block";
        statusEl.classList.add("pdw-error");
        statusEl.textContent = this.getErrorMessage(this.errorMessage);
        widgetEl.classList.add("pdw-has-error");
        setTimeout(() => widgetEl.classList.remove("pdw-has-error"), 400);
        break;
    }
  }

  private async handleSubmit(event: Event): Promise<void> {
    event.preventDefault();

    if (this.state === "submitting" || this.state === "success") return;

    const email = this.emailInput?.value.trim() || "";

    const validation = validateEmail(email);
    if (!validation.valid) {
      this.setState("error", validation.error);
      return;
    }

    this.setState("submitting");

    try {
      const response = await submitPriceDrop(
        email,
        this.config.product!,
        this.config.apiUrl,
        this.config.timeout,
      );

      if (response.ok) {
        this.setState("success");
      } else {
        this.setState("error", response.error);
      }
    } catch (error) {
      this.setState("error", "unknown_error");
    }
  }

  private setState(newState: WidgetState, error?: string): void {
    this.state = newState;
    this.errorMessage = error || "";
    this.updateUI();
  }

  private getErrorMessage(errorCode: string): string {
    const messages: Record<string, string> = {
      "Email is required": "✗ Please enter your email",
      "Please enter a valid email address": "✗ Please enter a valid email",
      invalid_email: "✗ Please enter a valid email address",
      already_subscribed: "✗ You're already subscribed for this product",
      server_error: "✗ Server error. Please try again later",
      network_error: "✗ Network error. Check your connection",
      request_timeout: "✗ Request timed out. Please try again",
      unknown_error: "✗ Something went wrong. Please try again",
    };
    return messages[errorCode] || messages["unknown_error"];
  }

  private applyTheme(): void {
    if (!this.container) return;
    const widgetEl = this.container.querySelector(".pdw-widget") as HTMLElement;
    if (!widgetEl) return;

    const { accent, background, text, errorColor, successColor } =
      this.config.theme;
    widgetEl.style.setProperty("--pdw-accent", accent);
    widgetEl.style.setProperty("--pdw-bg", background);
    widgetEl.style.setProperty("--pdw-text", text);
    widgetEl.style.setProperty("--pdw-error", errorColor);
    widgetEl.style.setProperty("--pdw-success", successColor);
  }

  public getState(): WidgetState {
    return this.state;
  }
}
