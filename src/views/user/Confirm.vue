<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElCard, ElTable, ElTableColumn, ElButton, ElIcon } from 'element-plus';
import { ShoppingCart, Location } from '@element-plus/icons-vue';
import { useCartStore } from '@/store/cartStore';
import { useUserStore } from '@/store/userStore';
import { createOrderAPI } from '@/api/order';

const router = useRouter();
const cartStore = useCartStore();
const userStore = useUserStore();

// 1. 权限校验：未登录跳登录页
onMounted(() => {
    if (!userStore.token) {
        ElMessage.warning('请先登录');
        router.push('/login?redirect=/order/confirm');
    }
});

const selectedGoods = computed(() => {
    return cartStore.cartList.filter(item => item.checked);
});

const totalPrice = computed(() => cartStore.calculateTotalPrice);
const checkedCount = computed(() => cartStore.calculateCheckedCount);

const address = ref({
    name: '默认收货人',
    phone: '13800138000',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    detail: '科技园路1号'
});

const editAddress = () => {
    ElMessage.info('地址编辑功能后续扩展');
};

const submitOrder = async () => {
    // 校验选中商品
    if (selectedGoods.value.length === 0) {
        ElMessage.warning('请选择要购买的商品');
        return;
    }
    try {
        const orderData = {
            goodsList: selectedGoods.value.map(item => ({
                goodsId: item.goodsId,
                name: item.name,
                price: Number(item.price) || 0, 
                count: Number(item.count) || 1, 
                image: item.image
            })),
            totalPrice: totalPrice.value || 0, 
            addressId: '1',
            payType: 'online'
        };

        // 调用创建订单接口
        const res = await createOrderAPI(orderData);
        if (res.code === 200) {
            const orderId = res.data.orderId || `ORD-${Date.now()}`; 
            const totalPriceStr = totalPrice.value.toFixed(2);
            
            await router.push({
                path: '/order/success',
                query: {
                    orderId: res.data.orderId,
                    totalPrice: totalPrice.value.toFixed(2)
                }
            });
            cartStore.clearCheckedCart();
            ElMessage.success('订单提交成功！');
        }
    } catch (error) {
        console.log('跳转错误：', error);
        ElMessage.error('提交订单失败，请重试');
    }
};
</script>

<template>
    <div class="order-confirm-page">
        <h2>订单结算</h2>

        <!-- 无选中商品提示 -->
        <div v-if="selectedGoods.length === 0" class="empty-tip">
            <el-icon class="empty-icon">
                <ShoppingCart />
            </el-icon>
            <p>暂无选中的商品，请先选择要购买的商品</p>
            <el-button type="primary" @click="$router.push('/cart')">返回购物车</el-button>
        </div>

        <div v-else class="order-container">
            <el-card shadow="hover" class="address-card">
                <h3>收货地址</h3>
                <div class="address-info" @click="editAddress">
                    <el-icon class="address-icon">
                        <Location />
                    </el-icon>
                    <div class="address-detail">
                        <p>{{ address.name }}（{{ address.phone }}）</p>
                        <p>{{ address.province }} {{ address.city }} {{ address.district }} {{ address.detail }}</p>
                    </div>
                    <el-button type="text" class="edit-btn">编辑</el-button>
                </div>
            </el-card>

            <!-- 选中商品列表 -->
            <el-card shadow="hover" class="goods-card">
                <h3>商品清单（{{ selectedGoods.length }}件）</h3>
                <el-table :data="selectedGoods" border stripe>
                    <el-table-column label="商品信息" width="300">
                        <template v-slot="{ row }">
                            <div class="goods-info">
                                <img v-lazy="row.image" :alt="row.name" class="goods-img">
                                <div class="goods-name">{{ row.name }}</div>
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column label="单价" width="120">
                        <!-- 🔥 修正1：添加数值兜底，避免 toFixed 报错 -->
                        <template v-slot="{ row }">¥{{ (Number(row.price) || 0).toFixed(2) }}</template>
                    </el-table-column>
                    <el-table-column label="数量" width="120">
                        <template v-slot="{ row }">{{ row.count }}</template>
                    </el-table-column>
                    <el-table-column label="小计" width="120">
                        <!-- 🔥 修正2：添加数值兜底，避免 NaN -->
                        <template v-slot="{ row }">¥{{ ((Number(row.price) || 0) * (Number(row.count) || 0)).toFixed(2)
                        }}</template>
                    </el-table-column>
                </el-table>
            </el-card>

            <!-- 订单摘要 -->
            <el-card shadow="hover" class="summary-card">
                <h3>订单摘要</h3>
                <div class="summary-item">
                    <span>商品总数量：</span>
                    <span>{{ checkedCount }}件</span>
                </div>
                <div class="summary-item">
                    <span>商品总价：</span>
                    <span class="total-price">¥{{ (totalPrice || 0).toFixed(2) }}</span>
                </div>
                <div class="summary-item">
                    <span>运费：</span>
                    <span>¥0.00（免运费）</span>
                </div>
                <div class="summary-total">
                    <span>实付款：</span>
                    <span class="final-price">¥{{ (totalPrice || 0).toFixed(2) }}</span>
                </div>
                <el-button type="primary" class="submit-btn" @click="submitOrder">提交订单</el-button>
            </el-card>
        </div>
    </div>
</template>

<style scoped>
.order-confirm-page {
    width: 1200px;
    margin: 80px auto 50px;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.empty-tip {
    text-align: center;
    padding: 80px 0;
    color: #666;
}

.empty-icon {
    font-size: 64px;
    margin-bottom: 20px;
    color: #ccc;
}

.order-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.address-card,
.goods-card,
.summary-card {
    border-radius: 8px;
}

.address-info {
    display: flex;
    align-items: flex-start;
    gap: 15px;
    padding: 10px 0;
    cursor: pointer;
}

.address-icon {
    font-size: 20px;
    color: #1989fa;
    margin-top: 2px;
}

.address-detail {
    flex: 1;
    line-height: 1.6;
}

.edit-btn {
    color: #1989fa;
    margin-left: auto;
}

.goods-info {
    display: flex;
    align-items: center;
    gap: 10px;
}

.goods-img {
    width: 60px;
    height: 60px;
    object-fit: cover;
    border-radius: 4px;
}

.goods-name {
    width: 200px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 14px;
}

.summary-card {
    align-self: flex-end;
    width: 350px;
}

.summary-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #f5f5f5;
}

.summary-total {
    display: flex;
    justify-content: space-between;
    padding: 15px 0;
    font-size: 18px;
    font-weight: bold;
}

.total-price,
.final-price {
    color: #e53935;
}

.submit-btn {
    width: 100%;
    height: 44px;
    font-size: 16px;
    margin-top: 10px;
}
</style>