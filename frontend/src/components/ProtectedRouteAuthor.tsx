import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

interface Props {
  children: ReactNode;
}

export default function AuthorRoute({ children }: Props) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/dashboard" replace />;
  }

  if (user.role !== "author") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
