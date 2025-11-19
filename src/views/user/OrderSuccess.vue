<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElIcon, ElButton } from 'element-plus';

const route = useRoute();
const orderId = ref('');
const totalPrice = ref(0);

onMounted(() => {
    orderId.value = route.query.orderId || 'NO-' + Date.now();
    totalPrice.value = Number(route.query.totalPrice) || 0;
});
</script>

<template>
    <div class="order-success-page">
        <div class="success-container">
            <h2>订单提交成功！</h2>
            <p class="order-info">订单编号：{{ orderId }}</p>
            <p class="price-info">实付款：<span class="price">¥{{ totalPrice.toFixed(2) }}</span></p>
            <div class="btn-group">
                <el-button type="primary" @click="$router.push('/order')">查看订单列表</el-button>
                <el-button @click="$router.push('/')">返回首页</el-button>
            </div>
        </div>
    </div>  
</template>

<style scoped>
.order-success-page {
    width: 100%;
    height: calc(100vh - 80px);
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
}

.success-container {
    text-align: center;
    background: #fff;
    padding: 50px 80px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.success-icon {
    font-size: 80px;
    color: #67c23a;
    margin-bottom: 20px;
}

h2 {
    font-size: 24px;
    color: #333;
    margin-bottom: 10px;
}

.order-info,
.price-info {
    font-size: 16px;
    color: #666;
    margin-bottom: 15px;
}

.price {
    color: #e53935;
    font-weight: bold;
    font-size: 18px;
}

.btn-group {
    margin-top: 30px;
    display: flex;
    gap: 20px;
    justify-content: center;
}
</style>