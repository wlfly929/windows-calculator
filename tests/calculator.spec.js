import { describe, expect, it } from 'vitest'
import {
  ERROR_MESSAGE,
  applyPercent,
  applyUnary,
  backspace,
  clearAll,
  clearEntry,
  createState,
  displayExpression,
  displayValue,
  equals,
  inputDigit,
  inputDot,
  memoryAction,
  recallEntry,
  setOperator,
  toggleSign
} from '../src/core/calculator.js'
import { formatNumber, normalize, parseDisplay } from '../src/core/format.js'

// 语义按键 → core 函数的分发表；测试通过按键序列驱动状态机，与真实交互路径一致
const OPERATOR_KEYS = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }
const UNARY_KEYS = { sqrt: 'sqrt', sqr: 'sqr', recip: 'recip' }
const MEMORY_KEYS = { ms: 'ms', mr: 'mr', mc: 'mc', 'm-plus': 'm-plus', 'm-minus': 'm-minus' }

// 把按键序列翻译成 core 调用；未知按键直接抛错，防止测试因漏键而静默通过
function run(state, keys) {
  for (const key of keys) {
    if (/^\d$/.test(key)) {
      inputDigit(state, key)
    } else if (key === '.') {
      inputDot(state)
    } else if (key === '=') {
      equals(state)
    } else if (key === '%') {
      applyPercent(state)
    } else if (key === 'ce') {
      clearEntry(state)
    } else if (key === 'c') {
      clearAll(state)
    } else if (key === 'back') {
      backspace(state)
    } else if (key === 'negate') {
      toggleSign(state)
    } else if (key in UNARY_KEYS) {
      applyUnary(state, UNARY_KEYS[key])
    } else if (key in OPERATOR_KEYS) {
      setOperator(state, OPERATOR_KEYS[key])
    } else if (key in MEMORY_KEYS) {
      memoryAction(state, MEMORY_KEYS[key])
    } else {
      throw new Error(`未知按键: ${key}`)
    }
  }
  return state
}

// 每个用例都从全新状态出发，避免用例之间互相污染
function calc(keys) {
  return run(createState(), keys)
}

describe('数字与小数点输入', () => {
  it('超过三位时显示千分位', () => {
    expect(displayValue(calc(['1', '2', '3', '4']))).toBe('1,234')
  })

  it('前导 0 会被下一个有效数字替换', () => {
    expect(displayValue(calc(['0', '0', '5']))).toBe('5')
  })

  it('重复小数点被忽略', () => {
    expect(displayValue(calc(['5', '.', '.', '2']))).toBe('5.2')
  })

  it('以小数点开头时自动补 0', () => {
    expect(displayValue(calc(['.', '5']))).toBe('0.5')
  })

  it('输入位数上限为 16 位', () => {
    const state = calc('12345678901234567890'.split(''))
    expect(state.entry).toBe('1234567890123456')
    expect(state.entry.length).toBe(16)
  })
})

describe('四则运算与等号', () => {
  it('加减乘除各自得到正确结果', () => {
    expect(displayValue(calc(['2', '+', '3', '=']))).toBe('5')
    expect(displayValue(calc(['9', '-', '4', '=']))).toBe('5')
    expect(displayValue(calc(['6', '*', '7', '=']))).toBe('42')
    expect(displayValue(calc(['8', '/', '2', '=']))).toBe('4')
  })

  it('连续运算会先结算中间结果', () => {
    expect(displayValue(calc(['2', '+', '3', '*', '4', '=']))).toBe('20')
  })

  it('连续按运算符只替换符号不计算', () => {
    const state = calc(['7', '+', '*', '3', '='])
    expect(displayValue(state)).toBe('21')
    expect(state.history[0].expression).toBe('7 × 3 =')
  })

  it('重复等号重复上一次二元运算', () => {
    const state = calc(['2', '+', '3', '=', '='])
    expect(displayValue(state)).toBe('8')
    expect(state.history[0].expression).toBe('5 + 3 =')
  })

  it('等号后输入数字开启全新计算', () => {
    const state = calc(['2', '+', '3', '=', '7', '='])
    expect(displayValue(state)).toBe('7')
    expect(state.history.length).toBe(1)
  })

  it('等号后接运算符以结果为左操作数', () => {
    expect(displayValue(calc(['2', '+', '3', '=', '+', '4', '=']))).toBe('9')
  })

  it('0.1 + 0.2 的浮点误差被抹平为 0.3', () => {
    expect(displayValue(calc(['0', '.', '1', '+', '0', '.', '2', '=']))).toBe('0.3')
  })

  it('按下等号时算式回显完整横式', () => {
    const state = run(createState(), ['1', '2', '+'])
    expect(displayExpression(state)).toBe('12 +')
    run(state, ['3', '4', '='])
    expect(displayExpression(state)).toBe('12 + 34 =')
  })
})

