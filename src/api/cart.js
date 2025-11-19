import { request } from '@/utils/request';

// 获取购物车列表
export const getCartListAPI = () => {
  return request.get('/cart/list'); 
};

// 添加商品到购物车
export const addCartAPI = (goodsData) => {
  return request.post('/cart/add', goodsData); 
};

// 更新购物车商品数量
export const updateCartCountAPI = (cartData) => {
  return request.post('/cart/update-count', cartData); 
};

// 删除购物车商品
export const deleteCartAPI = (goodsId) => {
  return request.delete('/cart/delete', { goodsId }); 
};