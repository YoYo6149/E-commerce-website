<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useAdminStore } from '@/store/adminStore';

const adminStore = useAdminStore();

const filters = reactive({
    page: 1,
    size: 10,
    status: '',
    keyword: ''
});

const loading = ref(false);

const usersList = computed(() => adminStore.usersList);
const usersTotal = computed(() => adminStore.usersTotal);

const statusOptions = [
    { label: '全部状态', value: '' },
    { label: '启用', value: 1 },
    { label: '禁用', value: 0 }
];

const roleTagMap = {
    admin: { type: 'warning', text: '管理员' },
    user: { type: 'info', text: '普通用户' }
};

const statusTagMap = {
    1: { type: 'success', text: '启用' },
    0: { type: 'danger', text: '禁用' }
};

const getQueryParams = () => ({
    page: filters.page,
    size: filters.size,
    status: filters.status,
    keyword: filters.keyword.trim()
});

const fetchUsers = async () => {
    loading.value = true;
    try {
        await adminStore.getUsersList(getQueryParams());
    } finally {
        loading.value = false;
    }
};

const handleSearch = () => {
    filters.page = 1;
    fetchUsers();
};

const resetFilters = () => {
    filters.page = 1;
    filters.status = '';
    filters.keyword = '';
    fetchUsers();
};

const handleSizeChange = (size) => {
    filters.size = size;
    filters.page = 1;
    fetchUsers();
};

const handleCurrentChange = (page) => {
    filters.page = page;
    fetchUsers();
};

const handleToggleStatus = async (row) => {
    if (row.id === '1') {
        ElMessage.warning('管理员账号不可禁用');
        return;
    }
    const targetStatus = row.status === 1 ? 0 : 1;
    const actionText = targetStatus === 1 ? '启用' : '禁用';
    try {
        await ElMessageBox.confirm(
            `确认要${actionText}用户「${row.username}」吗？`,
            '提示',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }
        );
        await adminStore.updateUserStatus(
            { id: row.id, status: targetStatus },
            getQueryParams()
        );
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error(`${actionText}失败，请稍后重试`);
            console.error(error);
        }
    }
};

onMounted(() => {
    document.title = '用户管理';
    fetchUsers();
});
</script>

<template>
    <div class="admin-users">
        <div class="header">
            <h2>用户管理</h2>
            <div class="filters">
                <el-input v-model="filters.keyword" placeholder="用户名 / 手机号 / 邮箱" clearable @keydown.enter="handleSearch"
                    style="width: 240px" />
                <el-select v-model="filters.status" placeholder="账号状态" clearable style="width: 160px">
                    <el-option v-for="item in statusOptions" :key="item.value" :label="item.label"
                        :value="item.value" />
                </el-select>
                <el-button type="primary" @click="handleSearch">搜索</el-button>
                <el-button @click="resetFilters">重置</el-button>
            </div>
        </div>

        <el-table :data="usersList" border stripe v-loading="loading">
            <el-table-column prop="id" label="用户ID" width="120" />
            <el-table-column prop="username" label="用户名" width="140" />
            <el-table-column prop="role" label="角色" width="120">
                <template #default="{ row }">
                    <el-tag :type="roleTagMap[row.role]?.type">
                        {{ roleTagMap[row.role]?.text || '未知' }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="phone" label="手机号" width="160" />
            <el-table-column prop="email" label="邮箱" min-width="200" />
            <el-table-column label="状态" width="120">
                <template #default="{ row }">
                    <el-tag :type="statusTagMap[row.status]?.type">
                        {{ statusTagMap[row.status]?.text || '未知' }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="createTime" label="注册时间" width="200" />
            <el-table-column label="操作" width="160" fixed="right">
                <template #default="{ row }">
                    <el-button type="primary" text :disabled="row.id === '1'" @click="handleToggleStatus(row)">
                        {{ row.status === 1 ? '禁用' : '启用' }}
                    </el-button>
                </template>
            </el-table-column>
        </el-table>

        <el-pagination class="pager" :current-page="filters.page" :page-size="filters.size" :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper" :total="usersTotal" @size-change="handleSizeChange"
            @current-change="handleCurrentChange" />
    </div>
</template>

<style scoped>
.admin-users {
    width: 100%;
    height: 100%;
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
}

.filters {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    align-items: center;
}

.pager {
    margin-left: auto;
    padding-top: 8px;
}
</style>