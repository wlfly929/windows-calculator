<script setup>
const emit = defineEmits(['memory'])

// 键的定义集中在一个数组里，渲染、文案、无障碍属性和事件载荷都从这里派生，避免多处各写一遍
const MEMORY_ACTIONS = [
  { key: 'mc', label: 'MC', description: '清除记忆' },
  { key: 'mr', label: 'MR', description: '读取记忆' },
  { key: 'm-plus', label: 'M+', description: '加到记忆' },
  { key: 'm-minus', label: 'M−', description: '从记忆减去' },
  { key: 'ms', label: 'MS', description: '存入记忆' }
]
</script>

<template>
  <div class="memory-row">
    <button
      v-for="item in MEMORY_ACTIONS"
      :key="item.key"
      class="memory-key"
      type="button"
      :title="item.description"
      :aria-label="item.description"
      @click="emit('memory', item.key)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.memory-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
}

.memory-key {
  height: 32px;
  border: 0;
  background-color: transparent;
  color: var(--text-secondary, #5c5c5c);
  /* 按钮默认不继承页面字体，显式继承保证与窗口一致的 Segoe 字形 */
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  /* 与主键盘区保持同一档过渡时长，按压手感一致 */
  transition: background-color 90ms ease, border-color 90ms ease;
}

.memory-key:hover {
  background-color: var(--btn-hover-weak, rgba(0, 0, 0, 0.04));
}

.memory-key:active {
  background-color: var(--btn-hover, #f4f4f4);
}

.memory-key:focus-visible {
  outline: 2px solid var(--focus-ring, #005fb8);
  outline-offset: 1px;
}
</style>
