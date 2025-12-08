<script setup>
import { ref, onMounted } from 'vue';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';

const userStore = useUserStore();
const { userInfo } = userStore;
const userFormRef = ref(null);
const avatarFileList = ref([]);
const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const uploadUrl = `${VITE_API_BASE_URL}${VITE_API_BASE_URL ? '/' : ''}api/user/upload/avatar`;

const userForm = ref({
    username: '',
    phone: '',
    email: '',
    address: ''
});

const userRules = {
    phone: [
        { required: true, message: '请输入手机号', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
    ],
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { pattern: /^[\w.-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9]+$/, message: '请输入正确的邮箱', trigger: 'blur' }
    ],
    address: [{ required: true, message: '请输入收货地址', trigger: 'blur' }]
};

const getUserInfo = async () => {
    try {
        await userStore.getUserInfo();
        const info = userStore.userInfo;
        userForm.value = {
            username: info.username,
            phone: info.phone || '',
            email: info.email || '',
            address: info.address || ''
        };
        // 同步头像到上传组件的文件列表
        if (info.avatar) {
            avatarFileList.value = [
                {
                    url: info.avatar,
                    name: '当前头像',
                    status: 'success'
                }
            ];
        }
    } catch (error) {
        ElMessage.error('加载个人信息失败');
        console.error(error);
    }
};

const handleBeforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isImage) {
        ElMessage.error('请上传图片文件');
        return false;
    }
    if (!isLt2M) {
        ElMessage.error('头像大小不能超过2MB');
        return false;
    }
    return true;
};

const handleAvatarSuccess = (response) => {
    if (response.code === 200) {
        userStore.userInfo.avatar = response.data.url;
        ElMessage.success('头像上传成功');
    }
};

const handleUpdateInfo = async () => {
    userFormRef.value.validate(async (isValid) => {
        if (isValid) {
            const updateData = {
                ...userForm.value,
                avatar: userStore.userInfo.avatar
            };
            await userStore.updateUserInfo(updateData);
        }
    });
};

onMounted(getUserInfo);
</script>

<template>
    <div class="user-center">
        <h2>个人中心</h2>
        <div class="user-info-card">
            <el-upload class="avatar-uploader" :action="uploadUrl" :on-success="handleAvatarSuccess"
                :before-upload="handleBeforeUpload" :file-list="avatarFileList" list-type="picture-card">
                <img v-if="userInfo?.avatar"
                    v-lazy="{ src: userInfo?.avatar || 'https://picsum.photos/100/default', width: 150, height: 150 }"
                    class="avatar">
                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
            <el-form :model="userForm" ref="userFormRef" :rules="userRules" label-width="120px" class="user-form">
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="userForm.username" readonly></el-input>
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                    <el-input v-model="userForm.phone" placeholder="请输入手机号"></el-input>
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                    <el-input v-model="userForm.email" placeholder="请输入邮箱"></el-input>
                </el-form-item>
                <el-form-item label="地址" prop="address">
                    <el-input v-model="userForm.address" placeholder="请输入收货地址"></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="handleUpdateInfo">保存修改</el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>

<style scoped>
.user-center {
    width: 1200px;
    margin: 80px auto 0;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    margin-bottom: 50px;
}

.user-info-card {
    display: flex;
    gap: 50px;
    margin-top: 30px;
}

.avatar-upload {
    margin-top: 20px;
}

.avatar {
    width: 150px;
    height: 150px;
    border-radius: 50%;
    object-fit: cover;
}

.avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 150px;
    height: 150px;
    line-height: 150px;
    text-align: center;
}

.user-form {
    flex: 1;
    margin-top: 20px;
}
</style>