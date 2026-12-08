import { computed, reactive } from 'vue'
import {
  OP_SYMBOL,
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
} from '../core/calculator.js'
import { parseDisplay } from '../core/format.js'

export function useCalculator() {
  const state = reactive(createState())

  // 展示派生值统一走 core 的格式化函数，组件不重复处理错误态与千分位
  const value = computed(() => displayValue(state))
  const expression = computed(() => displayExpression(state))

  // 展示层需要的派生标记：记忆是否非空、当前挂起运算符
  const memoryFlag = computed(() => state.memory !== 0)
  const activeOp = computed(() => state.op)

  // 历史侧栏直接消费 state.history，等号写入后列表自然更新
  const historyItems = computed(() => state.history)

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
    // 三个一元运算共用同一个入口，kind 即键名，规则全部留在 core
    if (key === 'recip' || key === 'sqr' || key === 'sqrt') {
      applyUnary(state, key)
      return
    }
    if (key === 'percent') {
      applyPercent(state)
      return
    }
    // 运算符键在 OP_SYMBOL 中有登记才交给 core，未实现的按键继续静默忽略
    if (key in OP_SYMBOL) {
      setOperator(state, key)
    }
  }

  // 记忆键同样只转发语义，具体规则全部在 core
  function pressMemory(action) {
    memoryAction(state, action)
  }

  // 清空历史只影响侧栏数据，不打断当前计算
  function clearHistory() {
    state.history = []
  }

  // 点历史条目把结果回填到显示屏；展示文本带千分位，需要 parseDisplay 还原成数字
  function recallHistory(item) {
    recallEntry(state, parseDisplay(item.result))
  }

  return {
    state,
    value,
    expression,
    memoryFlag,
    activeOp,
    historyItems,
    press,
    pressMemory,
    clearHistory,
    recallHistory
  }
}
