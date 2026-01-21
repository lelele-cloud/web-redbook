import { createServerClient as createSSRClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'
import { getEnv } from '@/lib/utils/env'
import type { SupabaseClient } from '@supabase/supabase-js'

export async function createServerClient(): Promise<SupabaseClient<Database>> {
  const env = getEnv()

  const cookieStore = await cookies()

  return createSSRClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // `setAll` 方法在 Server Component 中调用时会抛出错误
            // 这可以忽略，因为我们在中间件中设置了 cookies
          }
        },
      },
    }
  )
}
