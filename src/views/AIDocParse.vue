<template>
  <div class="ai-doc-parse-container">
    <div class="page-header">
      <h2 class="page-title">AI 文档解析</h2>
      <p class="page-desc">上传 API 文档（Swagger/OpenAPI、Markdown、Word、PDF 等），AI 自动提取并创建接口定义</p>
    </div>

    <el-card shadow="never" class="main-card">
      <!-- 上传区域 -->
      <div class="upload-section">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          class="upload-area"
          drag
          :auto-upload="false"
          :accept="acceptFormats"
          :limit="1"
          :on-exceed="handleExceed"
          :on-remove="handleRemove"
          :on-change="handleFileChange"
        >
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <div class="upload-text">
            <p class="upload-hint">将文件拖到此处，或<em>点击上传</em></p>
            <p class="upload-formats">支持格式：.docx, .pdf, .md, .txt, .html, .json</p>
          </div>
        </el-upload>
      </div>

      <!-- 可选 base_url -->
      <el-form :model="form" label-width="100px" class="parse-form">
        <el-form-item label="Base URL">
          <el-input
            v-model="form.baseUrl"
            placeholder="可选：接口基础 URL，例如 https://api.example.com"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="parsing"
            :disabled="!form.file"
            @click="handleParse"
          >
            <el-icon v-if="!parsing"><MagicStick /></el-icon>
            {{ parsing ? '解析中...' : '开始解析' }}
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 解析结果 -->
      <div v-if="parseResult" class="result-section">
        <el-divider />
        <h3>解析结果</h3>

        <!-- 汇总卡片 -->
        <el-row :gutter="16" class="summary-cards">
          <el-col :span="8">
            <el-statistic title="总计" :value="parseResult.total">
              <template #prefix>
                <el-tag type="info" size="small">{{ parseResult.total }}</el-tag>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="已创建" :value="parseResult.created">
              <template #prefix>
                <el-tag type="success" size="small">{{ parseResult.created }}</el-tag>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="失败" :value="parseResult.failed">
              <template #prefix>
                <el-tag type="danger" size="small">{{ parseResult.failed }}</el-tag>
              </template>
            </el-statistic>
          </el-col>
        </el-row>

        <!-- 已创建接口列表 -->
        <div v-if="parseResult.interfaces.length > 0" class="result-table-section">
          <h4>已创建接口 ({{ parseResult.interfaces.length }})</h4>
          <el-table :data="parseResult.interfaces" border stripe size="small">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="name" label="接口名称" min-width="140" />
            <el-table-column prop="method" label="方法" width="80">
              <template #default="{ row }">
                <el-tag
                  :type="methodTagType(row.method)"
                  size="small"
                >
                  {{ row.method }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="path" label="路径" min-width="180" />
            <el-table-column prop="description" label="描述" min-width="160">
              <template #default="{ row }">
                {{ row.description || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 失败详情 -->
        <div v-if="parseResult.failed_details.length > 0" class="result-table-section">
          <h4 class="failed-title">失败详情 ({{ parseResult.failed_details.length }})</h4>
          <el-table :data="parseResult.failed_details" border stripe size="small">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="name" label="接口名称" min-width="160" />
            <el-table-column prop="reason" label="失败原因" min-width="200">
              <template #default="{ row }">
                <span class="failed-reason">{{ row.reason }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, MagicStick } from '@element-plus/icons-vue'
import type { UploadInstance, UploadFile } from 'element-plus'
import { aiApi } from '@/api/ai'
import type { ParseDocumentResp } from '@/types/ai'

const acceptFormats = '.docx,.pdf,.md,.txt,.html,.json'

const uploadRef = ref<UploadInstance>()
const fileList = ref<UploadFile[]>([])
const parsing = ref(false)
const parseResult = ref<ParseDocumentResp | null>(null)

const form = reactive({
  file: null as File | null,
  baseUrl: '',
})

function methodTagType(method: string): 'success' | 'warning' | 'danger' | 'info' | '' {
  const m = method.toUpperCase()
  if (m === 'GET') return 'success'
  if (m === 'POST') return 'primary'
  if (m === 'PUT') return 'warning'
  if (m === 'DELETE') return 'danger'
  if (m === 'PATCH') return 'info'
  return ''
}

function handleExceed(): void {
  ElMessage.warning('只能上传一个文件，请先移除已选文件')
}

function handleRemove(): void {
  form.file = null
}

function handleFileChange(file: UploadFile): void {
  form.file = file.raw ?? null
}

async function handleParse(): Promise<void> {
  if (!form.file) {
    ElMessage.warning('请先选择文件')
    return
  }

  parsing.value = true
  parseResult.value = null

  try {
    const formData = new FormData()
    formData.append('file', form.file)
    if (form.baseUrl) {
      formData.append('base_url', form.baseUrl)
    }
    const resp = await aiApi.parseDocument(formData)
    parseResult.value = resp

    if (resp.success) {
      ElMessage.success(`解析完成：共 ${resp.total} 个接口，成功创建 ${resp.created} 个`)
    } else {
      ElMessage.warning(`解析部分成功：${resp.created}/${resp.total} 个接口创建成功`)
    }
  } catch {
    // Error handled by axios interceptor
  } finally {
    parsing.value = false
  }
}
</script>

<style scoped>
.ai-doc-parse-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.main-card {
  border-radius: 8px;
}

.upload-section {
  margin-bottom: 20px;
}

.upload-area {
  width: 100%;
}

.upload-area :deep(.el-upload-dragger) {
  padding: 40px 20px;
}

.upload-icon {
  font-size: 48px;
  color: #409eff;
  margin-bottom: 8px;
}

.upload-text {
  text-align: center;
}

.upload-hint {
  font-size: 15px;
  color: #606266;
  margin: 0 0 8px 0;
}

.upload-hint em {
  color: #409eff;
  font-style: normal;
}

.upload-formats {
  font-size: 12px;
  color: #c0c4cc;
  margin: 0;
}

.parse-form {
  max-width: 500px;
}

.result-section {
  margin-top: 8px;
}

.result-section h3 {
  font-size: 17px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
}

.summary-cards {
  text-align: center;
}

.summary-cards :deep(.el-statistic__head) {
  font-size: 13px;
  color: #909399;
}

.summary-cards :deep(.el-statistic__content) {
  font-size: 32px;
  font-weight: 700;
}

.result-table-section {
  margin-top: 24px;
}

.result-table-section h4 {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 10px 0;
}

.failed-title {
  color: #f56c6c !important;
}

.failed-reason {
  color: #f56c6c;
  font-size: 13px;
}
</style>
