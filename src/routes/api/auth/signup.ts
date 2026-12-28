import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/auth/signup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleAuthSignup } = await import("@/lib/auth.server");
        return handleAuthSignup(request);
      },
    },
  },
});
