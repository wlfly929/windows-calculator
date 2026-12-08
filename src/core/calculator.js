import { formatEntry, formatNumber, normalize } from './format.js'

// 输入位数上限；Windows 11 计算器的数字输入限制为 16 位
export const MAX_INPUT_DIGITS = 16

// 历史记录最多保留的条数，防止长时间使用后无限增长
const HISTORY_LIMIT = 50

// 错误文案键与展示文案的映射，state.error 只存键名，展示层统一查表
export const ERROR_MESSAGE = {
  divideByZero: '除数不能为零',
  notValidInput: '无效输入'
}

// 运算符键与显示屏符号的映射；减号、乘号用 U+2212 / U+00D7，与 Windows 计算器的字形一致
export const OP_SYMBOL = {
  add: '+',
  sub: '−',
  mul: '×',
  div: '÷'
}

/**
 * 状态模型字段说明（纯数据，不依赖 Vue）：
 * entry          当前输入的原始串，保持十进制文本形态便于直接判断与拼接
 * acc            左操作数，按下运算符时把当前值固化于此
 * op             挂起的运算符，等待右操作数
 * fresh          为 true 时，下一次数字/小数点输入会覆盖而不是追加
 * justEvaluated  刚按过等号，随后输入数字应开启一段全新的计算
 * lastOp         上一次二元运算的运算符，支撑连按等号重复上次运算
 * lastOperand    上一次二元运算的右操作数
 * expression     显示屏的算式回显文案
 * error          错误文案键（ERROR_MESSAGE 的 key），非空时屏蔽一切输入
 * memory         记忆寄存器数值
 * history        已完成算式的快照列表 [{ expression, result }]
 */
export function createState() {
  return {
    entry: '0',
    acc: null,
    op: null,
    fresh: true,
    justEvaluated: false,
    lastOp: null,
    lastOperand: null,
    expression: '',
    error: null,
    memory: 0,
    history: []
  }
}

// 统计 entry 中有效数字位数，负号和小数点不占用输入上限
function digitCount(entry) {
  return entry.replace(/[-.]/g, '').length
}

// 清空全部计算字段；memory 与 history 跨计算持久化，必须原样保留
function resetCalculation(state) {
  Object.assign(state, createState(), {
    memory: state.memory,
    history: state.history
  })
}

// 等号之后继续输入时开启一段新计算，避免上一轮的运算符与操作数残留
function beginFreshCalculation(state) {
  state.acc = null
  state.op = null
  state.expression = ''
  state.lastOp = null
  state.lastOperand = null
}

// 输入一个数字字符，是后续所有数字键的统一入口
export function inputDigit(state, digit) {
  if (state.error) {
    resetCalculation(state)
  }
  if (state.justEvaluated) {
    beginFreshCalculation(state)
    state.justEvaluated = false
  }
  // fresh 表示当前展示的是结果或初始 0，任何新数字都应整体覆盖而非追加
  if (state.fresh) {
    state.entry = digit
    state.fresh = false
    return
  }
  if (digitCount(state.entry) >= MAX_INPUT_DIGITS) {
    return
  }
  if (state.entry === '0') {
    state.entry = digit
  } else if (state.entry === '-0') {
    state.entry = '-' + digit
  } else {
    state.entry += digit
  }
}

// 输入小数点，每个数最多保留一个小数点
export function inputDot(state) {
  if (state.error) {
    resetCalculation(state)
  }
  if (state.justEvaluated) {
    beginFreshCalculation(state)
    state.justEvaluated = false
  }
  // fresh 时补 0 得到 "0."，符合从结果直接输入小数的直觉
  if (state.fresh) {
    state.entry = '0.'
    state.fresh = false
    return
  }
  if (state.entry.includes('.')) {
    return
  }
  state.entry += '.'
}

// CE 只撤当前操作数、保留挂起运算，方便输错一个数后改正继续算
export function clearEntry(state) {
  if (state.error) {
    resetCalculation(state)
    return
  }
  state.entry = '0'
  state.fresh = true
  state.justEvaluated = false
}

// C 连带撤掉挂起运算，记忆与历史由 resetCalculation 保留
export function clearAll(state) {
  resetCalculation(state)
}

