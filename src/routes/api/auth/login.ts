import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleAuthLogin } = await import("@/lib/auth.server");
        return handleAuthLogin(request);
      },
    },
  },
});
