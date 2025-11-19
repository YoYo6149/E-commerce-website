const mockGoods = require("./goods").default[0].response({ query: {} }).data
  .list;
const mockOrders = [
  ...(require("./order").default[0].response({
    headers: { authorization: "Bearer mock-token-1" },
    query: {},
  }).data || []),
  ...(require("./order").default[0].response({
    headers: { authorization: "Bearer mock-token-2" },
    query: {},
  }).data || []),
];
const mockUsers = [
  {
    id: "1",
    username: "admin",
    role: "admin",
    status: 1,
    phone: "13800138000",
    email: "admin@shop.com",
    createTime: "2025-06-01 00:00:00",
  },
  {
    id: "2",
    username: "user1",
    role: "user",
    status: 1,
    phone: "13900139000",
    email: "user1@shop.com",
    createTime: "2025-07-05 10:30:00",
  },
  {
    id: "3",
    username: "test",
    role: "user",
    status: 0,
    phone: "13700137000",
    email: "test@shop.com",
    createTime: "2025-08-10 15:20:00",
  },
  {
    id: "4",
    username: "user2",
    role: "user",
    status: 1,
    phone: "13600136000",
    email: "user2@shop.com",
    createTime: "2025-09-15 09:10:00",
  },
  {
    id: "5",
    username: "user3",
    role: "user",
    status: 1,
    phone: "13500135000",
    email: "user3@shop.com",
    createTime: "2025-10-20 16:40:00",
  },
];

