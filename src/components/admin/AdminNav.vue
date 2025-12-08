<script setup>
import { useUserStore } from '@/store/userStore';
import { useRoute, useRouter } from 'vue-router';
import { HomeFilled, GoodsFilled, UserFilled, List } from '@element-plus/icons-vue';

const userStore = useUserStore();
const route = useRoute();
const router = useRouter();
const userInfo = userStore.userInfo;

const isActive = (path) => route.path === path ? 'active' : '';

const handleLogout = () => {
    userStore.logout();
    router.push('/login');
};
</script>

<template>
    <div class="admin-nav">
        <div class="logo">电商管理后台</div>
        <div class="user-info">
            <span class="username">{{ userInfo.username }}</span>
            <el-button type="text" color="#ff4d4f" @click="handleLogout">
                退出登录
            </el-button>
        </div>
        <div class="menu-list">
            <router-link to="/admin/home" :class="isActive('/admin/home')">
                <el-icon>
                    <HomeFilled />
                </el-icon>
                <span>首页</span>
            </router-link>
            <router-link to="/admin/goods" :class="isActive('/admin/goods')">
                <el-icon>
                    <GoodsFilled />
                </el-icon>
                <span>商品管理</span>
            </router-link>
            <router-link to="/admin/orders" :class="isActive('/admin/orders')">
                <el-icon>
                    <List />
                </el-icon>
                <span>订单管理</span>
            </router-link>
            <router-link to="/admin/users" :class="isActive('/admin/users')">
                <el-icon>
                    <UserFilled />
                </el-icon>
                <span>用户管理</span>
            </router-link>
        </div>
    </div>
</template>

<style scoped>
.admin-nav {
    width: 220px;
    height: 100vh;
    background: #27272a;
    color: #fff;
    display: flex;
    flex-direction: column;
    padding-top: 20px;
    position: fixed;
    left: 0;
}

.logo {
    font-size: 18px;
    font-weight: bold;
    text-align: center;
    padding: 0 20px 20px;
    border-bottom: 1px solid #444;
    margin-bottom: 20px;
}

.user-info {
    padding: 0 20px 20px;
    border-bottom: 1px solid #444;
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.username {
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 120px;
}

.menu-list {
    flex: 1;
    padding: 0 10px;
}

.menu-list :deep(a) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 12px 20px;
    border-radius: 8px;
    color: #ccc;
    text-decoration: none;
    margin-bottom: 8px;
    transition: all 0.3s;
}

.menu-list :deep(a:hover) {
    background: #3f3f46;
    color: #fff;
}

.menu-list :deep(a.active) {
    background: #6366f1;
    color: #fff;
}

.menu-list :deep(span) {
    color: inherit;
    display: block;
    text-align: center;
}

.menu-list :deep(.el-icon) {
    font-size: 16px;
}
</style>