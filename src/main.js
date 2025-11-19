import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import pinia from "./store";
import { lazyDirective } from "@/directives/lazy";
import "element-plus/dist/index.css";
import "vue-virtual-scroller/dist/vue-virtual-scroller.css";
import "@/assets/css/global.css";

const app = createApp(App);
app.use(pinia);
app.use(router);
app.directive("lazy", lazyDirective);

app.mount("#app");
