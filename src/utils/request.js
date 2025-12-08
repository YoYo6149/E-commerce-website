import axios from "axios";
import { ElMessage, ElMessageBox } from "element-plus";
import router from "@/router";

// 全局变量 __axiosCancelTokens__ 未定义则初始化为空数组，
// 用于存储所有请求的取消令牌
// 取消令牌是由 axios 提供的一种机制，用于在请求发送后但响应返回前，主动中止（取消）该请求。
// axios 的 CancelToken 允许我们在特定场景下（如路由跳转、组件卸载等）撤销还未完成的请求，
// 防止出现数据错乱、内存泄漏或无效的错误提示。
if (!window.__axiosCancelTokens__) {
  window.__axiosCancelTokens__ = [];
}

// 创建 service 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 5000,
  headers: { "Content-Type": "application/json" },
});

export const cancelAllRequests = () => {
  if (window.__axiosCancelTokens__.length > 0) {
    // 遍历所有取消令牌，执行取消
    window.__axiosCancelTokens__.forEach((source) => {
      //取消方法
      source.cancel("路由切换/组件卸载，取消请求");
    });
    // 清空数组（避免重复取消）
    window.__axiosCancelTokens__ = [];
  }
};

// 请求拦截
service.interceptors.request.use(
  (config) => {
    // 用于获取 sessionStorage 中保存的用户信息
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    // token 是服务端进行身份验证和授权的凭证
    // 前端在每次请求时加到请求头（如 Authorization）中，后端通过校验 token 判断用户权限和有效性。
    if (user.token) {
      // 将用户 token 添加到请求头，用于服务器身份验证和授权
      // Bearer 认证是一种 HTTP 标准的令牌身份验证方式
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    const source = axios.CancelToken.source();
    config.cancelToken = source.token;
    window.__axiosCancelTokens__.push(source);
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截
service.interceptors.response.use(
  (response) => {
    // 响应类型为 blob，通常用于处理二进制流数据如文件下载、图片等
    if (response.config?.responseType === "blob") {
      return response;
    }
    const res = response.data;
    if (res.code !== 200) {
      ElMessage.error(res.msg || "操作失败");
      return Promise.reject(res);
    }
    return res;
  },
  (error) => {
    // 忽略「主动取消请求」的错误
    if (axios.isCancel(error)) {
      console.log("请求已取消：", error.message);
      return Promise.reject(error);
    }
    // 其他错误处理
    if (error.message.includes("timeout")) {
      ElMessage.error("网络超时，请重试");
      return Promise.reject(error);
    }
    if (error.response?.status === 401) {
      sessionStorage.removeItem("user");
      ElMessageBox.confirm("登录已过期，请重新登录", "提示", {
        confirmButtonText: "确定",
        type: "warning",
      }).then(() => router.push("/login"));
      return Promise.reject(error);
    }
    if (error.response?.status === 403) {
      ElMessage.error("无管理员权限");
      router.push("/");
      return Promise.reject(error);
    }
    if (error.response?.status >= 500) {
      ElMessage.error("服务器异常，请稍后再试");
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);

// 封装常用的 HTTP 请求方法，便于调用和统一管理
export const request = {
  // 发送 GET 请求，params 为查询参数，config 支持自定义 axios 配置
  get: (url, params = {}, config = {}) =>
    service.get(url, { params, ...config }),

  // 发送 POST 请求，data 为请求体
  post: (url, data, config = {}) => service.post(url, data, config),

  // 发送 PUT 请求，data 为更新数据
  put: (url, data, config = {}) => service.put(url, data, config),

  // 发送 DELETE 请求，params 为查询参数
  delete: (url, params = {}, config = {}) =>
    service.delete(url, { params, ...config }),
};

export const createCancelToken = () => {
  const source = axios.CancelToken.source();
  window.__axiosCancelTokens__.push(source);
  return {
    token: source.token,
    cancel: source.cancel,
  };
};

export default service;
