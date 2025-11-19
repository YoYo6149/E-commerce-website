import { defineStore } from "pinia";
import { useUserStore } from "./userStore"; // 权限校验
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

export const useOrderStore = defineStore("order", {
  state: () => ({
    orderList: [], 
    orderTotal: 0,
    statsData: { dates: [], amounts: [], counts: [] }, // 统计数据
  }),
  actions: {
    checkAuth() {
      const userStore = useUserStore();
      if (!userStore.token) {
        ElMessage.warning("请先登录再查看订单");
        router.push("/login");
        return false;
      }
      return true;
    },

    // 获取订单列表
        async getOrderList(params) {
            if (!this.checkAuth()) return;
            const res = await getOrderListAPI(params);
            this.orderList = res.data || [];
            this.orderTotal = res.total || 0;
        },

        // 获取订单统计
        async getOrderStats(params) {
            if (!this.checkAuth()) return;
            console.log("趋势图筛选参数：", params);
            const res = await getOrderStatsAPI(params);
            this.statsData = res.data || { dates: [], amounts: [], counts: [] };
        },

        // 导出订单
        async exportOrder(params) {
            if (!this.checkAuth()) return;
            const res = await exportOrderAPI(params);
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `订单列表_${new Date().toLocaleDateString()}.xlsx`;
            a.click();
            URL.revokeObjectURL(url);
        },

        // 确认收货
        async confirmReceipt(orderId) {
            if (!this.checkAuth()) return;
            await confirmReceiptAPI(orderId);
        },

        // 申请退款
        async applyRefund(orderId) {
            if (!this.checkAuth()) return;
            await applyRefundAPI(orderId);
        }
    }
});
