import { createAuthClient } from "better-auth/react"
import { API_HOSTNAME } from "./apiConfig"

export const authClient = createAuthClient({
    baseURL: API_HOSTNAME
})