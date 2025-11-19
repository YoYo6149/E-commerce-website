<template>
    <div class="admin-layout">
        <AdminNav />
        <div class="content-container">
            <router-view />
        </div>
    </div>
</template>

<script setup>
import AdminNav from '@/components/admin/AdminNav.vue';
</script>

<style scoped>
.admin-layout {
    min-height: 100vh;
    display: flex;
}

.content-container {
    margin-left: 220px;
    padding: 20px;
    flex: 1;
    background-color: #f5f5f5;
}
</style>