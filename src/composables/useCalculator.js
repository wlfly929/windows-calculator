import { computed, reactive } from 'vue'
import {
  OP_SYMBOL,
  backspace,
  clearAll,
  clearEntry,
  createState,
  displayExpression,
  displayValue,
  equals,
  inputDigit,
  inputDot,
  setOperator,
  toggleSign
} from '../core/calculator.js'

export function useCalculator() {
  const state = reactive(createState())

  // 展示派生值统一走 core 的格式化函数，组件不重复处理错误态与千分位
  const value = computed(() => displayValue(state))
  const expression = computed(() => displayExpression(state))

  // 组件只派发按键语义（key），不关心运算规则；具体含义全部由 core 解释
  function press(key) {
    if (/^\d$/.test(key)) {
      inputDigit(state, key)
      return
    }
    if (key === 'dot') {
      inputDot(state)
      return
    }
    if (key === 'equals') {
      equals(state)
      return
    }
    if (key === 'ce') {
      clearEntry(state)
      return
    }
    if (key === 'c') {
      clearAll(state)
      return
    }
    if (key === 'back') {
      backspace(state)
      return
    }
    if (key === 'negate') {
      toggleSign(state)
      return
    }
    // 运算符键在 OP_SYMBOL 中有登记才交给 core，未实现的按键继续静默忽略
    if (key in OP_SYMBOL) {
      setOperator(state, key)
    }
  }

  return { state, value, expression, press }
}
