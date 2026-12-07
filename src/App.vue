<script setup>
import CalcTitlebar from './components/CalcTitlebar.vue'
import CalcDisplay from './components/CalcDisplay.vue'
import CalcMemoryRow from './components/CalcMemoryRow.vue'
import CalcKeypad from './components/CalcKeypad.vue'
</script>

<template>
  <main class="stage">
    <section class="calc-window">
      <CalcTitlebar />
      <div class="calc-body">
        <div class="calc-panel">
          <CalcDisplay />
          <CalcMemoryRow />
          <CalcKeypad class="panel-keypad" />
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
