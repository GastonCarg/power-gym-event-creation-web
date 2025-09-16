interface MockUser {
  id: string
  email: string
  user_metadata: {
    full_name?: string
    role?: string
  }
}

interface MockAuthResponse {
  data: {
    user: MockUser | null
    session: any
  }
  error: any
}

class MockSupabaseClient {
  auth = {
    signInWithPassword: async ({ email, password }: { email: string; password: string }): Promise<MockAuthResponse> => {
      // Mock authentication - in real app this would connect to Supabase
      if (email && password) {
        const mockUser: MockUser = {
          id: "1",
          email,
          user_metadata: {
            full_name: email.split("@")[0],
            role: email.includes("admin") ? "admin" : "user",
          },
        }

        if (typeof window !== "undefined") {
          localStorage.setItem(
            "mock-session",
            JSON.stringify({
              user: mockUser,
              access_token: "mock-token",
              expires_at: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
            }),
          )
          // Also set a cookie for middleware
          document.cookie = `sb-access-token=mock-token; path=/; max-age=${24 * 60 * 60}`
        }

        return {
          data: { user: mockUser, session: { access_token: "mock-token" } },
          error: null,
        }
      }
      return {
        data: { user: null, session: null },
        error: { message: "Invalid credentials" },
      }
    },

    signUp: async ({
      email,
      password,
      options,
    }: { email: string; password: string; options?: any }): Promise<MockAuthResponse> => {
      const mockUser: MockUser = {
        id: Math.random().toString(),
        email,
        user_metadata: {
          full_name: options?.data?.full_name || email.split("@")[0],
          role: "user",
        },
      }

      if (typeof window !== "undefined") {
        localStorage.setItem(
          "mock-session",
          JSON.stringify({
            user: mockUser,
            access_token: "mock-token",
            expires_at: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
          }),
        )
        // Also set a cookie for middleware
        document.cookie = `sb-access-token=mock-token; path=/; max-age=${24 * 60 * 60}`
      }

      return {
        data: { user: mockUser, session: { access_token: "mock-token" } },
        error: null,
      }
    },

    getUser: async (): Promise<MockAuthResponse> => {
      if (typeof window !== "undefined") {
        const storedSession = localStorage.getItem("mock-session")
        if (storedSession) {
          try {
            const session = JSON.parse(storedSession)
            if (session.expires_at > Date.now()) {
              return {
                data: { user: session.user, session: { access_token: session.access_token } },
                error: null,
              }
            } else {
              // Session expired
              localStorage.removeItem("mock-session")
              document.cookie = "sb-access-token=; path=/; max-age=0"
            }
          } catch (e) {
            // Invalid session data
            localStorage.removeItem("mock-session")
          }
        }
      }

      return {
        data: { user: null, session: null },
        error: null,
      }
    },

    signOut: async () => {
      if (typeof window !== "undefined") {
        localStorage.removeItem("mock-session")
        document.cookie = "sb-access-token=; path=/; max-age=0"
      }
      return { error: null }
    },

    setSession: async (session: any) => {
      return { data: { session }, error: null }
    },
  }

  from(table: string) {
    return {
      select: (columns?: string) => ({
        eq: (column: string, value: any) => ({
          single: async () => ({ data: null, error: null }),
          limit: (count: number) => ({
            then: async (callback: any) => callback({ data: [], error: null }),
          }),
          then: async (callback: any) => callback({ data: [], error: null }),
        }),
        order: (column: string, options?: { ascending?: boolean }) => ({
          eq: (column: string, value: any) => ({
            single: async () => ({ data: null, error: null }),
            limit: (count: number) => ({
              then: async (callback: any) => callback({ data: [], error: null }),
            }),
            then: async (callback: any) => callback({ data: [], error: null }),
          }),
          limit: (count: number) => ({
            then: async (callback: any) => callback({ data: [], error: null }),
          }),
          then: async (callback: any) => callback({ data: [], error: null }),
        }),
        gte: (column: string, value: any) => ({
          not: (column: string, operator: string, value: any) => ({
            order: (column: string, options?: { ascending?: boolean }) => ({
              limit: (count: number) => ({
                then: async (callback: any) => callback({ data: [], error: null }),
              }),
              then: async (callback: any) => callback({ data: [], error: null }),
            }),
            then: async (callback: any) => callback({ data: [], error: null }),
          }),
          order: (column: string, options?: { ascending?: boolean }) => ({
            limit: (count: number) => ({
              then: async (callback: any) => callback({ data: [], error: null }),
            }),
            then: async (callback: any) => callback({ data: [], error: null }),
          }),
          then: async (callback: any) => callback({ data: [], error: null }),
        }),
        not: (column: string, operator: string, value: any) => ({
          order: (column: string, options?: { ascending?: boolean }) => ({
            limit: (count: number) => ({
              then: async (callback: any) => callback({ data: [], error: null }),
            }),
            then: async (callback: any) => callback({ data: [], error: null }),
          }),
          then: async (callback: any) => callback({ data: [], error: null }),
        }),
        then: async (callback: any) => callback({ data: [], error: null }),
      }),
      insert: (data: any) => ({
        select: () => ({
          single: async () => ({ data: { id: Math.random().toString(), ...data }, error: null }),
        }),
        then: async (callback: any) => callback({ data: { id: Math.random().toString(), ...data }, error: null }),
      }),
      update: (data: any) => ({
        eq: (column: string, value: any) => ({
          then: async (callback: any) => callback({ data: { ...data }, error: null }),
        }),
      }),
      delete: () => ({
        eq: (column: string, value: any) => ({
          then: async (callback: any) => callback({ data: null, error: null }),
        }),
      }),
    }
  }
}

export function createClient() {
  return new MockSupabaseClient()
}
