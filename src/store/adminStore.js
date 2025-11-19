import { defineStore } from "pinia";
import { useUserStore } from "./userStore";
import {
  getAdminGoodsListAPI,
  addAdminGoodsAPI,
  updateAdminGoodsAPI,
  deleteAdminGoodsAPI,
  getAdminOrdersListAPI,
  updateAdminOrderStatusAPI,
  getAdminUsersListAPI,
  updateAdminUserStatusAPI,
  getAdminStatsAPI,
} from "@/api/admin";
import { ElMessage, ElMessageBox, ElLoading } from "element-plus";
import router from "@/router";

export const useAdminStore = defineStore("admin", {
  state: () => ({
    // 商品管理
    goodsList: [],
    goodsTotal: 0,
    // 订单管理
    ordersList: [],
    ordersTotal: 0,
    // 用户管理
    usersList: [],
    usersTotal: 0,
    // 统计数据
    statsData: { goodsCount: 0, orderCount: 0, userCount: 0, todayRevenue: 0 },
  }),
  actions: {
    checkAuth() {
      const userStore = useUserStore();
      const { token, userInfo } = userStore;
      if (!token) {
        ElMessage.warning("请先登录");
        router.push("/login");
        return false;
      }
      if (userInfo?.role !== "admin") {
        ElMessage.error("无管理员权限");
        router.push("/");
        return false;
      }
      return true;
    },

    async getGoodsList(params = { page: 1, size: 10 }) {
      if (!this.checkAuth()) return;
      const loading = ElLoading.service({ text: "加载商品列表中..." });
      try {
        const res = await getAdminGoodsListAPI(params);
        this.goodsList = res.data?.list || [];
        this.goodsTotal = res.data?.total || 0;
      } catch (error) {
        ElMessage.error("加载商品列表失败");
        this.goodsList = [];
        this.goodsTotal = 0;
        console.error(error);
      } finally {
        loading.close();
      }
    },
    async addGoods(goodsData) {
      if (!this.checkAuth()) return;
      try {
        await addAdminGoodsAPI(goodsData);
        ElMessage.success("商品添加成功");
        this.getGoodsList({ page: 1, size: 10 });
      } catch (error) {
        ElMessage.error("商品添加失败");
        console.error(error);
      }
    },
    async updateGoods(goodsData) {
      if (!this.checkAuth()) return;
      try {
        await updateAdminGoodsAPI(goodsData);
        ElMessage.success("商品编辑成功");
        this.getGoodsList({ page: 1, size: 10 });
      } catch (error) {
        ElMessage.error("商品编辑失败");
        console.error(error);
      }
    },
    async deleteGoods(goodsId) {
      if (!this.checkAuth()) return;
      try {
        await ElMessageBox.confirm(
          "确定删除该商品吗？删除后不可恢复！",
          "警告",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "danger",
          }
        );
        await deleteAdminGoodsAPI(goodsId);
        ElMessage.success("商品删除成功");
        this.getGoodsList({ page: 1, size: 10 });
      } catch (error) {
        // 忽略取消确认的错误
        if (error !== "cancel") {
          ElMessage.error("商品删除失败");
          console.error(error);
        }
      }
    },

    async getOrdersList(params = { page: 1, size: 10 }) {
      if (!this.checkAuth()) return;
      const loading = ElLoading.service({ text: "加载订单列表中..." });
      try {
        const res = await getAdminOrdersListAPI(params);
        this.ordersList = res.data?.list || [];
        this.ordersTotal = res.data?.total || 0;
      } catch (error) {
        ElMessage.error("加载订单列表失败");
        this.ordersList = [];
        this.ordersTotal = 0;
        console.error(error);
      } finally {
        loading.close();
      }
    },
    async updateOrderStatus(orderData, refreshParams) {
      if (!this.checkAuth()) return;
      try {
        await updateAdminOrderStatusAPI(orderData);
        ElMessage.success("订单状态修改成功");
        const params = refreshParams || {
          page: 1,
          size: 10,
        };
        await this.getOrdersList(params);
      } catch (error) {
        ElMessage.error("订单状态修改失败");
        console.error(error);
      }
    },

    async getUsersList(params = { page: 1, size: 10 }) {
      if (!this.checkAuth()) return;
      const loading = ElLoading.service({ text: "加载用户列表中..." });
      try {
        const res = await getAdminUsersListAPI(params);
        this.usersList = res.data?.list || [];
        this.usersTotal = res.data?.total || 0;
      } catch (error) {
        ElMessage.error("加载用户列表失败");
        this.usersList = [];
        this.usersTotal = 0;
        console.error(error);
      } finally {
        loading.close();
      }
    },

    async updateUserStatus(userData, refreshParams) {
      if (!this.checkAuth()) return;
      try {
        await updateAdminUserStatusAPI(userData);
        ElMessage.success(userData.status ? "用户启用成功" : "用户禁用成功");
        const params = refreshParams || {
          page: 1,
          size: 10,
        };
        await this.getUsersList(params);
      } catch (error) {
        ElMessage.error(userData.status ? "用户启用失败" : "用户禁用失败");
        console.error(error);
      }
    },

    async getAdminStats() {
      if (!this.checkAuth()) return;
      try {
        const res = await getAdminStatsAPI();
        this.statsData = res.data || {
          goodsCount: 0,
          orderCount: 0,
          userCount: 0,
          todayRevenue: 0,
        };
      } catch (error) {
        ElMessage.error("加载统计数据失败");
        console.error(error);
      }
    },
  },
});
