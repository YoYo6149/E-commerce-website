import { request } from "@/utils/request";

// 商品列表
export const getGoodsListAPI = (params) => {
  return request.get("/goods/list", params); 
};

// 商品详情
export const getGoodsDetailAPI = (id) => {
  return request.get(`/goods/detail/${id}`); 
};

// 商品分类列表
export const getGoodsCategoryAPI = () => {
  return request.get("/goods/category"); 
};
