import { computed, reactive } from 'vue'
import {
  createState,
  displayExpression,
  displayValue,
  inputDigit,
  inputDot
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
    }
  }

  return { state, value, expression, press }
}
