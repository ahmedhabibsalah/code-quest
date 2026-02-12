export interface ProductData {
  name: string;
  price: string;
  url: string;
}

export interface WidgetConfig {
  apiUrl: string;
  product?: ProductData;
  theme?: WidgetTheme;
  timeout?: number;
}

export interface WidgetTheme {
  accent: string;
  background: string;
  text: string;
  errorColor: string;
  successColor: string;
}

export type WidgetState = "idle" | "submitting" | "success" | "error";

export interface ApiResponse {
  ok: boolean;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}
