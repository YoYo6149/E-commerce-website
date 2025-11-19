// 模拟不同用户的购物车数据（用用户 ID 区分）
const mockCarts = {
  1: [
    // admin 的购物车
    {
      goodsId: 1,
      name: "Vue 3 实战教程",
      price: 59.9,
      image: "https://picsum.photos/200?1",
      count: 2,
      checked: true,
      stock: 100,
    },
    {
      goodsId: 3,
      name: "Vite 打包优化指南",
      price: 39.9,
      image: "https://picsum.photos/200?3",
      count: 1,
      checked: false,
      stock: 30,
    },
  ],
  2: [
    // user1 的购物车
    {
      goodsId: 2,
      name: "Element Plus 组件库",
      price: 99.9,
      image: "https://picsum.photos/200?2",
      count: 1,
      checked: true,
      stock: 50,
    },
    {
      goodsId: 6,
      name: "Axios 接口封装实战",
      price: 69.9,
      image: "https://picsum.photos/200?6",
      count: 3,
      checked: true,
      stock: 60,
    },
    {
      goodsId: 7,
      name: "ECharts 数据可视化",
      price: 49.9,
      image: "https://picsum.photos/200?7",
      count: 1,
      checked: false,
      stock: 25,
    },
  ],
  3: [
    // test 的购物车
    {},
  ],
};

export default [
  // 1. 获取购物车列表
  {
    url: "/api/cart/list",
    method: "get",
    response: (req) => {
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2]; // 从 Token 解析用户 ID

      if (!userId) return { code: 401, msg: "未登录" };

      const cartList = mockCarts[userId] || [];
      return { code: 200, data: cartList, msg: "请求成功" };
    },
  },

  // 2. 添加商品到购物车
  {
    url: "/api/cart/add",
    method: "post",
    response: (req) => {
      const { goodsId, count = 1 } = req.body;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };
      if (!goodsId) return { code: 400, msg: "商品 ID 不能为空" };

      // 从商品池获取商品信息
      const goods = require("./goods")
        .default[0].response()
        .data.list.find((item) => item.id === Number(goodsId));
      if (!goods) return { code: 404, msg: "商品不存在" };
      if (goods.stock < count) return { code: 400, msg: "库存不足" };

      // 模拟添加购物车逻辑
      const cartList = mockCarts[userId] || [];
      const existItem = cartList.find(
        (item) => item.goodsId === Number(goodsId)
      );

      if (existItem) {
        existItem.count += count;
      } else {
        cartList.push({
          goodsId: goods.id,
          name: goods.name,
          price: goods.price,
          image: goods.image,
          count,
          checked: true,
          stock: goods.stock,
        });
      }

      mockCarts[userId] = cartList; // 更新模拟数据
      return { code: 200, msg: "添加购物车成功" };
    },
  },

  // 3. 更新购物车商品数量
  {
    url: "/api/cart/update-count",
    method: "post",
    response: (req) => {
      const { goodsId, count } = req.body;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };
      if (count < 1) return { code: 400, msg: "数量不能小于 1" };

      const cartList = mockCarts[userId] || [];
      const existItem = cartList.find(
        (item) => item.goodsId === Number(goodsId)
      );

      if (existItem) {
        // 模拟库存校验
        const goods = require("./goods")
          .default[0].response()
          .data.list.find((item) => item.id === Number(goodsId));
        if (count > goods.stock) return { code: 400, msg: "库存不足" };

        existItem.count = count;
        return { code: 200, msg: "数量更新成功" };
      } else {
        return { code: 404, msg: "购物车商品不存在" };
      }
    },
  },

  // 4. 删除购物车商品
  {
    url: "/api/cart/delete",
    method: "delete",
    response: (req) => {
      const { goodsId } = req.query;
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userId = token.split("-")[2];

      if (!userId) return { code: 401, msg: "未登录" };

      let cartList = mockCarts[userId] || [];
      const initialLength = cartList.length;
      cartList = cartList.filter((item) => item.goodsId !== Number(goodsId));

      if (cartList.length < initialLength) {
        mockCarts[userId] = cartList;
        return { code: 200, msg: "删除成功" };
      } else {
        return { code: 404, msg: "购物车商品不存在" };
      }
    },
  },
];
