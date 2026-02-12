export interface SubscriptionRequest {
  email: string;
  product: {
    name: string;
    price: string;
    url: string;
  };
}

export interface SubscriptionResponse {
  ok: boolean;
  error?: "invalid_email" | "already_subscribed" | "server_error";
}
