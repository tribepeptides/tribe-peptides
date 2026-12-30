export function PaymentNote({ totalCents }: { totalCents?: number | undefined }) {
  const underCardMinimum = typeof totalCents === "number" && totalCents < 4500;
  return (
    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
      {underCardMinimum
        ? "This order total is under $45, so card, Apple Pay, and Google Pay will not be available. Crypto works from $1+."
        : "Card, Apple Pay, and Google Pay options require orders of $45+. Crypto works from $1+."}
    </p>
  );
}
