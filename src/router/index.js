import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "@/store/userStore";
import { cancelAllRequests } from "@/utils/request";
import { ElMessage } from "element-plus";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 公共路由
    {
      path: "/login",
      name: "Login",
      component: () => import("@/views/user/Login.vue"),
      meta: { requiresAuth: false },
    },
    {
      path: "/404",
      name: "NotFound",
      component: () => import("@/views/NotFound.vue"),
    },

    // 用户端路由
    {
      path: "/",
      name: "UserLayout",
      component: () => import("@/views/user/UserLayout.vue"),
      children: [
        {
          path: "",
          name: "Home",
          component: () => import("@/views/user/Home.vue"),
          meta: { requiresAuth: false },
        },
        {
          path: "goods/:id",
          name: "GoodsDetail",
          component: () => import("@/views/user/GoodsDetail.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "cart",
          name: "Cart",
          component: () => import("@/views/user/Cart.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "order",
          name: "Order",
          component: () => import("@/views/user/Order.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "/order/confirm",
          name: "Confirm",
          component: () => import("@/views/user/Confirm.vue"),
          meta: { requiresAuth: true },
        },
        // 订单提交成功页
        {
          path: "/order/success",
          name: "OrderSuccess",
          component: () => import("@/views/user/OrderSuccess.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "user-center",
          name: "UserCenter",
          component: () => import("@/views/user/UserCenter.vue"),
          meta: { requiresAuth: true },
        },
      ],
    },

    // 管理员端路由
    {
      path: "/admin",
      name: "AdminLayout",
      component: () => import("@/views/admin/AdminLayout.vue"),
      meta: { requiresAdmin: true },
      children: [
        {
          path: "home",
          name: "AdminHome",
          component: () => import("@/views/admin/AdminHome.vue"),
          meta: { requiresAuth: true, requiresAdmin: true },
        },
        {
          path: "goods",
          name: "AdminGoods",
          component: () => import("@/views/admin/AdminGoods.vue"),
        },
        {
          path: "orders",
          name: "AdminOrders",
          component: () => import("@/views/admin/AdminOrders.vue"),
        },
        {
          path: "users",
          name: "AdminUsers",
          component: () => import("@/views/admin/AdminUsers.vue"),
        },
      ],
    },

    // 重定向到404
    { path: "/:pathMatch(.*)*", redirect: "/404" },
  ],
});

// 路由守卫：权限控制
router.beforeEach((to, from, next) => {
  cancelAllRequests();
  const userStore = useUserStore();
  const { token, userInfo } = userStore;
  const safeUserInfo = userInfo || { role: "user" };

  if (to.path === "/login" && token) {
    const targetPath = safeUserInfo.role === "admin" ? "/admin/home" : "/";
    next(targetPath);
    ElMessage.success(
      `已登录，跳转到${safeUserInfo.role === "admin" ? "管理员首页" : "首页"}`
    );
    return;
  }

  // 4. 需要登录的路由
  const requiresAuth = to.matched.some((route) => route.meta.requiresAuth);
  if (requiresAuth && !token) {
    ElMessage.warning("请先登录");
    next("/login");
    return;
  }

  // 5. 管理员路由
  const requiresAdmin = to.matched.some((route) => route.meta.requiresAdmin);
  if (requiresAdmin && safeUserInfo.role !== "admin") {
    ElMessage.error("无管理员权限，禁止访问");
    next("/");
    return;
  }

  next();
});

export default router;
