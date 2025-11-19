import { request } from "@/utils/request";

// 创建订单
export const createOrderAPI = (orderData) => {
  return request.post('/order/create', orderData);
};
// 订单列表
export const getOrderListAPI = (params) => {
  return request.get("/order/list", {params}); 
};

// 订单统计
export const getOrderStatsAPI = (params) => {
  return request.get("/order/stats", params); 
};

// 导出订单
export const exportOrderAPI = (params) => {
  return request.get("/order/export", params, {
    responseType: "blob", 
  });
};

// 确认收货
export const confirmReceiptAPI = (orderId) => {
  return request.post("/order/confirm", { orderId });
};

// 申请退款
export const applyRefundAPI = (orderId) => {
  return request.post("/order/refund", { orderId });
};
