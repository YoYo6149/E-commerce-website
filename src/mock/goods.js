const mockGoods = [
  {
    id: 1,
    name: "Vue 3 实战教程",
    price: 59.9,
    stock: 100,
    status: 1,
    category: "图书",
    image: "https://picsum.photos/200?1",
    description: "<p>全面讲解 Vue 3 Composition API、Pinia、Vite 核心技术</p>",
  },
  {
    id: 2,
    name: "Element Plus 组件库",
    price: 99.9,
    stock: 50,
    status: 1,
    category: "开发工具",
    image: "https://picsum.photos/200?2",
    description: "<p>Vue 3 生态首选 UI 组件库，企业级开发必备</p>",
  },
  {
    id: 3,
    name: "Vite 打包优化指南",
    price: 39.9,
    stock: 30,
    status: 1,
    category: "图书",
    image: "https://picsum.photos/200?3",
    description: "<p>10 大优化技巧，让打包速度提升 10 倍</p>",
  },
  {
    id: 4,
    name: "Pinia 状态管理实战",
    price: 89.9,
    stock: 75,
    status: 1,
    category: "图书",
    image: "https://picsum.photos/200?4",
    description: "<p>替代 Vuex，更简洁的 Vue 3 状态管理方案</p>",
  },
  {
    id: 5,
    name: "Vue Router 4 路由教程",
    price: 79.9,
    stock: 40,
    status: 0,
    category: "图书",
    image: "https://picsum.photos/200?5",
    description: "<p>Vue 3 路由配置、守卫、动态路由全解析</p>",
  },
  {
    id: 6,
    name: "Axios 接口封装实战",
    price: 69.9,
    stock: 60,
    status: 1,
    category: "开发工具",
    image: "https://picsum.photos/200?6",
    description: "<p>请求拦截、响应拦截、错误处理、接口管理</p>",
  },
  {
    id: 7,
    name: "ECharts 数据可视化",
    price: 49.9,
    stock: 25,
    status: 1,
    category: "开发工具",
    image: "https://picsum.photos/200?7",
    description: "<p>折线图、柱状图、饼图、地图实战案例</p>",
  },
  {
    id: 8,
    name: "Mock.js 模拟数据教程",
    price: 59.9,
    stock: 80,
    status: 1,
    category: "开发工具",
    image: "https://picsum.photos/200?8",
    description: "<p>脱离后端，前端独立开发必备技能</p>",
  },
];

// 模拟商品分类
const mockCategories = [
  { id: 1, name: "图书" },
  { id: 2, name: "开发工具" },
  { id: 3, name: "周边产品" },
];

export default [
  {
    url: "/api/goods/list",
    method: "get",
    response: (req) => {
      const { query = {} } = req || {};
      const { keyword = "", page = 1, size = 10, category = "" } = query;

      const pageNum = Number(page);
      const pageSize = Number(size);

      let filteredGoods = mockGoods.filter((goods) => {
        const matchKeyword =
          goods.name.includes(keyword) || goods.description.includes(keyword);
        const matchCategory = category ? goods.category === category : true;
        return matchKeyword && matchCategory;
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

  // 2. 商品详情
  {
    url: "/api/goods/detail/:id",
    method: "get",
    response: (req = {}) => {
      const { params = {} } = req;
      const { id } = params;

      if (id === undefined) {
        return { code: 400, msg: "缺少商品 ID 参数" };
      }

      const goods = mockGoods.find((item) => item.id === Number(id));

      if (goods) {
        return { code: 200, data: goods, msg: "请求成功" };
      } else {
        return { code: 404, msg: "商品不存在" };
      }
    },
  },

  // 3. 商品分类
  {
    url: "/api/goods/category",
    method: "get",
    response: () => {
      return { code: 200, data: mockCategories, msg: "请求成功" };
    },
  },
];
