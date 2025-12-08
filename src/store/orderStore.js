import { defineStore} from "pinia"; 
import { useUserStore } from "./userStore";
import { ref } from "vue";
import {
  getOrderListAPI,
  getOrderStatsAPI,
  exportOrderAPI,
  confirmReceiptAPI,
  applyRefundAPI,
} from "@/api/order";
import { ElMessage, ElMessageBox, ElLoading } from "element-plus";
import { format } from "@/utils/format";
import router from "@/router";

export const useOrderStore = defineStore("order", () => {
  const orderList = ref([]); // 订单列表
  const orderTotal = ref(0); // 订单总数
  const statsData = ref({ dates: [], amounts: [], counts: [] }); // 订单统计数据

  // 权限校验（无需this，直接调用其他Store）
  const checkAuth = () => {
    const userStore = useUserStore();
    if (!userStore.token) {
      ElMessage.warning("请先登录再查看订单");
      router.push("/login");
      return false;
    }
    return true;
  };

  // 获取订单列表
  const getOrderList = async (params) => {
    if (!checkAuth()) return;
    try {
      const res = await getOrderListAPI(params);
      orderList.value = res.data || [];
      orderTotal.value = res.total || 0;
    } catch (error) {
      ElMessage.error("加载订单列表失败");
      orderList.value = [];
      orderTotal.value = 0;
      console.error(error);
    }
  };

  // 获取订单统计（趋势图数据）
  const getOrderStats = async (params) => {
    if (!checkAuth()) return;
    console.log("趋势图筛选参数：", params);
    try {
      const res = await getOrderStatsAPI(params);
      statsData.value = res.data || { dates: [], amounts: [], counts: [] };
    } catch (error) {
      ElMessage.error("加载订单统计数据失败");
      statsData.value = { dates: [], amounts: [], counts: [] };
      console.error(error);
    }
  };

  // 导出订单（Excel文件）
  const exportOrder = async (params) => {
    if (!checkAuth()) return;
    const loading = ElLoading.service({ text: "导出订单中..." });
    try {
      const res = await exportOrderAPI(params);
      // 创建下载链接并触发下载
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `订单列表_${new Date().toLocaleDateString()}.xlsx`;
      a.click();
      URL.revokeObjectURL(url); // 释放URL对象，避免内存泄漏
      ElMessage.success("订单导出成功");
    } catch (error) {
      ElMessage.error("订单导出失败");
      console.error(error);
    } finally {
      loading.close();
    }
  };

  // 确认收货
  const confirmReceipt = async (orderId) => {
    if (!checkAuth()) return;
    try {
      await ElMessageBox.confirm("确定已收到商品吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "info",
      });
      await confirmReceiptAPI(orderId);
      ElMessage.success("确认收货成功");
      // 重新加载订单列表，更新订单状态
      await getOrderList();
    } catch (error) {
      if (error !== "cancel") {
        ElMessage.error("确认收货失败");
        console.error(error);
      }
    }
  };

  // 申请退款
  const applyRefund = async (orderId) => {
    if (!checkAuth()) return;
    try {
      await ElMessageBox.confirm("确定申请退款吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      });
      await applyRefundAPI(orderId);
      ElMessage.success("退款申请提交成功");
      // 重新加载订单列表，更新订单状态
      await getOrderList();
    } catch (error) {
      if (error !== "cancel") {
        ElMessage.error("退款申请提交失败");
        console.error(error);
      }
    }
  };

  // 3. 返回状态和方法（供组件使用）
  return {
    orderList,
    orderTotal,
    statsData,
    checkAuth,
    getOrderList,
    getOrderStats,
    exportOrder,
    confirmReceipt,
    applyRefund,
  };
});
