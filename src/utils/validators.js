/**
 * Form validation helpers.
 */

export function validatePhone(value) {
  if (!value) return '请输入手机号'
  if (!/^1[3-9]\d{9}$/.test(value)) return '手机号格式不正确'
  return ''
}

export function validateEmail(value) {
  if (!value) return '请输入邮箱'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '邮箱格式不正确'
  return ''
}

export function validatePhoneOrEmail(value) {
  if (!value) return '请输入手机号或邮箱'
  const isPhone = /^1[3-9]\d{9}$/.test(value)
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  if (!isPhone && !isEmail) return '请输入正确的手机号或邮箱'
  return ''
}

export function validatePassword(value) {
  if (!value) return '请输入密码'
  if (value.length < 6) return '密码长度不能少于6位'
  if (value.length > 20) return '密码长度不能超过20位'
  return ''
}

export function validateCode(value) {
  if (!value) return '请输入验证码'
  if (!/^\d{4}$/.test(value)) return '验证码为4位数字'
  return ''
}

export function validateNickname(value) {
  if (!value) return '请输入昵称'
  if (value.length < 2) return '昵称至少2个字符'
  if (value.length > 20) return '昵称最多20个字符'
  return ''
}

export function validateRequired(value, label) {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `请输入${label}`
  }
  return ''
}
