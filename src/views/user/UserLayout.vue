<script setup>
import Navbar from '@/components/user/Navbar.vue';
</script>

<template>
    <div class="user-layout">
        <Navbar />
        <div class="content-container">
            <router-view />
        </div>
    </div>
</template>

<style scoped>
.user-layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.content-container {
    flex: 1;
    padding-top: 60px;
    background-color: #f5f5f5;
}
</style>