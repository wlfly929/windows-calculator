<script setup>
import { computed } from 'vue'

// 模式与主题先以 props 暴露，等状态层接好后由 App 统一下传
const props = defineProps({
  mode: {
    type: String,
    default: '标准'
  },
  theme: {
    type: String,
    default: 'light'
  }
})

const emit = defineEmits(['toggle-history', 'toggle-theme'])

// 读屏文案要跟随当前主题取反，深色下仍提示「切换到深色」会误导使用读屏的用户
const themeActionLabel = computed(() =>
  props.theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'
)
</script>

<template>
  <header class="calc-titlebar">
    <button class="icon-button" type="button" aria-label="打开导航">
      <svg
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
      </svg>
    </button>
    <div class="title-block">
      <span class="title">计算器</span>
      <span class="mode">{{ mode }}</span>
    </div>
    <div class="actions">
      <button
        class="icon-button"
        type="button"
        aria-label="历史记录"
        @click="emit('toggle-history')"
      >
        <svg
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 4.8V8l2.2 1.5" />
        </svg>
      </button>
      <button
        class="icon-button"
        type="button"
        :aria-label="themeActionLabel"
        @click="emit('toggle-theme')"
      >
        <svg
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="2.8" />
          <path
            d="M8 1.6v2M8 12.4v2M1.6 8h2M12.4 8h2M3.6 3.6l1.3 1.3M11.1 11.1l1.3 1.3M12.4 3.6l-1.3 1.3M3.6 12.4l1.3-1.3"
          />
        </svg>
      </button>
    </div>
  </header>
</template>

<style scoped>
.calc-titlebar {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 12px;
}

.icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--calc-icon-radius, 4px);
  background-color: transparent;
  color: var(--calc-icon-color, #1f1f1f);
  cursor: pointer;
}

/* 图标按钮三态与记忆键同档：hover 弱底、active 稍强底、键盘聚焦用强调色描边 */
.icon-button:hover {
  background-color: var(--btn-hover-weak, rgba(0, 0, 0, 0.04));
}

.icon-button:active {
  background-color: var(--btn-hover, #f4f4f4);
}

.icon-button:focus-visible {
  outline: 2px solid var(--focus-ring, #005fb8);
  outline-offset: 1px;
}

.title-block {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.title {
  font-size: 12px;
  font-weight: 600;
  color: var(--calc-text-primary, #1f1f1f);
}

.mode {
  font-size: 12px;
  color: var(--calc-text-secondary, #6b6b6b);
}

.actions {
  display: flex;
  align-items: center;
  margin-left: auto;
}
</style>
