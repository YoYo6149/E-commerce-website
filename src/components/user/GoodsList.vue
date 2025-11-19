<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { getGoodsListAPI } from '@/api/goods';
import { useCartStore } from '@/store/cartStore';
import { ElMessage, ElIcon } from 'element-plus';
import { Search, StarFilled } from '@element-plus/icons-vue';
import { debounce } from 'lodash'; // 防抖函数
import { cancelAllRequests } from '@/utils/request';

const props = defineProps({
    searchKey: { type: String, default: '' }
});
const goodsList = ref([]);
const loading = ref(false); // 加载状态
const cartStore = useCartStore();
const stars = [0, 1, 2, 3, 4];

const getGoodsList = async () => {
    loading.value = true;
    try {
        cancelAllRequests();
        const res = await getGoodsListAPI({ keyword: props.searchKey });
        goodsList.value = res.data?.list || [];
    } catch (error) {
        if (!error.isCanceled) {
            ElMessage.error('加载商品列表失败');
            goodsList.value = [];
            console.error(error);
        }
    } finally {
        loading.value = false;
    }
};

const debouncedGetGoodsList = debounce(getGoodsList, 300);

// 监听搜索关键词
watch(() => props.searchKey, debouncedGetGoodsList, { immediate: true });

// 组件挂载时加载数据
onMounted(debouncedGetGoodsList);

// 组件卸载时取消请求
onUnmounted(() => {
    cancelAllRequests();
    // 取消防抖延迟执行的请求
    debouncedGetGoodsList.cancel();
});

// 加入购物车
const addCart = (item) => {
    if (!item?.id) {
        ElMessage.warning('商品信息异常，无法加入购物车');
        return;
    }
    cartStore.addCart(item);
};

const getDiscount = (item) => {
    if (item?.discount) return item.discount;
    return (item?.id ? (item.id * 7) % 40 : 20) + 10;
};

const getRating = (item) => {
    if (item?.rating) return item.rating;
    return 3.5 + ((item?.id || 1) % 3) * 0.5;
};

const getFilledStars = (item) => Math.round(getRating(item));

const getReviewCount = (item) => {
    if (item?.reviewCount) return item.reviewCount;
    return 120 + ((item?.id || 1) * 57) % 900;
};

const formatPrice = (price) => Number(price || 0).toFixed(0);

const getOriginalPrice = (item) => {
    if (item?.originalPrice) return item.originalPrice;
    const discount = getDiscount(item);
    const price = Number(item?.price || 0);
    if (discount >= 100 || price === 0) return price;
    return Math.max(price / (1 - discount / 100), price).toFixed(0);
};
</script>

<template>
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="goodsList.length === 0" class="empty">
        <el-icon class="empty-icon">
            <Search />
        </el-icon>
        <p>暂无匹配商品</p>
    </div>
    <div v-else class="goods-grid">
        <div v-for="item in goodsList" :key="item.id" class="goods-card">
            <div class="card-image" @click="$router.push(`/goods/${item?.id}`)">
                <img v-lazy="item?.image || 'https://picsum.photos/300/200/default'" :alt="item?.name || '商品图片'">
                <span class="discount-badge">-{{ getDiscount(item) }}%</span>
            </div>
            <div class="card-body">
                <h3 class="goods-title">{{ item?.name || '未知商品' }}</h3>
                <p class="goods-desc">{{ item?.category || '精选好物' }}</p>
                <div class="rating-row">
                    <StarFilled v-for="star in stars" :key="star" class="star-icon"
                        :class="{ filled: star < getFilledStars(item) }" />
                    <span class="review-count">({{ getReviewCount(item) }})</span>
                </div>
                <div class="price-row">
                    <span class="current-price">¥{{ formatPrice(item?.price) }}</span>
                    <span class="origin-price">¥{{ formatPrice(getOriginalPrice(item)) }}</span>
                </div>
                <el-button type="primary" class="add-cart-btn" size="large" @click="addCart(item)">
                    加入购物车
                </el-button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.goods-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 24px;
}

.goods-card {
    background: #fff;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(20, 20, 43, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    display: flex;
    flex-direction: column;
}

.goods-card:hover {
    transform: translateY(-6px);
    box-shadow: 0 16px 40px rgba(15, 15, 35, 0.12);
}

.card-image {
    position: relative;
    width: 100%;
    height: 220px;
    overflow: hidden;
    cursor: pointer;
}

.card-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.discount-badge {
    position: absolute;
    top: 16px;
    left: 16px;
    background: #f64c71;
    color: #fff;
    font-size: 14px;
    padding: 6px 14px;
    border-radius: 999px;
}

.card-body {
    padding: 20px 24px 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.goods-title {
    font-size: 18px;
    font-weight: 600;
    color: #1f1f3d;
    margin: 0;
}

.goods-desc {
    font-size: 14px;
    color: #6c6c8c;
    margin: 0;
}

.rating-row {
    display: flex;
    align-items: center;
    gap: 4px;
}

.star-icon {
    font-size: 16px;
    color: #dcdce5;
}

.star-icon.filled {
    color: #ffb53d;
}

.review-count {
    font-size: 13px;
    color: #6c6c8c;
    margin-left: 6px;
}

.price-row {
    display: flex;
    align-items: baseline;
    gap: 12px;
}

.current-price {
    font-size: 24px;
    font-weight: 700;
    color: #f53838;
}

.origin-price {
    font-size: 15px;
    color: #b0b0c0;
    text-decoration: line-through;
}

.add-cart-btn {
    width: 100%;
    font-weight: 600;
    border-radius: 999px;
    height: 44px;
}

/* 加载状态样式 */
.loading {
    height: calc(100vh - 120px);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    color: #666;
}

/* 空数据状态样式 */
.empty {
    height: calc(100vh - 120px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #999;
}

.empty-icon {
    font-size: 48px;
    margin-bottom: 16px;
}
</style>