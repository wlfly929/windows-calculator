import { formatEntry } from './format.js'

// 输入位数上限；Windows 11 计算器的数字输入限制为 16 位
export const MAX_INPUT_DIGITS = 16

// 错误文案键与展示文案的映射，state.error 只存键名，展示层统一查表
export const ERROR_MESSAGE = {
  divideByZero: '除数不能为零',
  notValidInput: '无效输入'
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