describe('错误处理', () => {
  it('除零提示后继续输入数字即恢复', () => {
    const state = calc(['5', '/', '0', '='])
    expect(displayValue(state)).toBe(ERROR_MESSAGE.divideByZero)
    run(state, ['7'])
    expect(displayValue(state)).toBe('7')
    expect(state.history.length).toBe(0)
  })

  it('负数开方提示无效输入', () => {
    const state = calc(['9', 'negate', 'sqrt'])
    expect(displayValue(state)).toBe(ERROR_MESSAGE.notValidInput)
    expect(displayExpression(state)).toBe('')
  })

  it('错误态按 C 恢复初始状态', () => {
    const state = calc(['5', '/', '0', '=', 'c'])
    expect(state.error).toBeNull()
    expect(displayValue(state)).toBe('0')
  })
})

describe('一元运算与百分比', () => {
  it('平方与算式回显', () => {
    const state = calc(['9', 'sqr'])
    expect(displayValue(state)).toBe('81')
    expect(displayExpression(state)).toBe('sqr(9)')
  })

  it('开方与算式回显', () => {
    const state = calc(['1', '6', 'sqrt'])
    expect(displayValue(state)).toBe('4')
    expect(displayExpression(state)).toBe('√(16)')
  })

  it('倒数', () => {
    const state = calc(['4', 'recip'])
    expect(displayValue(state)).toBe('0.25')
    expect(displayExpression(state)).toBe('1/(4)')
  })

  it('0 的倒数报除零错误', () => {
    expect(displayValue(calc(['0', 'recip']))).toBe(ERROR_MESSAGE.divideByZero)
  })

  it('加法语境下百分比表示左操作数的百分之几', () => {
    const state = calc(['5', '0', '+', '1', '0', '%', '='])
    expect(state.history[0].result).toBe('55')
  })

  it('乘法语境下百分比表示除以 100', () => {
    const state = calc(['5', '0', '*', '1', '0', '%', '='])
    expect(displayValue(state)).toBe('5')
  })
})

describe('清除退格正负号', () => {
  it('退格删除末位数字', () => {
    expect(displayValue(calc(['1', '2', '3', 'back']))).toBe('12')
  })

  it('负号后直接退格回到 0', () => {
    expect(displayValue(calc(['5', 'negate', 'back']))).toBe('0')
  })

  it('± 来回切换恢复原值', () => {
    const state = calc(['5', 'negate'])
    expect(displayValue(state)).toBe('-5')
    run(state, ['negate'])
    expect(displayValue(state)).toBe('5')
  })

  it('CE 只清除当前数并保留挂起运算', () => {
    const state = calc(['7', '+', '9', 'ce', '3', '='])
    expect(displayValue(state)).toBe('10')
  })

  it('C 清除计算但保留记忆与历史', () => {
    const state = calc(['5', 'ms', 'c', '2', '+', '3', '=', 'c'])
    expect(state.memory).toBe(5)
    expect(state.history.length).toBe(1)
    expect(displayValue(state)).toBe('0')
  })
})

describe('记忆寄存器', () => {
  it('MS 存入、M+ 累加、MR 写回、MC 清空', () => {
    const state = calc(['5', 'ms'])
    expect(state.memory).toBe(5)
    // MS 不会重置 entry，继续输入新数字前必须先按 C
    run(state, ['c', '3', 'm-plus'])
    expect(state.memory).toBe(8)
    run(state, ['mr'])
    expect(state.entry).toBe('8')
    run(state, ['mc'])
    expect(state.memory).toBe(0)
  })

  it('M- 从记忆中减去当前值', () => {
    const state = calc(['9', 'ms', 'c', '4', 'm-minus'])
    expect(state.memory).toBe(5)
    run(state, ['mr'])
    expect(displayValue(state)).toBe('5')
  })
})

describe('历史记录', () => {
  it('最新记录在前且包含算式与结果', () => {
    const state = calc(['2', '+', '3', '=', '6', '+', '7', '='])
    expect(state.history.length).toBe(2)
    expect(state.history[0].expression).toBe('6 + 7 =')
    expect(state.history[0].result).toBe('13')
    expect(state.history[1].expression).toBe('2 + 3 =')
    expect(state.history[1].result).toBe('5')
  })

  it('超过 50 条时从旧到新截断', () => {
    const keys = Array.from({ length: 51 }, () => ['1', '+', '1', '=']).flat()
    const state = calc(keys)
    expect(state.history.length).toBe(50)
    expect(state.history[0].result).toBe('2')
  })

  it('回填历史结果后下一次输入整体覆盖', () => {
    const state = calc(['2', '+', '3', '='])
    recallEntry(state, parseDisplay('1,234'))
    expect(displayValue(state)).toBe('1,234')
    run(state, ['7'])
    expect(displayValue(state)).toBe('7')
  })
})

describe('格式化工具', () => {
  it('整数千分位分组', () => {
    expect(formatNumber(1234567)).toBe('1,234,567')
  })

  it('负数保留符号并分组', () => {
    expect(formatNumber(-1234.5)).toBe('-1,234.5')
  })

  it('超出 1e16 改用科学计数法', () => {
    expect(formatNumber(1e21)).toBe('1e21')
  })

  it('normalize 抹平浮点误差', () => {
    expect(normalize(0.1 + 0.2)).toBe(0.3)
  })
})
