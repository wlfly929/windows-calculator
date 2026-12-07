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
          <small class="history-entry__expression">{{ item.expression }}</small>
          <strong class="history-entry__result">{{ item.result }}</strong>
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
  padding: 8px;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-title {
  margin: 0;
}

.history-clear {
  border: 0;
  background-color: transparent;
  cursor: pointer;
}

.history-empty,
.history-list {
  margin: 0;
  padding: 0;
}

.history-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-entry {
  /* 每条记录整体右对齐，与 Windows 11 计算器历史栏的排布一致 */
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  width: 100%;
  padding: 4px 0;
  border: 0;
  background-color: transparent;
  text-align: right;
  cursor: pointer;
}
</style>
