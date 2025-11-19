import { request } from '@/utils/request';

// 获取商品列表
export const getAdminGoodsListAPI = (params) => {
  return request.get('/admin/goods/list', params); 
};

// 添加商品
export const addAdminGoodsAPI = (goodsData) => {
  return request.post('/admin/goods/add', goodsData); 
};

// 编辑商品
export const updateAdminGoodsAPI = (goodsData) => {
  return request.put('/admin/goods/update', goodsData); 
};

// 删除商品
export const deleteAdminGoodsAPI = (goodsId) => {
  return request.delete('/admin/goods/delete', { goodsId }); 
};

// 获取所有订单
export const getAdminOrdersListAPI = (params) => {
  return request.get('/admin/orders/list', params); 
};

// 修改订单状态
export const updateAdminOrderStatusAPI = (orderData) => {
  return request.post('/admin/orders/update-status', orderData); 
};

// 获取所有用户
export const getAdminUsersListAPI = (params) => {
  return request.get('/admin/users/list', params); 
};

// 禁用/启用用户
export const updateAdminUserStatusAPI = (userData) => {
  return request.post('/admin/users/update-status', userData); 
};

// 获取统计数据
export const getAdminStatsAPI = (params) => {
  return request.get('/admin/stats', params); 
};