<script setup>
import { computed, onMounted } from 'vue';
import emptyCart from '@/assets/empty-cart.png';
import { useCartStore } from '@/store/cartStore';
import { ElMessageBox, ElMessage } from 'element-plus';

const cartStore = useCartStore();

const cartList = computed(() => cartStore.cartList);

const totalPrice = computed(() => cartStore.calculateTotalPrice);
const checkedCount = computed(() => cartStore.calculateCheckedCount);

const isAllChecked = computed({
  get() {
    return cartList.value.length > 0 && cartList.value.every(item => item.checked);
  },
  set(checked) {
    cartStore.toggleAllCheck(checked);
  }
});

onMounted(() => {
  cartStore.getCartList();
});

const updateCount = (goodsId, count) => {
  cartStore.updateCartCount(goodsId, count);
};

//async await 等待异步任务完成再执行
const deleteCart = async (goodsId) => {
  await cartStore.deleteCart(goodsId);
  getCartList();
};

const toggleAllCheck = (checked) => {
  cartStore.toggleAllCheck(checked);
};
</script>

<template>
  <div class="cart-page">
    <h2>我的购物车</h2>
    <div class="empty-tip" v-if="cartList.length === 0">
      <img v-lazy="{ src: emptyCart, width: 150, height: 150 }" alt="空购物车">
      <p>购物车是空的，去逛逛吧~</p>
      <el-button type="primary" @click="$router.push('/')">去首页</el-button>
    </div>
    <el-table :data="cartList" border stripe v-else>
      <el-table-column label="商品信息" width="400">
        <template v-slot="{ row }">
          <div class="goods-info">
            <img v-lazy="{ src: row.image, width: 80, height: 80 }" :alt="row.name" class="goods-img"
              @click="$router.push(`/goods/${row.goodsId}`)">
            <div class="goods-name">{{ row.name }}</div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="单价" width="120">
        <template v-slot="{ row }">¥{{ (Number(row.price) || 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="数量" width="180">
        <template v-slot="{ row }">
          <el-input-number v-model="row.count" :min="1" :max="row.stock || 99"
            @change="updateCount(row.goodsId, row.count)"></el-input-number>
        </template>
      </el-table-column>
      <el-table-column label="小计" width="120">
        <template v-slot="{ row }">¥{{ ((Number(row.price) || 0) * (Number(row.count) || 0)).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template v-slot="{ row }">
          <el-button type="text" color="#ff4d4f" @click="deleteCart(row.goodsId)">
            删除
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="选中" width="80">
        <template v-slot="{ row }">
          <el-checkbox v-model="row.checked"></el-checkbox>
        </template>
      </el-table-column>
    </el-table>
    <div class="cart-footer" v-if="cartList.length > 0">
      <el-checkbox v-model="isAllChecked" @change="toggleAllCheck">全选</el-checkbox>
      <div class="total-info">
        选中商品总价：<span class="total-price">¥{{ (totalPrice || 0).toFixed(2) }}</span>
      </div>
      <el-button type="primary" :disabled="!checkedCount" @click="$router.push('/order/confirm')">
        去结算（{{ checkedCount }}件）
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.cart-page {
  width: 1200px;
  margin: 80px auto 0;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 50px;
}

.empty-tip {
  text-align: center;
  padding: 50px 0;
  color: #666;
}

.empty-tip img {
  width: 150px;
  margin-bottom: 20px;
}

.goods-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.goods-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  cursor: pointer;
}

.goods-name {
  width: 250px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding: 10px;
  border-top: 1px solid #e6e6e6;
}

.total-info {
  font-size: 16px;
}

.total-price {
  color: #ff4d4f;
  font-weight: bold;
  margin-left: 10px;
}
</style>