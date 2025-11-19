import { defineStore } from "pinia";
import { useUserStore } from "./userStore";
import {
  getCartListAPI,
  addCartAPI,
  updateCartCountAPI,
  deleteCartAPI,
} from "@/api/cart";
import { ElMessage, ElMessageBox, ElLoading } from "element-plus"; // 🔥 补充导入 ElLoading
import router from "@/router";

export const useCartStore = defineStore("cart", {
  state: () => ({
    cartList: [],
  }),
  getters: {
    calculateTotalPrice: (state) => {
      return state.cartList
        .filter((item) => item.checked)
        .reduce((sum, item) => {
          const price = Number(item.price) || 0;
          const count = Number(item.count) || 0;
          return sum + price * count;
        }, 0);
    },
    // 计算选中商品数量
    calculateCheckedCount: (state) => {
      return state.cartList.filter((item) => item.checked).length;
    },
  },
  actions: {
    // 权限校验
    checkAuth() {
      const userStore = useUserStore();
      if (!userStore.token) {
        ElMessage.warning("请先登录再操作购物车");
        router.push("/login");
        return false;
      }
      return true;
    },

    // 加载购物车
    async getCartList() {
      if (!this.checkAuth()) return;
      const loading = ElLoading.service({ text: "加载购物车中..." });
      try {
        const res = await getCartListAPI();
        this.cartList = res.data || [];
      } catch (error) {
        ElMessage.warning("加载购物车失败，使用本地缓存数据");
        console.error(error);
        const localCart = localStorage.getItem("ec-cart");
        if (localCart) {
          this.cartList = JSON.parse(localCart).cartList || [];
        }
      } finally {
        loading.close();
      }
    },

    // 添加商品到购物车
    async addCart(goods) {
      if (!this.checkAuth()) return;
      const { id, name, price, image, count = 1, stock = 0 } = goods;
      // 校验库存
      if (count > stock) {
        ElMessage.warning(`商品库存不足（仅剩 ${stock} 件）`);
        return;
      }
      try {
        const res = await addCartAPI({ goodsId: id, count });
        if (res.code === 200) {
          const existItem = this.cartList.find((item) => item.goodsId === id);
          if (existItem) {
            const newCount = Math.min(existItem.count + count, stock);
            existItem.count = newCount;
            ElMessage.success(`购物车商品数量更新为 ${newCount} 件`);
          } else {
            this.cartList.push({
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
    },

    // 更新购物车商品数量
    async updateCartCount(goodsId, count) {
      if (!this.checkAuth()) return;
      // 校验数量合法性
      if (count < 1) {
        ElMessage.warning("商品数量不能小于 1");
        return;
      }
      const item = this.cartList.find((item) => item.goodsId === goodsId);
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
    },

    // 删除购物车商品
    async deleteCart(goodsId) {
      if (!this.checkAuth()) return;
      try {
        await ElMessageBox.confirm("确定删除该商品吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });
        const res = await deleteCartAPI(goodsId);
        if (res.code === 200) {
          this.cartList = this.cartList.filter(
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
    },

    toggleAllCheck(checked) {
      this.cartList.forEach((item) => {
        item.checked = checked;
      });
    },

    clearCheckedCart() {
      this.cartList = this.cartList.filter((item) => !item.checked);
      ElMessage.success("已清空选中商品");
    },

    async clearCart() {
      if (!this.checkAuth()) return;
      try {
        await ElMessageBox.confirm("确定清空购物车吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });
        this.cartList = [];
        ElMessage.success("购物车已清空");
      } catch (error) {
        if (error !== "cancel") {
          ElMessage.error("清空购物车失败");
          console.error(error);
        }
      }
    },
  },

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
});
