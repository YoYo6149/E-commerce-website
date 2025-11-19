<script setup>
import { WarningFilled } from '@element-plus/icons-vue';
</script>


<template>
    <div class="not-found-container">
        <div class="not-found-content">
            <div class="error-icon">
                <el-icon size="80" color="#ff4d4f">
                    <WarningFilled />
                </el-icon>
            </div>
            <h1 class="error-code">404</h1>
            <p class="error-desc">抱歉，您访问的页面不存在或已被删除</p>
            <el-button type="primary" @click="$router.push('/')" class="back-btn">
                返回首页
            </el-button>
        </div>
    </div>
</template>

<style scoped>
.not-found-container {
    width: 100%;
    height: 100vh;
    background-color: #f5f5f5;
    display: flex;
    justify-content: center;
    align-items: center;
}

.not-found-content {
    text-align: center;
    padding: 50px 30px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.error-icon {
    margin-bottom: 20px;
}

.error-code {
    font-size: 60px;
    font-weight: 700;
    color: #ff4d4f;
    margin-bottom: 15px;
}

.error-desc {
    font-size: 16px;
    color: #666;
    margin-bottom: 30px;
}

.back-btn {
    width: 140px;
    height: 40px;
    font-size: 14px;
}
</style>