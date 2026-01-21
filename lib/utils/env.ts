/**
 * 环境变量验证工具
 * 在应用启动时验证所有必需的环境变量
 */

interface EnvConfig {
  NEXT_PUBLIC_SUPABASE_URL: string
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string
}

const requiredEnvVars: (keyof EnvConfig)[] = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
]

/**
 * 获取并验证环境变量
 * @throws 如果缺少必需的环境变量
 */
export function getEnv(): EnvConfig {
  const missing: string[] = []

  for (const key of requiredEnvVars) {
    if (!process.env[key]) {
      missing.push(key)
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `缺少必需的环境变量: ${missing.join(', ')}\n` +
      `请检查 .env.local 文件并参考 .env.local.example`
    )
  }

  return {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  }
}

/**
 * 验证环境变量（用于服务端）
 * 可以在 API 路由或 Server Actions 中调用
 */
export function validateEnv(): EnvConfig {
  return getEnv()
}
