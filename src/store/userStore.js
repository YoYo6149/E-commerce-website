import { defineStore} from "pinia";
import {ref} from "vue";
import {
  loginAPI,
  getUserInfoAPI,
  updateUserInfoAPI,
  uploadAvatarAPI,
} from "@/api/user";
import { ElMessage } from "element-plus";
import router from "@/router";

export const useUserStore = defineStore(
  "user",
  () => {
    const savedUser = JSON.parse(sessionStorage.getItem("user") || "{}");
    const token = ref(savedUser.token || ""); // 登录凭证
    const userInfo = ref(
      savedUser.userInfo || {
        // 用户信息
        id: "",
        username: "",
        avatar: "",
        role: "user",
      }
    );

    // 登录方法
    const login = async (userData) => {
      try {
        const res = await loginAPI(userData);
        // 给响应式状态赋值（组合式需用.value）
        token.value = res.data.token;
        userInfo.value = res.data.userInfo;
        // 存储到sessionStorage
        sessionStorage.setItem(
          "user",
          JSON.stringify({
            token: token.value,
            userInfo: userInfo.value,
          })
        );
        ElMessage.success("登录成功");
        // 按角色跳转路由
        userInfo.value.role === "admin"
          ? router.push("/admin/home")
          : router.push("/");
      } catch (err) {
        ElMessage.error(err.response?.data?.msg || "登录失败，请重试");
      }
    };

    // 获取用户信息（刷新页面后恢复状态）
    const getUserInfo = async () => {
      // 优先从状态取token，无则从sessionStorage读
      const currentToken =
        token.value || JSON.parse(sessionStorage.getItem("user") || "{}").token;
      if (!currentToken) {
        ElMessage.warning("请先登录");
        router.push("/login");
        return;
      }
      try {
        const res = await getUserInfoAPI();
        userInfo.value = res.data; // 更新用户信息
      } catch (error) {
        ElMessage.error("用户信息加载失败");
        router.push("/login");
      }
    };

    // 更新用户信息
    const updateUserInfo = async (info) => {
      try {
        const res = await updateUserInfoAPI(info);
        userInfo.value = res.data;
        ElMessage.success("信息修改成功");
      } catch (err) {
        ElMessage.error(err.response?.data?.msg || "信息修改失败");
      }
    };

    // 上传头像
    const uploadAvatar = async (formData) => {
      try {
        const res = await uploadAvatarAPI(formData);
        userInfo.value.avatar = res.data.url; // 更新头像地址
        ElMessage.success("头像上传成功");
      } catch (err) {
        ElMessage.error(err.response?.data?.msg || "头像上传失败");
      }
    };

    // 退出登录
    const logout = () => {
      // 清空响应式状态
      token.value = "";
      userInfo.value = { id: "", username: "", avatar: "", role: "user" };
      // 清除缓存
      sessionStorage.removeItem("user");
      // 取消未完成的Axios请求
      window.__axiosCancelTokens__?.forEach((cancel) => cancel());
      // 跳转到登录页
      router.push("/login");
    };

    // 3. 返回状态和方法（供组件使用）
    return {
      token,
      userInfo,
      login,
      getUserInfo,
      updateUserInfo,
      uploadAvatar,
      logout,
    };
  },
  {
    // 持久化配置（和TS版本一致，无需修改）
    persist: {
      key: "ec-user",
      storage: localStorage,
      paths: ["userInfo"],
    },
  }
);
