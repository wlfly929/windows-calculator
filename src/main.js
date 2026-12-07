import { createApp } from 'vue'
import App from './App.vue'
// 全局样式在入口统一引入，保证重置规则先于任何组件样式生效
import './style.css'

createApp(App).mount('#app')
