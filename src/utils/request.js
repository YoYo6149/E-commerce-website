import axios from "axios";
import { ElMessage, ElMessageBox } from "element-plus";
import router from "@/router";

if (!window.__axiosCancelTokens__) {
  window.__axiosCancelTokens__ = [];
}

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 5000,
  headers: { "Content-Type": "application/json" },
});

export const cancelAllRequests = () => {
  if (window.__axiosCancelTokens__.length > 0) {
    // 遍历所有取消令牌，执行取消
    window.__axiosCancelTokens__.forEach((source) => {
      source.cancel("路由切换/组件卸载，取消请求");
    });
    // 清空数组（避免重复取消）
    window.__axiosCancelTokens__ = [];
  }
};

// 请求拦截
service.interceptors.request.use(
  (config) => {
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    if (user.token) {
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

// 封装请求方法
export const request = {
  get: (url, params = {}, config = {}) =>
    service.get(url, { params, ...config }),
  post: (url, data) => service.post(url, data),
  put: (url, data) => service.put(url, data),
  delete: (url, params) => service.delete(url, { params }),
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
