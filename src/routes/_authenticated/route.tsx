import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { fetchCurrentUser } from "@/lib/auth-client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    try {
      const user = await fetchCurrentUser();
      if (!user) {
        throw redirect({ to: "/researcher-login" });
      }
    } catch (error) {
      if (error && typeof error === "object" && "to" in error) throw error;
      throw redirect({ to: "/researcher-login" });
    }
  },
  component: () => <Outlet />,
});
