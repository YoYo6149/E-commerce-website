<script setup>
import { ref, onMounted, watch } from 'vue';
import { useAdminStore } from '@/store/adminStore';
import GoodsForm from '@/components/admin/GoodsForm.vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { debounce } from 'lodash';


const adminStore = useAdminStore();
const page = ref(1);
const size = ref(10);
const searchInput = ref('');
const searchKeyword = ref('');
const goodsList = ref([]);
const goodsTotal = ref(0);
const dialogVisible = ref(false);
const dialogType = ref('add');
const formData = ref({
  name: '',
  price: 0,
  stock: 0,
  image: '',
  status: 1,
  description: ''
});

const getGoodsList = async () => {
  const params = {
    page: page.value,
    size: size.value,
    keyword: searchKeyword.value
  };
  await adminStore.getGoodsList(params);
  goodsList.value = adminStore.goodsList;
  goodsTotal.value = adminStore.goodsTotal;
};

const handleSizeChange = (val) => {
  size.value = val;
  getGoodsList();
};

const handleCurrentChange = (val) => {
  page.value = val;
  getGoodsList();
};

const handleAddGoods = () => {
  dialogType.value = 'add';
  formData.value = { name: '', price: 0, stock: 0, image: '', status: 1, description: '' };
  dialogVisible.value = true;
};

const handleEditGoods = (row) => {
  dialogType.value = 'edit';
  formData.value = { ...row };
  dialogVisible.value = true;
};

const handleFormSubmit = async (data) => {
  if (dialogType.value === 'add') {
    await adminStore.addGoods(data);
  } else {
    await adminStore.updateGoods(data);
  }
  dialogVisible.value = false;
  getGoodsList();
};

const handleDeleteGoods = async (goodsId) => {
  await ElMessageBox.confirm('确定删除该商品吗？删除后不可恢复！', '警告', {
    confirmButtonText: '确定',
    type: 'danger'
  });
  await adminStore.deleteGoods(goodsId);
  ElMessage.success('商品删除成功');
  getGoodsList();
};

const applySearch = () => {
  page.value = 1;
  searchKeyword.value = searchInput.value.trim();
  getGoodsList();
};

const debouncedSearch = debounce(() => {
  searchKeyword.value = searchInput.value.trim();
  getGoodsList();
}, 400);

watch(searchInput, () => {
  page.value = 1;
  debouncedSearch();
});

const handleSearch = () => {
  debouncedSearch.cancel();
  applySearch();
};

const handleClear = () => {
  searchInput.value = '';
  handleSearch();
};

onMounted(getGoodsList);
</script>

<template>
  <div class="admin-goods">
    <div class="header">
      <h2>商品管理</h2>
      <el-button type="primary" @click="handleAddGoods">添加商品</el-button>
    </div>
    <div class="search-bar">
      <el-input v-model="searchInput" placeholder="输入商品名称搜索" clearable style="width: 300px; margin-right: 20px;"
        @clear="handleClear" @keydown.enter="handleSearch"></el-input>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
    </div>
    <el-table :data="goodsList" border stripe>
      <el-table-column label="ID" prop="id" width="80"></el-table-column>
      <el-table-column label="商品图片" width="120">
        <template v-slot="{ row }">
          <img v-lazy="{ src: row.image, width: 80, height: 80 }" :alt="row.name" class="goods-img">
        </template>
      </el-table-column>
      <el-table-column label="商品名称" prop="name"></el-table-column>
      <el-table-column label="价格" prop="price">
        <template v-slot="{ row }">¥{{ row.price.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="库存" prop="stock"></el-table-column>
      <el-table-column label="状态" prop="status">
        <template v-slot="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template v-slot="{ row }">
          <el-button type="primary" size="small" @click="handleEditGoods(row)">
            编辑
          </el-button>
          <el-button type="danger" size="small" @click="handleDeleteGoods(row.id)" style="margin-left: 10px;">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="page"
      :page-sizes="[5, 10, 20]" :page-size="size" layout="total, sizes, prev, pager, next, jumper" :total="goodsTotal"
      style="margin-top: 20px; text-align: right;"></el-pagination>
    <el-dialog v-model="dialogVisible" :title="dialogType === 'add' ? '添加商品' : '编辑商品'" width="600px">
      <GoodsForm :form-data="formData" :dialog-type="dialogType" @submit="handleFormSubmit"></GoodsForm>
    </el-dialog>
  </div>
</template>

<style scoped>
.admin-goods {
  width: 100%;
  height: 100%;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.goods-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
}
</style>