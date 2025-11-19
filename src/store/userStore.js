import { defineStore } from "pinia";
import {
  loginAPI,
  getUserInfoAPI,
  updateUserInfoAPI,
  uploadAvatarAPI
} from "@/api/user";
import { ElMessage } from "element-plus";
import router from "@/router";

export const useUserStore = defineStore("user", {
  state: () => {
    const savedUser = JSON.parse(sessionStorage.getItem("user") || "{}");
    return {
      token: savedUser.token || "", 
      userInfo: savedUser.userInfo || {
        id: "",
        username: "",
        avatar: "",
        role: "user",
      },
    };
  },
  actions: {
    async login(userData) {
      const res = await loginAPI(userData);
      this.token = res.data.token;
      this.userInfo = res.data.userInfo;
      sessionStorage.setItem(
        "user",
        JSON.stringify({
          token: this.token,
          userInfo: this.userInfo,
        })
      );
      ElMessage.success("登录成功");
      this.userInfo.role === "admin"
        ? router.push("/admin/home")
        : router.push("/");
    },
    async getUserInfo() {
      const token =
        this.token || JSON.parse(sessionStorage.getItem("user") || "{}").token;
      if (!token) {
        ElMessage.warning("请先登录");
        router.push("/login");
        return;
      }
      try {
        const res = await getUserInfoAPI();
        this.userInfo = res.data;
      } catch (error) {
        ElMessage.error("用户信息加载失败");
        router.push("/login"); 
      }
    },
    async updateUserInfo(info) {
      const res = await updateUserInfoAPI(info);
      this.userInfo = res.data;
      ElMessage.success("信息修改成功");
    },
    async uploadAvatar(formData) {
      const res = await uploadAvatarAPI(formData);
      this.userInfo.avatar = res.data.url;
      ElMessage.success("头像上传成功");
    },
    logout() {
      this.token = "";
      this.userInfo = { id: "", username: "", avatar: "", role: "user" };
      sessionStorage.removeItem("user");
      window.__axiosCancelTokens__?.forEach((cancel) => cancel());
      router.push("/login");
    },
  },
  persist: {
    key: "ec-user",
    storage: localStorage,
    paths: ["userInfo"],
  },
});
