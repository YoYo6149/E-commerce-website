<template>
    <div class="cart-item">
        <el-checkbox v-model="item.checked"></el-checkbox>
        <img v-lazy="{ src: item.image, width: 80, height: 80 }" :alt="item.name" class="item-img"
            @click="$router.push(`/goods/${item.goodsId}`)">
        <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-price">¥{{ item.price.toFixed(2) }}</div>
            <div class="item-count">
                <el-input-number v-model="item.count" :min="1" :max="item.stock || 99"
                    @change="updateCount(item.goodsId, item.count)"></el-input-number>
            </div>
            <div class="item-subtotal">¥{{ (item.price * item.count).toFixed(2) }}</div>
        </div>
        <el-button type="text" color="#ff4d4f" @click="deleteCart(item.goodsId)">
            删除
        </el-button>
    </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';
import { useCartStore } from '@/store/cartStore';
import { ElMessageBox } from 'element-plus';

const props = defineProps({
    item: { type: Object, required: true }
});

const emit = defineEmits(['update:checked', 'update:count', 'delete']);
const cartStore = useCartStore();

const updateCount = (goodsId, count) => {
    cartStore.updateCartCount(goodsId, count);
    emit('update:count', count);
};

const deleteCart = async (goodsId) => {
    await ElMessageBox.confirm('确定删除该商品吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    });
    cartStore.deleteCart(goodsId);
    emit('delete', goodsId);
};
</script>

<style scoped>
.cart-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-bottom: 1px solid #eee;
}

.item-img {
    width: 80px;
    height: 80px;
    object-fit: cover;
    cursor: pointer;
}

.item-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.item-name {
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.item-price {
    color: #e53935;
    font-weight: bold;
}

.item-count {
    display: flex;
    align-items: center;
}

.item-subtotal {
    color: #e53935;
    font-weight: bold;
}
</style>