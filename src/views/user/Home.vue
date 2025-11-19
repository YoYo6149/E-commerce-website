<script setup>
import { ref, watch } from 'vue';
import { debounce } from 'lodash';
import GoodsList from '@/components/user/GoodsList.vue';

const searchInput = ref('');
const searchKeyword = ref('');

const triggerSearch = () => {
  searchKeyword.value = searchInput.value.trim();
};

const debouncedTrigger = debounce(triggerSearch, 300);

const handleSearch = () => {
  debouncedTrigger.cancel();
  triggerSearch();
};

watch(searchInput, () => {
  debouncedTrigger();
});
</script>

<template>
  <div class="home-container">
    <!-- 搜索栏 -->
    <div class="search-container">
      <el-input v-model="searchInput" placeholder="输入商品名称搜索" clearable class="search-input" @clear="handleSearch"
        @keydown.enter="handleSearch">
        <template #append>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </template>
      </el-input>
    </div>

    <!-- 商品列表 -->
    <div class="goods-container">
      <GoodsList :search-key="searchKeyword" />
    </div>
  </div>
</template>

<style scoped>
.home-container {
  width: 1200px;
  margin: 0 auto;
  padding: 20px 0;
}

.search-container {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.search-input {
  width: 600px;
}

.goods-container {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}
</style>