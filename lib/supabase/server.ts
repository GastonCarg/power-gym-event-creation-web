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
      // Mock server-side user check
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
