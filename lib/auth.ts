import { createServerClient } from '@/lib/supabase/server'
import type { User } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']
type UserWithProfile = User & { profile: Profile | null }

/**
 * 获取当前登录用户及其 profile 数据
 * @returns 用户对象及 profile，未登录返回 null
 */
export async function getCurrentUser(): Promise<UserWithProfile | null> {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Get profile data
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return { ...user, profile } as UserWithProfile
}
