<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { useAdminStore } from '@/store/adminStore';
import { valid } from 'mockjs';
import { ElMessage } from 'element-plus';

const adminStore = useAdminStore();
const statsData = ref({ goodsCount: 0, orderCount: 0, userCount: 0, todayRevenue: 0 });
let orderChart = null;

const getAdminStats = async () => {
    await adminStore.getAdminStats();
    statsData.value = adminStore.statsData;
    initOrderTrendChart();
};

const initOrderTrendChart = () => {
    // 获取元素DOM元素
    const chartDom = document.getElementById('orderTrendChart');
    // 初始化EChars实例
    orderChart = echarts.init(chartDom);
    // 通过option对象配置图标所有属性
    const option = {
        // 提示框 坐标轴触发
        tooltip: { trigger: 'axis' },
        // 图例
        legend: { 
            data: ['订单数量', '订单金额'] 
        },
        xAxis: {
            type: 'category',
            data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
        },
        yAxis: [
            { type: 'value', name: '订单数量' },
            { type: 'value', name: '金额（元）' }
        ],
        //系列数据
        series: [
            {
                name: '订单数量',
                type: 'bar',
                data: [120, 200, 150, 80, 70, 110, 130],
                // 指定当前系列（柱状图）对应左侧第0个y轴的配置项
                yAxisIndex: 0
            },
            {
                name: '订单金额',
                type: 'line',
                data: [12000, 20000, 15000, 8000, 7000, 11000, 13000],
                yAxisIndex: 1,
                itemStyle: { color: '#6366f1' }
            }
        ]
    };
    // 渲染显示
    orderChart.setOption(option);
};

const handleResize = () => {
    if (orderChart) orderChart.resize();
};

onMounted(() => {
    getAdminStats();
    window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
    if (orderChart) orderChart.dispose();
    window.removeEventListener('resize', handleResize);
});

</script>

<template>
    <div class="admin-home">
        <h2>管理后台首页</h2>
        <div class="stats-card">
            <el-card class="stat-item" shadow="hover">
                <div class="stat-icon goods-icon"></div>
                <div class="stat-info">
                    <div class="stat-label">商品总数</div>
                    <div class="stat-value">{{ statsData.goodsCount }}</div>
                </div>
            </el-card>
            <el-card class="stat-item" shadow="hover">
                <div class="stat-icon order-icon"></div>
                <div class="stat-info">
                    <div class="stat-label">订单总数</div>
                    <div class="stat-value">{{ statsData.orderCount }}</div>
                </div>
            </el-card>
            <el-card class="stat-item" shadow="hover">
                <div class="stat-icon user-icon"></div>
                <div class="stat-info">
                    <div class="stat-label">用户总数</div>
                    <div class="stat-value">{{ statsData.userCount }}</div>
                </div>
            </el-card>
            <el-card class="stat-item" shadow="hover">
                <div class="stat-icon revenue-icon"></div>
                <div class="stat-info">
                    <div class="stat-label">今日营收</div>
                    <div class="stat-value">¥{{ statsData.todayRevenue.toFixed(2) }}</div>
                </div>
            </el-card>
        </div>
        <div class="chart-container">
            <h3>近7日订单趋势</h3>
            <div id="orderTrendChart" style="width: 100%; height: 400px;"></div>
        </div>
    </div>
</template>

<style scoped>
.admin-home {
    width: 100%;
    height: 100%;
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.stats-card {
    display: flex;
    gap: 20px;
    margin: 30px 0;
}

.stat-item {
    flex: 1;
    height: 150px;
    display: flex;
    align-items: center;
    padding: 0 20px;
}

.stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    margin-right: 20px;
}

.goods-icon {
    background: #6366f1;
    background-image: url('@/assets/icons/goods-icon.png');
    background-size: 40px;
    background-repeat: no-repeat;
    background-position: center;
}

.order-icon {
    background: #10b981;
    background-image: url('@/assets/icons/order-icon.png');
    background-size: 40px;
    background-repeat: no-repeat;
    background-position: center;
}

.user-icon {
    background: #f59e0b;
    background-image: url('@/assets/icons/user-icon.png');
    background-size: 40px;
    background-repeat: no-repeat;
    background-position: center;
}

.revenue-icon {
    background: #ef4444;
    background-image: url('@/assets/icons/revenue-icon.png');
    background-size: 40px;
    background-repeat: no-repeat;
    background-position: center;
}

.stat-label {
    font-size: 14px;
    color: #666;
    margin-bottom: 10px;
}

.stat-value {
    font-size: 24px;
    font-weight: bold;
    color: #333;
}

.chart-container {
    margin-top: 40px;
}
</style>