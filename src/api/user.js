import { request } from "@/utils/request";

// 登录
export const loginAPI = (userData) => {
  return request.post("/user/login", userData); 
};

// 获取个人信息
export const getUserInfoAPI = () => {
  return request.get("/user/info");
};

// 修改个人信息
export const updateUserInfoAPI = (userInfo) => {
  return request.post("/user/update", userInfo); 
};

// 上传头像
export const uploadAvatarAPI = (formData) => {
  return request.post("/user/upload/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" }, 
  });
};
