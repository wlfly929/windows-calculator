<script setup>
// 显示屏只做展示，算式与数值由父级下传，格式化逻辑留在 core 层，避免组件内出现运算语义
defineProps({
  expression: {
    type: String,
    default: ''
  },
  value: {
    type: String,
    default: '0'
  },
  memoryFlag: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div class="display">
    <div class="display-meta">
      <span v-if="memoryFlag" class="memory-indicator">M</span>
    </div>
    <div class="display-expression">{{ expression }}</div>
    <div class="display-value">{{ value }}</div>
  </div>
</template>

<style scoped>
.display {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 112px;
  text-align: right;
}

.display-meta {
  /* M 指示灯固定在行首左侧，右侧的算式/数值仍然右对齐 */
  align-self: flex-start;
}

.display-expression,
.display-value {
  /* 超长内容只截断不换行，保证显示屏高度稳定 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
