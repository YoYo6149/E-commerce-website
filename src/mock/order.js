// 模拟订单数据（用用户 ID 区分）
const mockOrders = {
  '2': [ // user1 的订单
    { id: 'OD20251117001', userId: '2', username: 'user1', goodsList: [
      { goodsId: 2, name: 'Element Plus 组件库', price: 99.9, count: 1, image: 'https://picsum.photos/200?2' }
    ], totalPrice: 199.9, status: 0, createTime: '2025-11-17 10:30:00', payTime: '', deliverTime: '', receiveTime: '' },
    { id: 'OD20251116002', userId: '2', username: 'user1', goodsList: [
      { goodsId: 6, name: 'Axios 接口封装实战', price: 69.9, count: 3, image: 'https://picsum.photos/200?6' },
      { goodsId: 7, name: 'ECharts 数据可视化', price: 49.9, count: 1, image: 'https://picsum.photos/200?7' }
    ], totalPrice: 359.6, status: 1, createTime: '2025-11-16 15:20:00', payTime: '2025-11-16 15:25:00', deliverTime: '2025-11-16 18:00:00', receiveTime: '' },
    { id: 'OD20251115003', userId: '2', username: 'user1', goodsList: [
      { goodsId: 4, name: 'Pinia 状态管理实战', price: 89.9, count: 2, image: 'https://picsum.photos/200?4' }
    ], totalPrice: 179.8, status: 3, createTime: '2025-11-15 09:10:00', payTime: '2025-11-15 09:15:00', deliverTime: '2025-11-15 14:30:00', receiveTime: '2025-11-16 10:00:00' },
    { id: 'OD20251114004', userId: '2', username: 'user1', goodsList: [
      { goodsId: 8, name: 'Mock.js 模拟数据教程', price: 59.9, count: 1, image: 'https://picsum.photos/200?8' }
    ], totalPrice: 59.9, status: 4, createTime: '2025-11-14 16:40:00', payTime: '2025-11-14 16:45:00', deliverTime: '2025-11-14 19:20:00', receiveTime: '2025-11-15 08:30:00' }
  ],
  '1': [ // admin 的订单
    { id: 'OD20251117005', userId: '1', username: 'admin', goodsList: [
      { goodsId: 1, name: 'Vue 3 实战教程', price: 59.9, count: 2, image: 'https://picsum.photos/200?1' }
    ], totalPrice: 199.8, status: 2, createTime: '2025-11-17 11:00:00', payTime: '2025-11-17 11:05:00', deliverTime: '2025-11-17 13:30:00', receiveTime: '' }
  ]
};

// 订单状态映射
const orderStatusMap = {
  0: '待支付',
  1: '待发货',
  2: '待收货',
  3: '已完成',
  4: '已退款'
};

