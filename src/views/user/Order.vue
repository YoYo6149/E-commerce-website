<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { useOrderStore } from '@/store/orderStore';
import { ElMessage, ElMessageBox } from 'element-plus';

const orderStore = useOrderStore();

// 筛选/分页参数
const page = ref(1);
const size = ref(10);
const selectedStatus = ref('');
const orderList = ref([]);
const orderTotal = ref(0);
let orderChart = null;

const statusMap = {
    0: { label: '待支付', type: 'warning' },
    1: { label: '待发货', type: 'primary' },
    2: { label: '待收货', type: 'info' },
    3: { label: '已完成', type: 'success' },
    4: { label: '已退款', type: 'danger' }
};

const formatPrice = (price) => {
    return '¥' + (Number(price) || 0).toFixed(2);
};
const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// 获取订单列表
const getOrderList = async () => {
    // page、size、selectedStatus是当前组件ref变量，响应式地管理筛选和分页参数
    const params = {
        page: page.value,          // 当前页码
        size: size.value,          // 每页数量
        status: selectedStatus.value // 当前筛选的订单状态
    };
    console.log('筛选参数：', params);
    try {
        await orderStore.getOrderList(params);
        orderList.value = orderStore.orderList;
        orderTotal.value = orderStore.orderTotal;
        initOrderChart(selectedStatus.value);
    } catch (error) {
        ElMessage.error('获取订单列表失败');
        console.error(error);
    }
};

// 分页事件
const handleSizeChange = (val) => {
    size.value = val;
    getOrderList();
};
const handleCurrentChange = (val) => {
    page.value = val;
    getOrderList();
};

// 导出订单Excel
const exportOrder = async () => {
    const params = { status: selectedStatus.value };
    try {
        await orderStore.exportOrder(params);
        ElMessage.success('导出成功');
    } catch (error) {
        ElMessage.error('导出失败');
        console.error(error);
    }
};

// 确认收货
const confirmReceipt = async (orderId) => {
    try {
        await ElMessageBox.confirm('确定已收到商品吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
        });
        await orderStore.confirmReceipt(orderId);
        ElMessage.success('确认收货成功');
        getOrderList(); // 刷新列表
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('确认收货失败');
            console.error(error);
        }
    }
};

// 申请退款
const applyRefund = async (orderId) => {
    try {
        await ElMessageBox.confirm('确定申请退款吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        });
        await orderStore.applyRefund(orderId);
        ElMessage.success('申请退款成功');
        getOrderList(); // 刷新列表
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error('申请退款失败');
            console.error(error);
        }
    }
};

const initOrderChart = async (status = "") => {
    try {
        // 传递筛选参数 status 给统计接口
        await orderStore.getOrderStats({
            type: 'month',
            status: status === '' ? '' : Number(status)
        });
        const { dates, amounts, counts } = orderStore.statsData;

        const chartDom = document.getElementById('orderChart');
        if (!chartDom) return;

        if (orderChart) {
            orderChart.setOption({
                xAxis: { data: dates },
                series: [
                    { data: counts }, // 订单数量
                    { data: amounts } // 订单金额
                ]
            });
        } else {
            orderChart = echarts.init(chartDom);
            const option = {
                tooltip: { trigger: 'axis' },
                legend: { data: ['订单数量', '订单金额'] },
                xAxis: { type: 'category', data: dates },
                yAxis: [
                    { type: 'value', name: '订单数量', min: 0 },
                    { type: 'value', name: '金额（元）', min: 0 }
                ],
                series: [
                    { name: '订单数量', type: 'bar', data: counts, yAxisIndex: 0 },
                    { name: '订单金额', type: 'line', data: amounts, yAxisIndex: 1, itemStyle: { color: '#6366f1' } }
                ]
            };
            orderChart.setOption(option);
        }
    } catch (error) {
        ElMessage.error('初始化趋势图失败');
        console.error(error);
    }
};

// 窗口resize适配
const handleResize = () => {
    if (orderChart) orderChart.resize();
};

onMounted(() => {
    getOrderList();
    initOrderChart();
    window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
    if (orderChart) orderChart.dispose();
    window.removeEventListener('resize', handleResize);
});
</script>

<template>
    <div class="order-container">
        <h2>我的订单</h2>

        <div class="order-header">
            <el-select v-model="selectedStatus" placeholder="选择订单状态" @change="getOrderList"
                style="width: 200px; margin-right: 20px;">
                <el-option label="全部" value=""></el-option>
                <el-option label="待支付" value="0"></el-option>
                <el-option label="待发货" value="1"></el-option>
                <el-option label="待收货" value="2"></el-option>
                <el-option label="已完成" value="3"></el-option>
                <el-option label="已退款" value="4"></el-option>
            </el-select>
            <el-button type="primary" @click="exportOrder" style="margin-left: auto;">
                导出订单Excel
            </el-button>
        </div>

        <!-- 订单列表 -->
        <el-table :data="orderList" border stripe>
            <el-table-column label="订单编号" prop="id" width="180"></el-table-column>
            <el-table-column label="商品信息" width="300">
                <template v-slot="{ row }">
                    <div class="goods-item" v-for="(goods, idx) in row.goodsList" :key="idx">
                        <img v-lazy="{ src: goods.image, width: 40, height: 40 }" :alt="goods.name" class="goods-img">
                        <div class="goods-name">{{ goods.name }} x {{ goods.count }}</div>
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="订单金额">
                <template v-slot="{ row }">{{ formatPrice(row.totalPrice) }}</template>
            </el-table-column>
            <el-table-column label="订单状态">
                <template v-slot="{ row }">
                    <el-tag :type="statusMap[row.status]?.type || 'default'">
                        {{ statusMap[row.status]?.label || '未知状态' }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="创建时间" prop="createTime">
                <template v-slot="{ row }">{{ formatDate(row.createTime) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="200">
                <template v-slot="{ row }">
                    <el-button type="text" v-if="row.status === 2" @click="confirmReceipt(row.id)">
                        确认收货
                    </el-button>
                    <el-button type="text" color="#ff4d4f" v-if="[1, 2].includes(row.status)"
                        @click="applyRefund(row.id)">
                        申请退款
                    </el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页 -->
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="page"
            :page-sizes="[10, 20, 50]" :page-size="size" layout="total, sizes, prev, pager, next, jumper"
            :total="orderTotal" style="margin-top: 20px; text-align: right;"></el-pagination>

        <!-- ECharts -->
        <div class="chart-container" style="margin-top: 40px;">
            <h3>近30日订单趋势</h3>
            <div id="orderChart" style="width: 100%; height: 300px;"></div>
        </div>
    </div>
</template>

<style scoped>
.order-container {
    width: 1200px;
    margin: 80px auto 0;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    margin-bottom: 50px;
}

.order-header {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
}

.goods-item {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 5px;
}

.goods-img {
    width: 40px;
    height: 40px;
    object-fit: cover;
}

.goods-name {
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 200px;
}

.chart-container {
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
}
</style>