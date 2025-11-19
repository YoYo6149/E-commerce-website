<template>
  <router-view :key="$route.fullPath" />
</template>

<script setup>
import '@/assets/css/global.css';
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  background: #f5f5f5;
  color: #333;
}
</style>