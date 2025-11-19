import { defineStore } from "pinia";
import { getGoodsDetailAPI } from "@/api/goods";
import { useCartStore } from "./cartStore";
import { ElMessage } from "element-plus";

export const useItemDetailStore = defineStore("itemDetail", {
  state: () => ({
    detail: null,
    loading: false,
  }),
  getters: {
    images(state) {
      if (!state.detail) return [];
      const pics = state.detail.images || [];
      if (pics.length) return pics;
      return state.detail.image ? [state.detail.image] : [];
    },
    inStock(state) {
      return Number(state.detail?.stock || 0) > 0;
    },
  },
  actions: {
    async fetchDetail(id) {
      if (!id) {
        ElMessage.error("缺少商品 ID，无法加载详情");
        return null;
      }
      this.loading = true;
      try {
        const res = await getGoodsDetailAPI(id);
        this.detail = res.data || null;
        return this.detail;
      } catch (error) {
        this.detail = null;
        ElMessage.error("商品详情加载失败");
        throw error;
      } finally {
        this.loading = false;
      }
    },
    reset() {
      this.detail = null;
    },
    addToCart(count = 1) {
      if (!this.detail?.id) {
        ElMessage.warning("暂无商品信息，无法加入购物车");
        return;
      }
      const cartStore = useCartStore();
      cartStore.addCart({
        id: this.detail.id,
        name: this.detail.name,
        price: this.detail.price,
        image: this.images[0] || "",
        stock: this.detail.stock,
        count,
      });
      ElMessage.success("已加入购物车");
    },
  },
});
