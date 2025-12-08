import { defineStore} from "pinia"; 
import { getGoodsDetailAPI } from "@/api/goods";
import { useCartStore } from "./cartStore";
import { ElMessage } from "element-plus";
import { ref ,computed} from "vue";

export const useItemDetailStore = defineStore("itemDetail", () => {
  const detail = ref(null); // 商品详情数据
  const loading = ref(false); // 加载状态

  const images = computed(() => {
    if (!detail.value) return []; // 无详情数据时返回空数组
    const pics = detail.value.images || [];
    if (pics.length) return pics; // 有多图时返回多图数组
    return detail.value.image ? [detail.value.image] : []; // 单图/无图适配
  });

  // 判断商品是否有库存
  const inStock = computed(() => {
    return Number(detail.value?.stock || 0) > 0;
  });

  // 加载商品详情
  const fetchDetail = async (id) => {
    if (!id) {
      ElMessage.error("缺少商品 ID，无法加载详情");
      return null;
    }
    loading.value = true; // 组合式需用.value操作状态
    try {
      const res = await getGoodsDetailAPI(id);
      detail.value = res.data || null;
      return detail.value;
    } catch (error) {
      detail.value = null;
      ElMessage.error("商品详情加载失败");
      throw error; // 抛出错误供组件捕获处理
    } finally {
      loading.value = false;
    }
  };

  // 重置商品详情状态
  const reset = () => {
    detail.value = null;
  };

  // 加入购物车
  const addToCart = (count = 1) => {
    if (!detail.value?.id) {
      ElMessage.warning("暂无商品信息，无法加入购物车");
      return;
    }
    const cartStore = useCartStore();
    // 调用购物车Store的addCart方法，传递商品信息
    cartStore.addCart({
      id: detail.value.id,
      name: detail.value.name,
      price: detail.value.price,
      image: images.value[0] || "", // 取计算属性images的第一张图
      stock: detail.value.stock,
      count,
    });
    ElMessage.success("已加入购物车");
  };

  // 4. 返回状态、计算属性、方法（供组件使用）
  return {
    detail,
    loading,
    images,
    inStock,
    fetchDetail,
    reset,
    addToCart,
  };
});
