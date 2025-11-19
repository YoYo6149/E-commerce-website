export default [
  {
    url: "/api/user/login",
    method: "post",
    response: (req) => {
      const { username, password } = req.body;
      const validUsers = [
        {
          id: "1",
          username: "admin",
          password: "123456",
          role: "admin",
          avatar: "https://picsum.photos/100?admin",
          phone: "13800138000",
          email: "admin@shop.com",
          address: "北京市朝阳区",
        },
        {
          id: "2",
          username: "user1",
          password: "123456",
          role: "user",
          avatar: "https://picsum.photos/100?user1",
          phone: "13900139000",
          email: "user1@shop.com",
          address: "上海市浦东新区",
        },
        {
          id: "3",
          username: "test",
          password: "666666",
          role: "user",
          avatar: "https://picsum.photos/100?test",
          phone: "13700137000",
          email: "test@shop.com",
          address: "广州市天河区",
        },
      ];

      const user = validUsers.find(
        (u) => u.username === username && u.password === password
      );
      if (user) {
        return {
          code: 200,
          data: {
            token: `mock-token-${user.id}`, 
            userInfo: {
              id: user.id,
              username: user.username,
              avatar: user.avatar,
              role: user.role,
            },
          },
          msg: "登录成功",
        };
      } else {
        return { code: 400, msg: "用户名或密码错误" };
      }
    },
  },

  {
    url: "/api/user/info",
    method: "get",
    response: (req) => {
      const token = req.headers.authorization?.split(" ")[1] || "";
      const userMap = {
        "mock-token-1": {
          id: "1",
          username: "admin",
          avatar: "https://picsum.photos/100?admin",
          role: "admin",
          phone: "13800138000",
          email: "admin@shop.com",
          address: "北京市朝阳区",
        },
        "mock-token-2": {
          id: "2",
          username: "user1",
          avatar: "https://picsum.photos/100?user1",
          role: "user",
          phone: "13900139000",
          email: "user1@shop.com",
          address: "上海市浦东新区",
        },
        "mock-token-3": {
          id: "3",
          username: "test",
          avatar: "https://picsum.photos/100?test",
          role: "user",
          phone: "13700137000",
          email: "test@shop.com",
          address: "广州市天河区",
        },
      };

      const user = userMap[token];
      if (user) {
        return { code: 200, data: user, msg: "请求成功" };
      } else {
        return { code: 401, msg: "未登录或 Token 失效" };
      }
    },
  },

  // 3. 修改个人信息
  {
    url: "/api/user/update",
    method: "post",
    response: (req) => {
      const { phone, email, address, avatar } = req.body;
      const token = req.headers.authorization?.split(" ")[1] || "";

      if (!token) return { code: 401, msg: "未登录" };

      return {
        code: 200,
        data: {
          id: token.split("-")[2],
          username: token.includes("1") ? "admin" : "user1",
          avatar:
            avatar ||
            `https://picsum.photos/100?${
              token.includes("1") ? "admin" : "user1"
            }`,
          role: token.includes("1") ? "admin" : "user",
          phone,
          email,
          address,
        },
        msg: "信息修改成功",
      };
    },
  },

  // 4. 上传头像
  {
    url: "/api/user/upload/avatar",
    method: "post",
    response: () => {
      return {
        code: 200,
        data: { url: `https://picsum.photos/100?random=${Math.random()}` },
        msg: "头像上传成功",
      };
    },
  },
];