export default [
  {
    url: "/api/order/create",
    method: "post",
    response: (req) => {
      const { body = {} } = req || {};
      const { goodsList, totalPrice } = body;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };
      if (!goodsList || goodsList.length === 0)
        return { code: 400, msg: "请选择商品" };

      // 生成订单ID
      const orderId = "ORD" + Date.now() + Math.floor(Math.random() * 1000);
      const newOrder = {
        orderId,
        userId,
        goodsList,
        totalPrice,
        status: 0, 
        createTime: new Date().toLocaleString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        address: {
          name: "默认收货人",
          phone: "13800138000",
          province: "广东省",
          city: "深圳市",
          district: "南山区",
          detail: "科技园路1号",
        },
      };

      // 保存订单
      if (!mockOrders[userId]) {
        mockOrders[userId] = [];
      }
      mockOrders[userId].push({
        ...newOrder,
        id: newOrder.orderId, // 统一订单 ID 字段为 id
        username: userId === "1" ? "admin" : "user1", // 补充用户名
        payTime: "", 
        deliverTime: "",
        receiveTime: "",
      });

      return {
        code: 200,
        msg: "订单创建成功",
        data: { orderId: newOrder.orderId }, // 返回订单 ID
      };
    },
  },
  // 1. 订单列表
  {
    url: "/api/order/list",
    method: "get",
    response: (req) => {
      const { page = 1, size = 10, status = "" } = req.query;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };

      // 获取当前用户的订单
      let userOrders = mockOrders[userId] || [];

      // 状态筛选
      if (status !== "") {
        userOrders = userOrders.filter(
          (order) => order.status === Number(status)
        );
      }

      // 分页逻辑
      const total = userOrders.length;
      const pageNum = Number(page);
      const pageSize = Number(size);
      const list = userOrders.slice(
        (pageNum - 1) * pageSize,
        pageNum * pageSize
      );

      // 补充状态文本
      const formattedList = list.map((order) => ({
        ...order,
        statusText: orderStatusMap[order.status]||"未知状态",
      }));

      return {
        code: 200,
        data: formattedList,
        total,
        msg: "请求成功",
      };
    },
  },

  // 2. 订单统计
  {
    url: "/api/order/stats",
    method: "get",
    response: (req) => {
      const { type = "week", status = "" } = req.query;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };
      let userOrders = mockOrders[userId] || [];
      if (status !== "") {
        userOrders = userOrders.filter(
          (order) => order.status === Number(status)
        );
      }
      // 模拟统计数据
      let dates = [];
      let amounts = [];
      let counts = [];

      // 模拟近7天/30天日期
      const now = new Date();
      if (type === "week") {
        dates = Array.from({ length: 7 }, (_, i) => {
          const date = new Date(now);
          date.setDate(now.getDate() - 6 + i);
          return date.getMonth() + 1 + "月" + date.getDate() + "日";
        });
      } else if (type === "month") {
        dates = Array.from({ length: 30 }, (_, i) => {
          const date = new Date(now);
          date.setDate(now.getDate() - 29 + i);
          return date.getMonth() + 1 + "月" + date.getDate() + "日";
        });
      }

      // 4. 按日期统计订单数量和金额
      amounts = dates.map((date) => {
        const dayOrders = userOrders.filter((order) => {
          // 匹配订单创建日期的“月-日”与当前日期
          const orderDate = new Date(order.createTime);
          return (
            orderDate.getMonth() + 1 + "月" + orderDate.getDate() + "日" ===
            date
          );
        });
        // 统计当日金额总和
        return dayOrders
          .reduce((sum, item) => sum + Number(item.totalPrice), 0)
          .toFixed(2);
      });

      counts = dates.map((date) => {
        const dayOrders = userOrders.filter((order) => {
          const orderDate = new Date(order.createTime);
          return (
            orderDate.getMonth() + 1 + "月" + orderDate.getDate() + "日" ===
            date
          );
        });
        // 统计当日订单数量
        return dayOrders.length;
      });

       return {
         code: 200,
         data: { dates, amounts, counts },
         msg: "请求成功",
       };
    },
  },

  // 3. 导出订单
  {
    url: "/api/order/export",
    method: "get",
    response: (req) => {
      const token = req.headers.authorization?.split(" ")[1] || "";
      if (!token) return { code: 401, msg: "未登录" };

      // 模拟 Excel 文件
      const blob = new Blob(
        [
          "订单ID,用户名,总金额,状态,创建时间\nOD20251117001,user1,199.9,待支付,2025-11-17 10:30:00\nOD20251116002,user1,359.6,待发货,2025-11-16 15:20:00",
        ],
        { type: "application/vnd.ms-excel" }
      );

      return {
        code: 200,
        data: blob,
        msg: "导出成功",
      };
    },
  },

  // 4. 确认收货
  {
    url: "/api/order/confirm",
    method: "post",
    response: (req) => {
      const { orderId } = req.body;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };

      const userOrders = mockOrders[userId] || [];
      const order = userOrders.find((item) => item.id === orderId);

      if (order) {
        if (order.status === 2) {
          // 只有待收货状态能确认收货
          order.status = 3;
          order.receiveTime = new Date().toLocaleString("zh-CN", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          return { code: 200, msg: "确认收货成功" };
        } else {
          return { code: 400, msg: "只有待收货订单能确认收货" };
        }
      } else {
        return { code: 404, msg: "订单不存在" };
      }
    },
  },

  // 5. 申请退款
  {
    url: "/api/order/refund",
    method: "post",
    response: (req) => {
      const { orderId } = req.body;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };

      const userOrders = mockOrders[userId] || [];
      const order = userOrders.find((item) => item.id === orderId);

      if (order) {
        if ([1, 2].includes(order.status)) {
          // 待发货、待收货状态能申请退款
          order.status = 4;
          return { code: 200, msg: "申请退款成功" };
        } else {
          return { code: 400, msg: "只有待发货、待收货订单能申请退款" };
        }
      } else {
        return { code: 404, msg: "订单不存在" };
      }
    },
  },
];