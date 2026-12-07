<script setup>
// 布局阶段只做占位壳，计算器结构在后续轮次再引入
</script>

<template>
  <main class="app-shell">
    <h1 class="app-shell__title">计算器</h1>
    <p class="app-shell__hint">布局阶段骨架</p>
  </main>
</template>

<style scoped>
.app-shell {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.app-shell__title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.app-shell__hint {
  margin: 0;
  font-size: 14px;
  color: #6b6b6b;
}
</style>
