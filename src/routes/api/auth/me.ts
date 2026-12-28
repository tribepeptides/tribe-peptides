import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleAuthMe } = await import("@/lib/auth.server");
        return handleAuthMe(request);
      },
    },
  },
});
