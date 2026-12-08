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
  /* 内容贴底陈列，输入位数变化时上方空白自然伸缩 */
  justify-content: flex-end;
  gap: 4px;
  min-height: 104px;
  padding: 14px 6px 12px;
  text-align: right;
}

.display-meta {
  /* M 指示灯固定在行首左侧，右侧的算式/数值仍然右对齐；高度固定避免开关记忆时布局跳动 */
  align-self: flex-start;
  height: 16px;
  font-size: 12px;
  color: var(--text-secondary, #5c5c5c);
}

.memory-indicator {
  font-weight: 700;
  letter-spacing: 0.04em;
}

.display-expression,
.display-value {
  /* 超长内容只截断不换行，保证显示屏高度稳定 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.display-expression {
  min-height: 20px;
  font-size: 13px;
  line-height: 20px;
  color: var(--text-secondary, #5c5c5c);
}

.display-value {
  font-family: 'Segoe UI Variable Display', 'Segoe UI', sans-serif;
  /* 窄屏随视口收缩，30px 下限保证 16 位数字仍能完整显示 */
  font-size: clamp(30px, 12vw, 44px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.6px;
  color: var(--text-primary, #1a1a1a);
}
</style>
