import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: () => {
    const isDemoAuth = localStorage.getItem("demo_auth") === "true";
    const userEmail = localStorage.getItem("user_email") || "admin@empresa.com";
    const userRole = localStorage.getItem("user_role") || "admin";

    // Si no hay sesión, se redirige al login
    if (!isDemoAuth) {
      throw redirect({ to: "/auth" });
    }

    return {
      user: {
        id: "demo-user-123",
        email: userEmail,
        role: userRole,
      },
    };
  },
  component: () => <Outlet />,
});