<template>
    <el-form :model="formData" ref="formRef" :rules="rules" label-width="100px" class="goods-form">
        <el-form-item label="商品名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入商品名称"></el-input>
        </el-form-item>

        <el-form-item label="商品价格" prop="price">
            <el-input v-model="formData.price" type="number" min="0" step="0.01" placeholder="请输入商品价格（元）"></el-input>
        </el-form-item>

        <el-form-item label="商品库存" prop="stock">
            <el-input v-model="formData.stock" type="number" min="0" placeholder="请输入商品库存"></el-input>
        </el-form-item>

        <el-form-item label="商品图片" prop="image">
            <el-upload class="upload-demo" :action="uploadUrl" :on-success="handleUploadSuccess"
                :before-upload="handleBeforeUpload" :file-list="fileList" list-type="picture-card">
                <i class="el-icon-plus"></i>
            </el-upload>
            <el-input v-model="formData.image" placeholder="图片上传后自动填充地址" style="margin-top: 10px;" readonly></el-input>
        </el-form-item>

        <el-form-item label="商品状态" prop="status">
            <el-select v-model="formData.status" placeholder="请选择商品状态">
                <el-option label="上架" value="1"></el-option>
                <el-option label="下架" value="0"></el-option>
            </el-select>
        </el-form-item>

        <el-form-item label="商品描述" prop="description">
            <div id="editor" style="height: 300px;"></div>
        </el-form-item>

        <el-form-item>
            <el-button type="primary" @click="handleSubmit">提交</el-button>
            <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
    </el-form>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { ElMessage } from 'element-plus';
import WangEditor from 'wangeditor';

const props = defineProps({
    formData: {
        type: Object,
        default: () => ({
            name: '',
            price: 0,
            stock: 0,
            image: '',
            status: '1',
            description: ''
        })
    },
    dialogType: {
        type: String,
        default: 'add'
    }
});

const emit = defineEmits(['submit', 'cancel']);
const formRef = ref(null);
const editor = ref(null);
const fileList = ref([]);
// 图片上传接口
const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/admin/upload/image';

// 表单校验规则
const rules = {
    name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
    price: [{ required: true, message: '请输入商品价格', trigger: 'blur' }],
    stock: [{ required: true, message: '请输入商品库存', trigger: 'blur' }],
    image: [{ required: true, message: '请上传商品图片', trigger: 'blur' }],
    status: [{ required: true, message: '请选择商品状态', trigger: 'change' }],
    description: [{ required: true, message: '请输入商品描述', trigger: 'blur' }]
};

// 初始化富文本编辑器
const initEditor = () => {
    editor.value = new WangEditor('#editor');
    // 配置图片上传
    editor.value.config.uploadImgServer = uploadUrl;
    editor.value.config.uploadImgParams = {
        token: sessionStorage.getItem('user') ? JSON.parse(sessionStorage.getItem('user')).token : ''
    };
    editor.value.config.uploadImgFieldName = 'file';
    editor.value.config.uploadImgHeaders = {
        'Authorization': `Bearer ${sessionStorage.getItem('user') ? JSON.parse(sessionStorage.getItem('user')).token : ''}`
    };
    // 上传成功回调
    editor.value.config.uploadImgSuccessCallback = (xhr, editor, result) => {
        if (result.code === 200) {
            ElMessage.success('图片上传成功');
        } else {
            ElMessage.error('图片上传失败：' + result.msg);
        }
    };
    // 编辑模式回显内容
    if (props.dialogType === 'edit' && props.formData.description) {
        editor.value.txt.html(props.formData.description);
    }
    editor.value.create();
};

// 图片上传前校验
const handleBeforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isImage) {
        ElMessage.error('请上传图片文件');
        return false;
    }
    if (!isLt2M) {
        ElMessage.error('图片大小不能超过2MB');
        return false;
    }
    return true;
};

// 图片上传成功
const handleUploadSuccess = (response) => {
    if (response.code === 200) {
        formRef.value.model.image = response.data.url;
        ElMessage.success('图片上传成功');
    }
};

// 提交表单
const handleSubmit = () => {
    formRef.value.validate((isValid) => {
        if (isValid) {
            const description = editor.value.txt.html();
            const submitData = { ...props.formData, description };
            emit('submit', submitData);
        }
    });
};

// 取消表单
const handleCancel = () => {
    emit('cancel');
};

// 监听表单数据变化
watch(() => props.formData, (newVal) => {
    if (props.dialogType === 'edit' && editor.value) {
        editor.value.txt.html(newVal.description);
        formRef.value.model.image = newVal.image;
    }
}, { deep: true });

// 初始化/销毁编辑器
onMounted(initEditor);
onUnmounted(() => {
    if (editor.value) {
        editor.value.destroy();
    }
});
</script>

<style scoped>
.goods-form {
    padding: 10px;
}

.upload-demo {
    margin-bottom: 10px;
}
</style>