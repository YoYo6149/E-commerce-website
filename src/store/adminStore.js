import { defineStore} from "pinia"; // 导入组合式核心API：ref
import { useUserStore } from "./userStore";
import { ref } from "vue";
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

export const useAdminStore = defineStore("admin", () => {
  const goodsList = ref([]);
  const goodsTotal = ref(0);
  const ordersList = ref([]);
  const ordersTotal = ref(0);
  const usersList = ref([]);
  const usersTotal = ref(0);
  const statsData = ref({
    goodsCount: 0,
    orderCount: 0,
    userCount: 0,
    todayRevenue: 0,
  });

  const checkAuth = () => {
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
  };

  // 商品列表查询
  const getGoodsList = async (params = { page: 1, size: 10 }) => {
    if (!checkAuth()) return; // 直接调用checkAuth，无需this
    const loading = ElLoading.service({ text: "加载商品列表中..." });
    try {
      const res = await getAdminGoodsListAPI(params);
      // 组合式API：给ref状态赋值需加.value
      goodsList.value = res.data?.list || [];
      goodsTotal.value = res.data?.total || 0;
    } catch (error) {
      ElMessage.error("加载商品列表失败");
      goodsList.value = [];
      goodsTotal.value = 0;
      console.error(error);
    } finally {
      loading.close();
    }
  };

  // 新增商品
  const addGoods = async (goodsData) => {
    if (!checkAuth()) return;
    try {
      await addAdminGoodsAPI(goodsData);
      ElMessage.success("商品添加成功");
      getGoodsList({ page: 1, size: 10 }); 
    } catch (error) {
      ElMessage.error("商品添加失败");
      console.error(error);
    }
  };

  // 编辑商品
  const updateGoods = async (goodsData) => {
    if (!checkAuth()) return;
    try {
      await updateAdminGoodsAPI(goodsData);
      ElMessage.success("商品编辑成功");
      getGoodsList({ page: 1, size: 10 });
    } catch (error) {
      ElMessage.error("商品编辑失败");
      console.error(error);
    }
  };

  // 删除商品
  const deleteGoods = async (goodsId) => {
    if (!checkAuth()) return;
    try {
      await ElMessageBox.confirm("确定删除该商品吗？删除后不可恢复！", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "danger",
      });
      await deleteAdminGoodsAPI(goodsId);
      ElMessage.success("商品删除成功");
      getGoodsList({ page: 1, size: 10 });
    } catch (error) {
      // 忽略取消确认的错误
      if (error !== "cancel") {
        ElMessage.error("商品删除失败");
        console.error(error);
      }
    }
  };

  // 订单列表查询
  const getOrdersList = async (params = { page: 1, size: 10 }) => {
    if (!checkAuth()) return;
    const loading = ElLoading.service({ text: "加载订单列表中..." });
    try {
      const res = await getAdminOrdersListAPI(params);
      ordersList.value = res.data?.list || [];
      ordersTotal.value = res.data?.total || 0;
    } catch (error) {
      ElMessage.error("加载订单列表失败");
      ordersList.value = [];
      ordersTotal.value = 0;
      console.error(error);
    } finally {
      loading.close();
    }
  };

  // 更新订单状态
  const updateOrderStatus = async (orderData, refreshParams) => {
    if (!checkAuth()) return;
    try {
      await updateAdminOrderStatusAPI(orderData);
      ElMessage.success("订单状态修改成功");
      const params = refreshParams || { page: 1, size: 10 };
      await getOrdersList(params);
    } catch (error) {
      ElMessage.error("订单状态修改失败");
      console.error(error);
    }
  };

  // 用户列表查询
  const getUsersList = async (params = { page: 1, size: 10 }) => {
    if (!checkAuth()) return;
    const loading = ElLoading.service({ text: "加载用户列表中..." });
    try {
      const res = await getAdminUsersListAPI(params);
      usersList.value = res.data?.list || [];
      usersTotal.value = res.data?.total || 0;
    } catch (error) {
      ElMessage.error("加载用户列表失败");
      usersList.value = [];
      usersTotal.value = 0;
      console.error(error);
    } finally {
      loading.close();
    }
  };

  // 更新用户状态（启用/禁用）
  const updateUserStatus = async (userData, refreshParams) => {
    if (!checkAuth()) return;
    try {
      await updateAdminUserStatusAPI(userData);
      ElMessage.success(userData.status ? "用户启用成功" : "用户禁用成功");
      const params = refreshParams || { page: 1, size: 10 };
      await getUsersList(params);
    } catch (error) {
      ElMessage.error(userData.status ? "用户启用失败" : "用户禁用失败");
      console.error(error);
    }
  };

  // 获取统计数据
  const getAdminStats = async () => {
    if (!checkAuth()) return;
    try {
      const res = await getAdminStatsAPI();
      statsData.value = res.data || {
        goodsCount: 0,
        orderCount: 0,
        userCount: 0,
        todayRevenue: 0,
      };
    } catch (error) {
      ElMessage.error("加载统计数据失败");
      console.error(error);
    }
  };

  // 3. 返回状态和方法（供组件使用）
  return {
    goodsList,
    goodsTotal,
    ordersList,
    ordersTotal,
    usersList,
    usersTotal,
    statsData,
    checkAuth,
    getGoodsList,
    addGoods,
    updateGoods,
    deleteGoods,
    getOrdersList,
    updateOrderStatus,
    getUsersList,
    updateUserStatus,
    getAdminStats,
  };
});
