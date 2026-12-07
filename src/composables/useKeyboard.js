import { onBeforeUnmount, onMounted } from 'vue'

// 物理按键到计算器语义的映射；Shift 产生的 + * % 等 event.key 已是最终字符，无需再判断大小写
const KEY_MAP = {
  Enter: 'equals',
  '=': 'equals',
  Escape: 'c',
  Delete: 'ce',
  Backspace: 'back',
  F9: 'negate',
  '%': 'percent',
  '+': 'add',
  '-': 'sub',
  '*': 'mul',
  '/': 'div',
  '.': 'dot',
  ',': 'dot'
}

// 把页面键盘接到计算器上：这里只负责「按键 → 语义键名」，运算规则仍由 press 背后的 core 决定
export function useKeyboard(press) {
  function handleKeydown(event) {
    // 输入法组词期间的按键（尤其 Enter 上屏）不属于计算器操作
    if (event.isComposing) {
      return
    }
    // 带 Ctrl / Meta / Alt 的组合键属于浏览器与系统快捷键，直接放行
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return
    }
    const command = /^\d$/.test(event.key) ? event.key : KEY_MAP[event.key]
    if (!command) {
      return
    }
    // Enter 会触发默认按钮激活、/ 会唤起快速查找，命中时必须拦截默认行为
    event.preventDefault()
    press(command)
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
  })
}