// 退格：展示结果或刚求值时输入串不是在编辑的数字，不应被破坏
export function backspace(state) {
  if (state.error) {
    resetCalculation(state)
    return
  }
  if (state.fresh || state.justEvaluated) {
    return
  }
  state.entry = state.entry.slice(0, -1)
  // 删空或只剩负号时回到初始 0，避免出现 '-' 这种无法解析的中间串
  if (state.entry === '' || state.entry === '-') {
    state.entry = '0'
  }
}

// 正负号切换；0 变 -0 是合法中间态，由后续数字输入决定最终符号
export function toggleSign(state) {
  if (state.error) {
    return
  }
  if (state.entry.startsWith('-')) {
    state.entry = state.entry.slice(1)
  } else {
    state.entry = '-' + state.entry
  }
}

// 一元运算在算式栏的展示形式，括号内为运算前的当前值
function unaryExpression(kind, current) {
  const text = formatNumber(current)
  if (kind === 'recip') {
    return `1/(${text})`
  }
  if (kind === 'sqr') {
    return `sqr(${text})`
  }
  return `√(${text})`
}

// 一元运算的错误收尾：清空算式并阻断后续输入，直到下一次数字键触发整体重置
function failUnary(state, errorKey) {
  state.error = errorKey
  state.fresh = true
  state.expression = ''
}

// 对当前输入值执行一元运算；kind 取 recip / sqr / sqrt
export function applyUnary(state, kind) {
  if (state.error) {
    return
  }
  const current = Number(state.entry)
  // 0 没有倒数，显式置错比让 Infinity 流进 normalize 更直观
  if (kind === 'recip' && current === 0) {
    failUnary(state, 'divideByZero')
    return
  }
  // 负数开方无实数解，属于无效输入而非除零
  if (kind === 'sqrt' && current < 0) {
    failUnary(state, 'notValidInput')
    return
  }
  let result
  switch (kind) {
    case 'recip':
      result = 1 / current
      break
    case 'sqr':
      result = current * current
      break
    default:
      result = Math.sqrt(current)
  }
  const value = normalize(result)
  if (!Number.isFinite(value)) {
    failUnary(state, 'divideByZero')
    return
  }
  const unary = unaryExpression(kind, current)
  state.entry = String(value)
  state.fresh = true
  state.justEvaluated = false
  // 有挂起运算时把一元算式接在左操作数后面，算式栏才能还原完整过程
  state.expression = state.op
    ? `${formatNumber(state.acc)} ${OP_SYMBOL[state.op]} ${unary}`
    : unary
}

// 百分比：Windows 里 % 是上下文相关的，加减法表示「左操作数的百分之几」，乘除法表示「除以 100」
export function applyPercent(state) {
  if (state.error) {
    return
  }
  const current = Number(state.entry)
  const result =
    state.op === 'add' || state.op === 'sub'
      ? ((state.acc ?? 0) * current) / 100
      : current / 100
  const value = normalize(result)
  // fresh 置 false，紧接着按等号时才能把百分比结果当作右操作数参与结算
  state.entry = String(value)
  state.fresh = false
  state.justEvaluated = false
  // 算式栏保留百分号原貌，不能把展示值换成除以 100 后的结果
  const percentText = `${formatNumber(current)}%`
  state.expression = state.op
    ? `${formatNumber(state.acc)} ${OP_SYMBOL[state.op]} ${percentText}`
    : percentText
}

// 记忆键：ms/m-plus/m-minus 以当前显示值为操作数，mc/mr 恢复或写回记忆值
export function memoryAction(state, action) {
  // 错误态下只有清除记忆有意义，其余记忆操作不应带着坏值继续
  if (state.error && action !== 'mc') {
    return
  }
  if (action === 'mc') {
    state.memory = 0
    return
  }
  if (action === 'mr') {
    // 记忆值当作一段新输入写回 entry，fresh 让下一次数字输入整体覆盖
    state.entry = String(normalize(state.memory))
    state.fresh = true
    state.justEvaluated = false
    return
  }
  const current = Number(state.entry)
  if (action === 'ms') {
    state.memory = normalize(current)
  } else if (action === 'm-plus') {
    state.memory = normalize(state.memory + current)
  } else if (action === 'm-minus') {
    state.memory = normalize(state.memory - current)
  }
}

