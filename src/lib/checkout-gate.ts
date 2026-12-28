export type CheckoutGate = "loading" | "sign-in" | "checkout";

export function checkoutGate(ready: boolean, signedIn: boolean): CheckoutGate {
  if (!ready) return "loading";
  return signedIn ? "checkout" : "sign-in";
}
