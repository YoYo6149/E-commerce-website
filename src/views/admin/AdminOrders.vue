<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAdminStore } from '@/store/adminStore';

const adminStore = useAdminStore();

const loading = ref(false);

const filters = reactive({
  page: 1,
  size: 10,
  status: '',
  username: ''
});

const ordersList = computed(() => adminStore.ordersList);
const ordersTotal = computed(() => adminStore.ordersTotal);

const statusOptions = [
  { label: '全部状态', value: '' },
  { label: '待支付', value: 0 },
  { label: '待发货', value: 1 },
  { label: '待收货', value: 2 },
  { label: '已完成', value: 3 },
  { label: '已退款', value: 4 }
];

const statusTagMap = {
  0: { type: 'info', text: '待支付' },
  1: { type: 'warning', text: '待发货' },
  2: { type: 'primary', text: '待收货' },
  3: { type: 'success', text: '已完成' },
  4: { type: 'danger', text: '已退款' }
};

const nextStatusMap = {
  0: [
    { value: 1, label: '标记为待发货' },
    { value: 4, label: '标记为已退款' }
  ],
  1: [
    { value: 2, label: '标记为待收货' },
    { value: 4, label: '标记为已退款' }
  ],
  2: [
    { value: 3, label: '标记为已完成' },
    { value: 4, label: '标记为已退款' }
  ],
  3: [],
  4: []
};

const getQueryParams = () => ({
  page: filters.page,
  size: filters.size,
  status: filters.status,
  username: filters.username.trim()
});

const fetchOrders = async () => {
  loading.value = true;
  try {
    await adminStore.getOrdersList(getQueryParams());
  } finally {
    loading.value = false;
  }
};

const handleSizeChange = (size) => {
  filters.size = size;
  filters.page = 1;
  fetchOrders();
};

const handleCurrentChange = (page) => {
  filters.page = page;
  fetchOrders();
};

const handleSearch = () => {
  filters.page = 1;
  fetchOrders();
};

const resetFilters = () => {
  filters.page = 1;
  filters.status = '';
  filters.username = '';
  fetchOrders();
};

const handleStatusUpdate = async (row, status) => {
  if (row.status === status) return;
  try {
    await ElMessageBox.confirm(`确认将订单 ${row.id} 状态更新为「${statusTagMap[status].text}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    await adminStore.updateOrderStatus({ orderId: row.id, status }, getQueryParams());
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('订单状态更新失败');
      console.error(error);
    }
  }
};

const getActionList = (status) => nextStatusMap[status] || [];

onMounted(fetchOrders);
</script>

<template>
  <div class="admin-orders">
    <div class="header">
      <h2>订单管理</h2>
      <div class="filters">
        <el-input v-model="filters.username" placeholder="输入用户名搜索" clearable style="width: 240px"
          @keydown.enter="handleSearch" />
        <el-select v-model="filters.status" placeholder="订单状态" clearable style="width: 160px">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>
    </div>

    <el-table :data="ordersList" border stripe v-loading="loading">
      <el-table-column prop="id" label="订单号" width="160" />
      <el-table-column prop="username" label="用户" width="120" />
      <el-table-column prop="goodsName" label="商品" min-width="160">
        <template #default="{ row }">
          {{ row.goodsName || '多商品订单' }}
        </template>
      </el-table-column>
      <el-table-column label="金额 (¥)" width="120">
        <template #default="{ row }">
          {{ (row.totalPrice || 0).toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="statusTagMap[row.status]?.type">
            {{ statusTagMap[row.status]?.text || '未知' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-dropdown v-if="getActionList(row.status).length" trigger="click"
            @command="(cmd) => handleStatusUpdate(row, cmd)">
            <el-button type="primary" text>更新状态</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="action in getActionList(row.status)" :key="action.value"
                  :command="action.value">
                  {{ action.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <span v-else class="no-action">无可用操作</span>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination class="pager" :current-page="filters.page" :page-size="filters.size" :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next, jumper" :total="ordersTotal" @size-change="handleSizeChange"
      @current-change="handleCurrentChange" />
  </div>
</template>

<style scoped>
.admin-orders {
  width: 100%;
  height: 100%;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.no-action {
  color: #999;
  font-size: 13px;
}

.pager {
  margin-left: auto;
  padding-top: 8px;
}
</style>