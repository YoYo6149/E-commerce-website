import { defineStore } from "pinia"; // 导入组合式核心API：ref/computed
import { useUserStore } from "./userStore";
import { ref, computed} from "vue"
import {
  getCartListAPI,
  addCartAPI,
  updateCartCountAPI,
  deleteCartAPI,
} from "@/api/cart";
import { ElMessage, ElMessageBox, ElLoading } from "element-plus";
import router from "@/router";

export const useCartStore = defineStore(
  "cart",
  () => {
    const cartList = ref([]); // 购物车商品列表

    // 计算选中商品总价
    const calculateTotalPrice = computed(() => {
      return cartList.value
        .filter((item) => item.checked)
        .reduce((sum, item) => {
          return sum + (Number(item.price) || 0) * (Number(item.count) || 0);
        }, 0);
    });

    // 计算选中商品数量
    const calculateCheckedCount = computed(() => {
      return cartList.value.filter((item) => item.checked).length;
    });

    // 权限校验（无需this，直接调用其他Store）
    const checkAuth = () => {
      const userStore = useUserStore();
      if (!userStore.token) {
        ElMessage.warning("请先登录再操作购物车");
        router.push("/login");
        return false;
      }
      return true;
    };

    // 加载购物车
    const getCartList = async () => {
      if (!checkAuth()) return;
      const loading = ElLoading.service({ text: "加载购物车中..." });
      try {
        const res = await getCartListAPI();
        cartList.value = res.data || []; // 组合式需用.value操作状态
      } catch (error) {
        ElMessage.warning("加载购物车失败，使用本地缓存数据");
        console.error(error);
        const localCart = localStorage.getItem("ec-cart");
        if (localCart) {
          cartList.value = JSON.parse(localCart).cartList || [];
        }
      } finally {
        loading.close();
      }
    };

    // 添加商品到购物车
    const addCart = async (goods) => {
      if (!checkAuth()) return;
      const { id, name, price, image, count = 1, stock = 0 } = goods;
      // 校验库存
      if (count > stock) {
        ElMessage.warning(`商品库存不足（仅剩 ${stock} 件）`);
        return;
      }
      try {
        const res = await addCartAPI({ goodsId: id, count });
        if (res.code === 200) {
          // 查找商品是否已存在
          const existItem = cartList.value.find((item) => item.goodsId === id);
          if (existItem) {
            const newCount = Math.min(existItem.count + count, stock);
            existItem.count = newCount;
            ElMessage.success(`购物车商品数量更新为 ${newCount} 件`);
          } else {
            // 新增商品到购物车
            cartList.value.push({
              goodsId: id,
              name,
              price: price || 0,
              image: image || "https://picsum.photos/100/default",
              count,
              checked: true,
              stock,
            });
            ElMessage.success("添加购物车成功");
          }
        }
      } catch (error) {
        ElMessage.error("添加购物车失败");
        console.error(error);
      }
    };

    // 更新购物车商品数量
    const updateCartCount = async (goodsId, count) => {
      if (!checkAuth()) return;
      // 校验数量合法性
      if (count < 1) {
        ElMessage.warning("商品数量不能小于 1");
        return;
      }
      const item = cartList.value.find((item) => item.goodsId === goodsId);
      if (!item) {
        ElMessage.warning("该商品不在购物车中");
        return;
      }
      if (count > item.stock) {
        ElMessage.warning(`商品库存不足（仅剩 ${item.stock} 件）`);
        return;
      }
      try {
        const res = await updateCartCountAPI({ goodsId, count });
        if (res.code === 200) {
          item.count = count;
          ElMessage.success("购物车更新成功");
        }
      } catch (error) {
        ElMessage.error("购物车更新失败");
        console.error(error);
      }
    };

    // 删除购物车商品
    const deleteCart = async (goodsId) => {
      if (!checkAuth()) return;
      try {
        await ElMessageBox.confirm("确定删除该商品吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });
        const res = await deleteCartAPI(goodsId);
        if (res.code === 200) {
          // 过滤掉要删除的商品
          cartList.value = cartList.value.filter(
            (item) => item.goodsId !== goodsId
          );
          ElMessage.success("删除成功");
        }
      } catch (error) {
        if (error !== "cancel") {
          ElMessage.error("删除失败");
          console.error(error);
        }
      }
    };

    // 全选/取消全选
    const toggleAllCheck = (checked) => {
      cartList.value.forEach((item) => {
        item.checked = checked;
      });
    };

    // 清空选中商品
    const clearCheckedCart = () => {
      cartList.value = cartList.value.filter((item) => !item.checked);
      ElMessage.success("已清空选中商品");
    };

    // 清空购物车
    const clearCart = async () => {
      if (!checkAuth()) return;
      try {
        await ElMessageBox.confirm("确定清空购物车吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });
        cartList.value = [];
        ElMessage.success("购物车已清空");
      } catch (error) {
        if (error !== "cancel") {
          ElMessage.error("清空购物车失败");
          console.error(error);
        }
      }
    };

    // 4. 返回状态、计算属性、方法（供组件使用）
    return {
      cartList,
      calculateTotalPrice,
      calculateCheckedCount,
      checkAuth,
      getCartList,
      addCart,
      updateCartCount,
      deleteCart,
      toggleAllCheck,
      clearCheckedCart,
      clearCart,
    };
  },
  {
    // 持久化配置（和选项式一致，无需修改）
    persist: {
      key: "ec-cart",
      storage: localStorage,
      paths: ["cartList"],
      serializer: {
        serialize: (state) =>
          JSON.stringify({
            cartList: state.cartList.map((item) => ({
              goodsId: item.goodsId,
              name: item.name,
              price: item.price,
              image: item.image,
              count: item.count,
              checked: item.checked,
              stock: item.stock,
            })),
          }),
        deserialize: (value) => JSON.parse(value),
      },
    },
  }
);
