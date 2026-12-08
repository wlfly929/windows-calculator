<script setup>
import { ref } from 'vue'
import CalcTitlebar from './components/CalcTitlebar.vue'
import CalcDisplay from './components/CalcDisplay.vue'
import CalcMemoryRow from './components/CalcMemoryRow.vue'
import CalcKeypad from './components/CalcKeypad.vue'
import CalcHistory from './components/CalcHistory.vue'
import { useCalculator } from './composables/useCalculator.js'
import { useKeyboard } from './composables/useKeyboard.js'

const {
  value,
  expression,
  memoryFlag,
  activeOp,
  historyItems,
  press,
  pressMemory,
  clearHistory,
  recallHistory
} = useCalculator()
useKeyboard(press)

// 主题与历史栏展开与否属于纯视图状态，不进入计算状态机
const theme = ref('light')
const historyOpen = ref(false)

// 主题目前只切换标识，具体配色由下一阶段的 CSS 变量承接
function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}

function toggleHistory() {
  historyOpen.value = !historyOpen.value
}
</script>

<template>
  <main class="stage">
    <section class="calc-window" :class="`is-${theme}`">
      <CalcTitlebar
        :theme="theme"
        @toggle-history="toggleHistory"
        @toggle-theme="toggleTheme"
      />
      <div class="calc-body">
        <div class="calc-panel">
          <CalcDisplay :expression="expression" :value="value" :memory-flag="memoryFlag" />
          <CalcMemoryRow @memory="pressMemory" />
          <CalcKeypad class="panel-keypad" :active-op="activeOp" @command="press" />
        </div>
        <CalcHistory
          v-if="historyOpen"
          class="panel-history"
          :items="historyItems"
          @clear="clearHistory"
          @select="recallHistory"
        />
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
  /* 定位上下文：窄屏时历史侧栏改为绝对定位抽屉，需要以窗口为参照 */
  position: relative;
  width: 356px;
  /* 容器比 356px 窄时（窄屏）跟随父级收缩，避免横向溢出 */
  max-width: 100%;
  border: 1px solid var(--win-border, rgba(0, 0, 0, 0.06));
  border-radius: 8px;
  /* 主题变量由 .calc-window.is-light / is-dark 提供，兜底值保证变量缺失时仍可读 */
  background-color: var(--win-bg, #f3f3f3);
  box-shadow: var(--win-shadow, 0 16px 40px rgba(0, 0, 0, 0.18));
  /* 主题切换时只让背景与描边平滑过渡，避免整窗动画 */
  transition: background-color 160ms ease, border-color 160ms ease;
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
  gap: 6px;
  padding: 0 6px 6px;
}

.panel-history {
  /* 宽度与分隔线属于窗口级布局，组件内部只管自己的结构与间距 */
  flex: 0 0 196px;
  padding: 8px;
  border-left: 1px solid var(--panel-border, rgba(0, 0, 0, 0.07));
}

@media (max-width: 420px) {
  .stage {
    padding: 12px;
  }

  .calc-window {
    width: 100%;
  }

  /* 手机宽度才没空间并排，历史栏改为盖在面板上的抽屉，仍由标题栏按钮开关 */
  .panel-history {
    position: absolute;
    top: 44px;
    right: 0;
    bottom: 0;
    width: 216px;
    background-color: var(--win-bg, #f3f3f3);
    box-shadow: -8px 0 24px rgba(0, 0, 0, 0.18);
    z-index: 2;
  }
}
</style>
