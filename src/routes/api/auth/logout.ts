import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/auth/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleAuthLogout } = await import("@/lib/auth.server");
        return handleAuthLogout(request);
      },
    },
  },
});
