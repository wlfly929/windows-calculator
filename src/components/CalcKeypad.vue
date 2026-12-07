<script setup>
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
      :class="`keypad-key--${item.type}`"
      type="button"
      :data-key="item.key"
      :title="item.title"
      :aria-label="item.title"
      @click="emit('command', item.key)"
    >
      {{ item.label }}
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
  min-height: 46px;
  border: 0;
  border-radius: 4px;
  background-color: transparent;
  font-size: 17px;
  cursor: pointer;
}

.keypad-key--func {
  font-size: 14px;
}

.keypad-key--equals {
  font-size: 20px;
}
</style>
