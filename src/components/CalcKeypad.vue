<script setup>
defineProps({
  activeOp: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['command'])

// 键位顺序与 Windows 11 标准计算器保持一致；type 供样式阶段按键族分组，title 兜底触屏与读屏文案
const ROWS = [
  [
    { key: 'percent', label: '%', type: 'func', title: '百分比' },
    { key: 'ce', label: 'CE', type: 'func', title: '清除当前' },
    { key: 'c', label: 'C', type: 'func', title: '全部清除' },
    { key: 'back', label: '', type: 'func', title: '退格' }
  ],
  [
    { key: 'recip', label: '¹⁄ₓ', type: 'func', title: '倒数' },
    { key: 'sqr', label: 'x²', type: 'func', title: '平方' },
    { key: 'sqrt', label: '√x', type: 'func', title: '平方根' },
    { key: 'div', label: '÷', type: 'op', title: '除' }
  ],
  [
    { key: '7', label: '7', type: 'digit', title: '7' },
    { key: '8', label: '8', type: 'digit', title: '8' },
    { key: '9', label: '9', type: 'digit', title: '9' },
    { key: 'mul', label: '×', type: 'op', title: '乘' }
  ],
  [
    { key: '4', label: '4', type: 'digit', title: '4' },
    { key: '5', label: '5', type: 'digit', title: '5' },
    { key: '6', label: '6', type: 'digit', title: '6' },
    { key: 'sub', label: '−', type: 'op', title: '减' }
  ],
  [
    { key: '1', label: '1', type: 'digit', title: '1' },
    { key: '2', label: '2', type: 'digit', title: '2' },
    { key: '3', label: '3', type: 'digit', title: '3' },
    { key: 'add', label: '+', type: 'op', title: '加' }
  ],
  [
    { key: 'negate', label: '±', type: 'digit', title: '正负号' },
    { key: '0', label: '0', type: 'digit', title: '0' },
    { key: 'dot', label: '.', type: 'digit', title: '小数点' },
    { key: 'equals', label: '=', type: 'equals', title: '等于' }
  ]
]
</script>

<template>
  <div class="keypad">
    <button
      v-for="item in ROWS.flat()"
      :key="item.key"
      class="keypad-key"
      :class="[`keypad-key--${item.type}`, { 'is-active': activeOp === item.key }]"
      type="button"
      :data-key="item.key"
      :title="item.title"
      :aria-label="item.title"
      @click="emit('command', item.key)"
    >
      <svg
        v-if="item.key === 'back'"
        class="key-icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L3 12l6-7Z" />
        <path d="m12.4 9.6 4.8 4.8M17.2 9.6l-4.8 4.8" />
      </svg>
      <template v-else>{{ item.label }}</template>
    </button>
  </div>
</template>

<style scoped>
.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.keypad-key {
  min-height: 47px;
  /* flex 居中兼容文本与矢量图标两种内容，避免 svg 无法垂直居中 */
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--btn-border, rgba(0, 0, 0, 0.045));
  border-radius: 4px;
  background-color: var(--btn-bg, #fdfdfd);
  color: var(--text-primary, #1a1a1a);
  /* 按钮默认不继承页面字体，显式继承保证与窗口一致的 Segoe 字形 */
  font-family: inherit;
  font-size: 18px;
  cursor: pointer;
  /* 背景与描边的快速过渡保证按压反馈跟手而不拖沓 */
  transition: background-color 90ms ease, border-color 90ms ease;
}

/* 功能键保持透明底与透明描边（占住 1px 宽度），与数字键网格尺寸严格对齐 */
.keypad-key--func {
  background-color: var(--btn-func-bg, transparent);
  border-color: transparent;
  color: var(--text-secondary, #5c5c5c);
  font-size: 14px;
}

.keypad-key--op {
  font-size: 20px;
}

/* 退格图标用矢量绘制，规避部分 Windows 字体缺字形显示成方块的问题 */
.key-icon {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 当前挂起的运算符用强调色常驻高亮，直到等号结算或清除 */
.keypad-key--op.is-active {
  background-color: var(--accent-bg, #005fb8);
  border-color: var(--accent-border, rgba(0, 0, 0, 0.08));
  color: var(--accent-text, #ffffff);
}

.keypad-key--equals {
  background-color: var(--accent-bg, #005fb8);
  border-color: var(--accent-border, rgba(0, 0, 0, 0.08));
  color: var(--accent-text, #ffffff);
  font-size: 22px;
}

/* 交互态按「基础 → 特定」顺序声明，靠后覆盖靠前，避免依赖提升优先级 */
.keypad-key:hover {
  background-color: var(--btn-hover, #f4f4f4);
}

/* 功能键本身透明底，hover 用更浅一档，避免整键变成白色块 */
.keypad-key--func:hover {
  background-color: var(--btn-hover-weak, rgba(0, 0, 0, 0.04));
}

.keypad-key--equals:hover,
.keypad-key--op.is-active:hover {
  background-color: var(--accent-hover, #1a6fc4);
}

.keypad-key:active {
  background-color: var(--btn-active, #eaeaea);
}

.keypad-key--equals:active,
.keypad-key--op.is-active:active {
  background-color: var(--accent-active, #0f5aa3);
}

.keypad-key:focus-visible {
  outline: 2px solid var(--focus-ring, #005fb8);
  outline-offset: 1px;
}
</style>
