import { cookies } from "next/headers"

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

class MockSupabaseServerClient {
  auth = {
    getUser: async (): Promise<MockAuthResponse> => {
      const cookieStore = await cookies()
      const authToken = cookieStore.get("sb-access-token")?.value

      if (authToken === "mock-token") {
        // Mock user based on stored session - in real app this would validate with Supabase
        const mockUser: MockUser = {
          id: "1",
          email: "admin@powergym.com", // Default admin for server-side
          user_metadata: {
            full_name: "Admin User",
            role: "admin",
          },
        }

        return {
          data: { user: mockUser, session: { access_token: "mock-token" } },
          error: null,
        }
      }

      return {
        data: { user: null, session: null },
        error: null,
      }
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
    }
  }
}

export async function createClient() {
  return new MockSupabaseServerClient()
}
