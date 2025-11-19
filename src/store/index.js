import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'; // 状态持久化

// 创建Pinia实例
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

export default pinia;