export default [
  // 管理员商品管理
  {
    url: "/api/admin/goods/list",
    method: "get",
    response: (req) => {
      const { keyword = "", page = 1, size = 10, status = "" } = req.query;
      const pageNum = Number(page);
      const pageSize = Number(size);

      // 筛选逻辑
      let filteredGoods = mockGoods.filter((goods) => {
        const matchKeyword =
          goods.name.includes(keyword) || goods.description.includes(keyword);
        const matchStatus =
          status !== "" ? goods.status === Number(status) : true;
        return matchKeyword && matchStatus;
      });

      // 分页逻辑
      const total = filteredGoods.length;
      const list = filteredGoods.slice(
        (pageNum - 1) * pageSize,
        pageNum * pageSize
      );

      return {
        code: 200,
        data: { list, total },
        msg: "请求成功",
      };
    },
  },

  // 2. 添加商品
  {
    url: "/api/admin/goods/add",
    method: "post",
    response: (req) => {
      const {
        name,
        price,
        stock,
        category,
        image,
        description,
        status = 1,
      } = req.body;

      if (!name || !price || !stock)
        return { code: 400, msg: "商品名称、价格、库存不能为空" };

      const newGoods = {
        id: mockGoods.length + 1,
        name,
        price: Number(price),
        stock: Number(stock),
        category,
        image: image || `https://picsum.photos/200?${mockGoods.length + 1}`,
        description: description || "",
        status: Number(status),
      };

      mockGoods.push(newGoods); // 更新商品池
      return { code: 200, msg: "商品添加成功" };
    },
  },

  // 3. 编辑商品
  {
    url: "/api/admin/goods/update",
    method: "put",
    response: (req) => {
      const { id, name, price, stock, category, image, description, status } =
        req.body;

      if (!id) return { code: 400, msg: "商品 ID 不能为空" };

      const goodsIndex = mockGoods.findIndex((item) => item.id === Number(id));
      if (goodsIndex === -1) return { code: 404, msg: "商品不存在" };

      // 模拟更新商品
      mockGoods[goodsIndex] = {
        ...mockGoods[goodsIndex],
        name: name || mockGoods[goodsIndex].name,
        price: price ? Number(price) : mockGoods[goodsIndex].price,
        stock: stock ? Number(stock) : mockGoods[goodsIndex].stock,
        category: category || mockGoods[goodsIndex].category,
        image: image || mockGoods[goodsIndex].image,
        description: description || mockGoods[goodsIndex].description,
        status:
          status !== undefined ? Number(status) : mockGoods[goodsIndex].status,
      };

      return { code: 200, msg: "商品编辑成功" };
    },
  },

  // 4. 删除商品
  {
    url: "/api/admin/goods/delete",
    method: "delete",
    response: (req) => {
      const { goodsId } = req.query;

      if (!goodsId) return { code: 400, msg: "商品 ID 不能为空" };

      const initialLength = mockGoods.length;
      const filteredGoods = mockGoods.filter(
        (item) => item.id !== Number(goodsId)
      );

      if (filteredGoods.length < initialLength) {
        mockGoods.length = 0;
        mockGoods.push(...filteredGoods); // 更新商品池
        return { code: 200, msg: "商品删除成功" };
      } else {
        return { code: 404, msg: "商品不存在" };
      }
    },
  },

  // 管理员订单管理
  {
    url: "/api/admin/orders/list",
    method: "get",
    response: (req) => {
      const { page = 1, size = 10, status = "", username = "" } = req.query;
      const pageNum = Number(page);
      const pageSize = Number(size);

      // 筛选逻辑
      let filteredOrders = mockOrders.filter((order) => {
        const matchStatus =
          status !== "" ? order.status === Number(status) : true;
        const matchUsername = username
          ? order.username.includes(username)
          : true;
        return matchStatus && matchUsername;
      });

      // 分页逻辑
      const total = filteredOrders.length;
      const list = filteredOrders.slice(
        (pageNum - 1) * pageSize,
        pageNum * pageSize
      );

      // 补充状态文本
      const orderStatusMap = {
        0: "待支付",
        1: "待发货",
        2: "待收货",
        3: "已完成",
        4: "已退款",
      };
      const formattedList = list.map((order) => ({
        ...order,
        statusText: orderStatusMap[order.status],
      }));

      return {
        code: 200,
        data: { list: formattedList, total },
        msg: "请求成功",
      };
    },
  },

  // 2. 修改订单状态
  {
    url: "/api/admin/orders/update-status",
    method: "post",
    response: (req) => {
      const { orderId, status } = req.body;

      if (!orderId || status === undefined)
        return { code: 400, msg: "订单 ID 和状态不能为空" };

      const orderIndex = mockOrders.findIndex((item) => item.id === orderId);
      if (orderIndex === -1) return { code: 404, msg: "订单不存在" };

      // 模拟更新订单状态
      const validStatusFlow = {
        0: [1, 4],
        1: [2, 4],
        2: [3, 4], 
        3: [], 
        4: [],
      };

      const currentStatus = mockOrders[orderIndex].status;
      if (validStatusFlow[currentStatus].includes(Number(status))) {
        mockOrders[orderIndex].status = Number(status);

        // 补充时间字段
        const now = new Date().toLocaleString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
        if (status === 1) mockOrders[orderIndex].payTime = now;
        if (status === 2) mockOrders[orderIndex].deliverTime = now;
        if (status === 3) mockOrders[orderIndex].receiveTime = now;

        return { code: 200, msg: "订单状态修改成功" };
      } else {
        return { code: 400, msg: "无效的状态流转" };
      }
    },
  },

  // 管理员用户管理
  {
    url: "/api/admin/users/list",
    method: "get",
    response: (req = {}) => {
      const { query = {} } = req;
      const { page = 1, size = 10, status = "", keyword = "" } = query;
      const pageNum = Number(page);
      const pageSize = Number(size);
      const search = String(keyword).trim();

      // 筛选逻辑
      let filteredUsers = mockUsers.filter((user) => {
        const matchStatus =
          status !== "" ? user.status === Number(status) : true;
        const matchKeyword = search
          ? user.username.includes(search) ||
            user.phone.includes(search) ||
            user.email.includes(search)
          : true;
        return matchStatus && matchKeyword;
      });

      // 分页逻辑
      const total = filteredUsers.length;
      const list = filteredUsers.slice(
        (pageNum - 1) * pageSize,
        pageNum * pageSize
      );

      return {
        code: 200,
        data: { list, total },
        msg: "请求成功",
      };
    },
  },

  // 2. 禁用/启用用户
  {
    url: "/api/admin/users/update-status",
    method: "post",
    response: (req) => {
      const { id, status } = req.body;

      if (!id || status === undefined)
        return { code: 400, msg: "用户 ID 和状态不能为空" };
      if (id === "1") return { code: 403, msg: "管理员账号不能禁用" };

      const userIndex = mockUsers.findIndex((item) => item.id === id);
      if (userIndex === -1) return { code: 404, msg: "用户不存在" };

      // 模拟更新用户状态
      mockUsers[userIndex].status = Number(status);
      return { code: 200, msg: status ? "用户启用成功" : "用户禁用成功" };
    },
  },

  // 管理员统计数据
  // 获取统计数据
  {
    url: "/api/admin/stats",
    method: "get",
    response: () => {
      // 模拟统计数据
      const goodsCount = mockGoods.length;
      const orderCount = mockOrders.length;
      const userCount = mockUsers.filter(
        (u) => u.role === "user" && u.status === 1
      ).length;
      const todayRevenue = mockOrders
        .filter((order) =>
          order.createTime.includes(
            new Date().toLocaleDateString().replace(/\//g, "-")
          )
        )
        .reduce((sum, order) => sum + order.totalPrice, 0);

      return {
        code: 200,
        data: { goodsCount, orderCount, userCount, todayRevenue },
        msg: "请求成功",
      };
    },
  },
];
