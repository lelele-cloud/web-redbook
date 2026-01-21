import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { getEnv } from '@/lib/utils/env'
import type { SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient<Database> | null = null

export function createClient(): SupabaseClient<Database> {
  // 复用客户端实例以避免创建多个实例
  if (!client) {
    const env = getEnv()
    client = createBrowserClient<Database>(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
  }

  return client
}
