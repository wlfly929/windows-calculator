// 有效位数；Windows 计算器按 16 位收敛，这里先取 15 留出后续单独修正的空间
export const MAX_SIGNIFICANT = 15

// 把二进制浮点运算的尾部误差收敛到可展示的精度，非有限值统一交给上层按错误处理
export function normalize(value) {
  if (!Number.isFinite(value)) return NaN
  if (value === 0) return 0
  return Number(value.toPrecision(MAX_SIGNIFICANT))
}

// 给纯数字串插入千分位，负号与小数部分由调用方自行处理
export function groupInteger(digits, separator = ',') {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
}

// 格式化用户正在输入的原始串，保留末尾小数点和尾随 0，避免输入过程的中间态被抹掉
export function formatEntry(raw) {
  // 科学计数法串（如来自历史或幂运算结果）不再拆分分组，原样展示
  if (/[eE]/.test(raw)) return raw
  const negative = raw.startsWith('-')
  const unsigned = negative ? raw.slice(1) : raw
  const dotIndex = unsigned.indexOf('.')
  const integerPart = dotIndex === -1 ? unsigned : unsigned.slice(0, dotIndex)
  const decimalPart = dotIndex === -1 ? '' : unsigned.slice(dotIndex)
  // 合法的输入串如 ".5" 没有整数位，补一个 0 再分组
  const padded = integerPart === '' ? '0' : integerPart
  return (negative ? '-' : '') + groupInteger(padded) + decimalPart
}

// 格式化计算结果，超界数值改用科学计数法，避免显示屏被超长数字撑破
export function formatNumber(value) {
  if (!Number.isFinite(value)) return '除数不能为零'
  const normalized = normalize(value)
  const abs = Math.abs(normalized)
  // 0 也小于 1e-9，但应显示为 0，不能走科学计数法分支
  if (abs >= 1e16 || (abs !== 0 && abs < 1e-9)) {
    return normalized
      .toExponential(9)
      .replace(/\.?0+e/, 'e')
      .replace('e+', 'e')
  }
  return formatEntry(String(normalized))
}

// 把显示屏或历史里的展示文本（含千分位逗号）还原成数字，供复用历史结果时参与运算
export function parseDisplay(text) {
  return Number(String(text).replace(/,/g, ''))
}
