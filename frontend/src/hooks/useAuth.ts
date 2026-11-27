import { useState, useEffect, useCallback } from "react"
import { authClient } from "../lib/auth-client"

/* ------------------------ User Type ------------------------ */

export type AuthUser = {
  id: string
  email: string
  name: string
  role: string
  createdAt: string
  updatedAt: string
}

/* ------------------------ Helpers ------------------------ */

function toISO(value: unknown): string {
  if (value instanceof Date) return value.toISOString()
  const parsed = new Date(String(value ?? ""))
  if (isNaN(parsed.getTime())) return new Date().toISOString()
  return parsed.toISOString()
}

function normalizeUser(raw: any): AuthUser {
  return {
    id: String(raw.id),
    email: String(raw.email ?? ""),
    name: String(raw.name ?? ""),
    role: String(raw.role ?? "user"),
    createdAt: toISO(raw.createdAt),
    updatedAt: toISO(raw.updatedAt),
  }
}

/* ------------------------ Hook ------------------------ */

export const useAuth = () => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const session = await authClient.getSession()

      if (session?.data?.user) {
        setUser(normalizeUser(session.data.user))
      } else {
        setUser(null)
      }
    } catch (err) {
      console.error("[auth] session refresh error:", err)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        refresh()
      }
    }

    document.addEventListener("visibilitychange", onVisible)

    return () => {
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [refresh])

  return { user, loading, refresh }
}