// 从历史回填结果：错误态一并清除，回填值当作一段新输入对待
export function recallEntry(state, value) {
  state.error = null
  state.entry = String(normalize(value))
  state.fresh = true
  state.justEvaluated = false
}

// 四则运算的纯计算；未知运算符时原样返回右操作数，避免抛错打乱状态
// 注意保留 JS 原生的 NaN / Infinity，交给 applyResult 统一判定错误
// 用 switch 而非函数表，让 "div 以外不产生特殊值" 这件事在代码里直接可见
export function compute(left, right, op) {
  switch (op) {
    case 'add':
      return left + right
    case 'sub':
      return left - right
    case 'mul':
      return left * right
    case 'div':
      return left / right
    default:
      return right
  }
}

// 把计算结果收敛回状态：非有限值只可能是除零，置错误态并清掉挂起运算符
function applyResult(state, result) {
  const value = normalize(result)
  if (!Number.isFinite(value)) {
    state.error = 'divideByZero'
    state.op = null
    state.fresh = true
    state.expression = ''
    return
  }
  // 存文本形态与手输保持一致，后续输入与格式化走同一条路径
  state.entry = String(value)
}

// 按下运算符：固化当前值作为左操作数，并把算式回显到显示屏
export function setOperator(state, op) {
  if (state.error) {
    return
  }
  if (state.op && state.fresh) {
    // 连续按运算符通常是在纠正选择，只替换符号，不重复计算
    state.op = op
  } else {
    if (state.op) {
      // 已有挂起运算，先把上一段算完，连续运算才能给出中间结果
      applyResult(state, compute(state.acc, Number(state.entry), state.op))
      if (state.error) {
        return
      }
    }
    state.acc = Number(state.entry)
    state.op = op
    state.fresh = true
    state.justEvaluated = false
  }
  state.expression = `${formatNumber(state.acc)} ${OP_SYMBOL[op]}`
}

// 历史记录最新在前，超出上限时从尾部截断
function pushHistory(state, expression, result) {
  state.history.unshift({ expression, result })
  if (state.history.length > HISTORY_LIMIT) {
    state.history.length = HISTORY_LIMIT
  }
}

// 按下等号：结算挂起运算并记录快照；无挂起运算时重复上一次二元运算
export function equals(state) {
  if (state.error) {
    return
  }
  if (state.op) {
    const op = state.op
    const left = state.acc
    // fresh 表示运算符后没输入新数字，此时右操作数沿用左操作数，5 + = 得 10
    const operand = state.fresh ? left : Number(state.entry)
    const text = `${formatNumber(left)} ${OP_SYMBOL[op]} ${formatNumber(operand)} =`
    applyResult(state, compute(left, operand, op))
    // 除零失败不写历史，错误提示由显示屏单独承担
    if (state.error) {
      return
    }
    // 记录本次横式的完整信息，供连按等号重复同一运算
    state.lastOp = op
    state.lastOperand = operand
    state.op = null
    state.acc = null
    state.expression = text
    state.fresh = true
    state.justEvaluated = true
    pushHistory(state, text, formatNumber(Number(state.entry)))
    return
  }
  if (state.lastOp) {
    // 连按等号：把当前结果当作新的左操作数，重复上一次的二元运算
    const left = Number(state.entry)
    const text = `${formatNumber(left)} ${OP_SYMBOL[state.lastOp]} ${formatNumber(state.lastOperand)} =`
    applyResult(state, compute(left, state.lastOperand, state.lastOp))
    if (state.error) {
      return
    }
    state.expression = text
    state.fresh = true
    state.justEvaluated = true
    pushHistory(state, text, formatNumber(Number(state.entry)))
  }
}

// 显示屏主数值：错误态展示对应文案，否则按输入串格式化
export function displayValue(state) {
  if (state.error) {
    return ERROR_MESSAGE[state.error]
  }
  return formatEntry(state.entry)
}

// 显示屏算式回显：错误态留空，避免旧算式干扰错误提示
export function displayExpression(state) {
  if (state.error) {
    return ''
  }
  return state.expression
}
