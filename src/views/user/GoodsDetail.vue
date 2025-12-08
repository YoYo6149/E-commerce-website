<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getGoodsDetailAPI } from '@/api/goods';
import { useCartStore } from '@/store/cartStore';

const route = useRoute();
const cartStore = useCartStore();
const goodsId = route.params.id;
const goods = ref({});
const currentImage = ref('');
const count = ref(1);
const showViewer = ref(false);

const getGoodsDetail = async () => {
    try {
        const res = await getGoodsDetailAPI(goodsId);
        goods.value = res.data || {};
    } catch (error) {
        ElMessage.error('商品详情加载失败');
        goods.value = {};
    }
};

const handleCountChange = (val) => {
    count.value = val;
};

const handleAddCart = () => {
    cartStore.addCart({
        goodsId: goods.value.id,
        name: goods.value.name,
        price: goods.value.price,
        image: currentImage.value,
        count: count.value,
        stock: goods.value.stock
    });
};

onMounted(getGoodsDetail);
</script>

<template>
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="!goods.id" class="empty">商品不存在</div>
    <div v-else>
        <div class="goods-detail">
            <div class="goods-media">
                <el-image-viewer v-if="showViewer" :url-list="[currentImage]"
                    @close="showViewer = false"></el-image-viewer>
                <div class="thumb-list">
                    <div class="thumb-item" v-for="(img, idx) in goods.images" :key="idx" @click="currentImage = img">
                        <img v-lazy="{ src: img, ratio: '1/1' }" :alt="goods.name" class="thumb-img">
                    </div>
                </div>
                <div class="main-img">
                    <img v-lazy="{ src: currentImage, ratio: '1/1' }" :alt="goods.name" class="main-img-src"
                        @click="showViewer = true">
                </div>
            </div>
            <div class="goods-info">
                <h2 class="goods-name">{{ goods.name }}</h2>
                <div class="goods-price">¥{{ (goods?.price || 0).toFixed(2) }}</div>
                <div class="goods-stock">库存：{{ goods.stock }}件</div>
                <div class="goods-count">
                    <label>数量：</label>
                    <el-input-number v-model="count" :min="1" :max="goods.stock"
                        @change="handleCountChange"></el-input-number>
                </div>
                <el-button type="primary" class="add-cart-btn" @click="handleAddCart" :disabled="goods.stock === 0">
                    加入购物车
                </el-button>
            </div>
            <div class="goods-desc">
                <h3>商品详情</h3>
                <div class="desc-content" v-html="goods.description"></div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.goods-detail {
    display: flex;
    gap: 40px;
    padding: 20px;
}

.goods-media {
    width: 500px;
}

.thumb-list {
    width: 80px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    float: left;
}

.thumb-item {
    width: 80px;
    height: 80px;
    border: 2px solid transparent;
    cursor: pointer;
}

.thumb-item:hover {
    border-color: #6366f1;
}

.thumb-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.main-img {
    width: 400px;
    height: 400px;
    margin-left: 100px;
    cursor: pointer;
}

.main-img-src {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.goods-info {
    flex: 1;
}

.goods-name {
    font-size: 20px;
    margin-bottom: 20px;
}

.goods-price {
    font-size: 24px;
    color: #ff4d4f;
    margin-bottom: 20px;
}

.goods-stock {
    color: #666;
    margin-bottom: 30px;
}

.goods-count {
    margin-bottom: 30px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.add-cart-btn {
    width: 200px;
    height: 50px;
    font-size: 16px;
}

.goods-desc {
    margin-top: 40px;
    width: 100%;
}

.desc-content {
    padding: 10px;
    line-height: 1.8;
}

.desc-content img {
    max-width: 100%;
    margin: 10px 0;
}
</style>