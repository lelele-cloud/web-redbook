/**
 * 表单验证工具函数
 */

export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

/**
 * 验证邮箱格式
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 验证密码强度
 * 至少 8 个字符，包含字母和数字
 */
export function validatePassword(password: string): { isValid: boolean; message?: string } {
  if (password.length < 8) {
    return { isValid: false, message: '密码至少需要 8 个字符' }
  }
  if (!/[a-zA-Z]/.test(password)) {
    return { isValid: false, message: '密码需要包含至少一个字母' }
  }
  if (!/\d/.test(password)) {
    return { isValid: false, message: '密码需要包含至少一个数字' }
  }
  return { isValid: true }
}

/**
 * 验证 URL 格式
 */
export function validateUrl(url: string): boolean {
  if (!url) return true // 允许为空
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * 验证选题表单数据
 */
export function validateTopicForm(data: {
  title: string
  description?: string
  referenceUrl?: string
}): ValidationResult {
  const errors: string[] = []

  if (!data.title || data.title.trim().length === 0) {
    errors.push('标题不能为空')
  }

  if (data.title && data.title.length > 100) {
    errors.push('标题不能超过 100 个字符')
  }

  if (data.description && data.description.length > 1000) {
    errors.push('描述不能超过 1000 个字符')
  }

  if (data.referenceUrl && !validateUrl(data.referenceUrl)) {
    errors.push('请输入有效的 URL')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
