<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useUserStore } from '@/store/userStore';

const userStore = useUserStore();
const userInfo = userStore.userInfo;
const isHidden = ref(false);
let lastScrollTop = 0;

const handleScroll = () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    if (scrollTop > 50 && scrollTop > lastScrollTop) {
        isHidden.value = true;
    } else {
        isHidden.value = false;
    }
    lastScrollTop = scrollTop;
};

const handleLogout = () => {
    userStore.logout();
};

onMounted(() => window.addEventListener('scroll', handleScroll));
onUnmounted(() => window.removeEventListener('scroll', handleScroll));
</script>

<template>
    <div class="navbar" :class="{ 'navbar-hidden': isHidden }">
        <div class="container">
            <router-link to="/" class="logo">电商平台</router-link>
            <div class="nav-menu">
                <router-link to="/" :class="{ active: $route.path === '/' }">首页</router-link>
                <router-link to="/cart" :class="{ active: $route.path === '/cart' }">购物车</router-link>
                <router-link to="/order" :class="{ active: $route.path === '/order' }">我的订单</router-link>
                <router-link to="/user-center" :class="{ active: $route.path === '/user-center' }">个人中心</router-link>
            </div>
            <div class="user-info">
                <template v-if="userInfo.username">
                    <span class="username">{{ userInfo.username }}</span>
                    <button class="logout-btn" @click="handleLogout">退出登录</button>
                </template>
                <router-link to="/login" v-else>登录</router-link>
            </div>
        </div>
    </div>
</template>

<style scoped>
.navbar {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 60px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease;
    z-index: 999;
}

.navbar-hidden {
    transform: translateY(-100%);
}

.container {
    width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 100%;
}

.logo {
    font-size: 20px;
    font-weight: bold;
    color: #27ae60;
    text-decoration: none;
}

.nav-menu {
    display: flex;
    gap: 30px;
}

.nav-menu a {
    text-decoration: none;
    color: #333;
    font-size: 14px;
}

.nav-menu a.active {
    color: #27ae60;
}

.user-info {
    font-size: 14px;
    color: #333;
    display: flex;
    align-items: center;
    gap: 12px;
}

.logout-btn {
    border: none;
    background: #f64c71;
    color: #fff;
    padding: 6px 16px;
    border-radius: 999px;
    cursor: pointer;
    font-size: 13px;
    transition: opacity 0.2s ease;
}

.logout-btn:hover {
    opacity: 0.9;
}

.username {
    font-weight: 500;
}
</style>