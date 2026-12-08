<script setup>
defineProps({
  items: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['clear', 'select'])
</script>

<template>
  <aside class="history">
    <header class="history-header">
      <h2 class="history-title">历史记录</h2>
      <button
        class="history-clear"
        type="button"
        :disabled="items.length === 0"
        @click="emit('clear')"
      >
        清空
      </button>
    </header>
    <p v-if="items.length === 0" class="history-empty">尚无历史记录</p>
    <ul v-else class="history-list">
      <!-- 历史条目只做展示快照，顺序即时序，用下标做 key 足够且不会误复用状态 -->
      <li v-for="(item, index) in items" :key="index">
        <button
          class="history-entry"
          type="button"
          @click="emit('select', item)"
        >
          <span class="history-entry__expression">{{ item.expression }}</span>
          <span class="history-entry__result">{{ item.result }}</span>
        </button>
      </li>
    </ul>
  </aside>
</template>

<style scoped>
.history {
  display: flex;
  flex-direction: column;
  gap: 8px;
  /* 内边距由外层 .panel-history 统一提供，此处不再叠加 */
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-title {
  margin: 0;
  color: var(--text-primary, #1a1a1a);
  font-size: 13px;
  font-weight: 600;
}

.history-clear {
  padding: 2px 6px;
  border: 0;
  border-radius: 4px;
  background-color: transparent;
  color: var(--text-secondary, #5c5c5c);
  /* 按钮默认不继承页面字体，显式继承保证与窗口一致的 Segoe 字形 */
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
}

/* 用 :not(:disabled) 限定悬停，禁用态不响应 hover 反馈 */
.history-clear:not(:disabled):hover {
  background-color: var(--btn-hover-weak, rgba(0, 0, 0, 0.04));
}

.history-clear:disabled {
  opacity: 0.4;
  cursor: default;
}

.history-clear:focus-visible {
  outline: 2px solid var(--focus-ring, #005fb8);
  outline-offset: 1px;
}

.history-empty {
  margin: 4px 0 0;
  color: var(--text-secondary, #5c5c5c);
  font-size: 12px;
}

.history-list {
  margin: 0;
  padding: 0;
}

.history-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  scrollbar-width: thin;
}

/* WebKit 内核的窄滚动条，避免默认滚动条在 196px 侧栏里显得笨重 */
.history-list::-webkit-scrollbar {
  width: 6px;
}

.history-list::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background-color: rgba(128, 128, 128, 0.4);
}

.history-entry {
  /* 每条记录整体右对齐，与 Windows 11 计算器历史栏的排布一致 */
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: flex-end;
  width: 100%;
  padding: 2px 6px;
  border: 0;
  border-radius: 4px;
  background-color: transparent;
  color: var(--text-secondary, #5c5c5c);
  /* 按钮默认不继承页面字体，显式继承保证与窗口一致的 Segoe 字形 */
  font-family: inherit;
  font-size: 12px;
  text-align: right;
  cursor: pointer;
}

/* 条目可点击回填结果，悬停给弱底提示可交互 */
.history-entry:hover {
  background-color: var(--btn-hover-weak, rgba(0, 0, 0, 0.04));
}

.history-entry:focus-visible {
  outline: 2px solid var(--focus-ring, #005fb8);
  outline-offset: 1px;
}

.history-entry__result {
  color: var(--text-primary, #1a1a1a);
  font-size: 17px;
  font-weight: 600;
}
</style>
