<script setup>
// 本轮只搭窗口骨架，三个分区先以占位块呈现，功能留到后续轮次接入
</script>

<template>
  <main class="stage">
    <section class="calc-window">
      <header class="window-bar">计算器</header>
      <div class="calc-body">
        <div class="calc-panel">
          <div class="placeholder display" data-role="display">显示屏</div>
          <div class="placeholder memory-row" data-role="memory">记忆键行</div>
          <div class="placeholder keypad" data-role="keypad">
            <span class="keypad__label">键位区</span>
          </div>
        </div>
        <aside class="panel-history" data-role="history">历史记录</aside>
      </div>
    </section>
  </main>
</template>

<style scoped>
.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 24px;
}

.calc-window {
  width: 348px;
  border-radius: var(--calc-window-radius, 8px);
  background-color: var(--calc-window-bg, #f3f3f3);
  box-shadow: var(--calc-window-shadow, 0 8px 24px rgba(0, 0, 0, 0.18));
  /* 裁掉子元素直角，保证标题栏顶边与窗口圆角贴合 */
  overflow: hidden;
}

.window-bar {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 600;
}

.calc-body {
  display: flex;
}

.calc-panel {
  /* 吃掉剩余宽度，让历史栏始终贴住窗口右边缘 */
  flex: 1;
  /* 配合 grid 键位区，防止内容把窗口宽度撑破 */
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 8px 8px;
}

.placeholder {
  border: 1px dashed var(--calc-placeholder-border, #d2d2d2);
  border-radius: var(--calc-placeholder-radius, 4px);
  color: var(--calc-placeholder-text, #8a8a8a);
  font-size: 12px;
}

.display {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 112px;
}

.memory-row {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
}

.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.keypad__label {
  /* 占位文字横跨四列居中，等键位真正铺进来再移除 */
  grid-column: 1 / -1;
  justify-self: center;
  align-self: center;
}

.panel-history {
  flex: 0 0 190px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-left: 1px solid var(--calc-divider, #e5e5e5);
  color: var(--calc-placeholder-text, #8a8a8a);
  font-size: 12px;
}
</style>
