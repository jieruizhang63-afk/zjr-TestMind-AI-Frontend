<template>
  <div class="params-editor">
    <el-radio-group
      v-model="mode"
      size="small"
      class="mode-switch mb-16"
      @change="onModeChange"
    >
      <el-radio-button value="simple">简单模式</el-radio-button>
      <el-radio-button value="advanced">高级模式</el-radio-button>
    </el-radio-group>

    <!-- Simple mode: key-value pairs -->
    <KeyValueEditor
      v-if="mode === 'simple'"
      :model-value="simpleParams"
      @update:model-value="onSimpleChange"
    />

    <!-- Advanced mode: structured param items -->
    <div v-else class="advanced-mode">
      <el-table :data="advancedItems" border size="small" style="width: 100%">
        <el-table-column label="参数名" min-width="120">
          <template #default="{ row, $index }">
            <el-input
              v-model="row.name"
              placeholder="参数名"
              size="small"
              @input="emitAdvanced"
            />
          </template>
        </el-table-column>
        <el-table-column label="位置" width="100">
          <template #default="{ row, $index }">
            <el-select
              v-model="row.in"
              size="small"
              @change="emitAdvanced"
            >
              <el-option label="query" value="query" />
              <el-option label="header" value="header" />
              <el-option label="path" value="path" />
              <el-option label="body" value="body" />
              <el-option label="form" value="form" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="必填" width="70" align="center">
          <template #default="{ row, $index }">
            <el-checkbox
              v-model="row.required"
              size="small"
              @change="emitAdvanced"
            />
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100">
          <template #default="{ row, $index }">
            <el-input
              v-model="row.param_type"
              placeholder="类型"
              size="small"
              @input="emitAdvanced"
            />
          </template>
        </el-table-column>
        <el-table-column label="描述" min-width="140">
          <template #default="{ row, $index }">
            <el-input
              v-model="row.description"
              placeholder="描述"
              size="small"
              @input="emitAdvanced"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center">
          <template #default="{ $index }">
            <el-button
              type="danger"
              :icon="Delete"
              circle
              size="small"
              @click="removeAdvancedItem($index)"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-button
        type="primary"
        :icon="Plus"
        size="small"
        class="mt-16"
        @click="addAdvancedItem"
      >
        添加参数
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import KeyValueEditor from './KeyValueEditor.vue'
import type { RequestParamItem } from '@/types/interface'

interface AdvancedItem {
  name: string
  in: 'query' | 'header' | 'path' | 'body' | 'form'
  required: boolean
  param_type: string
  description: string
}

const props = defineProps<{
  modelValue: Record<string, unknown> | RequestParamItem[] | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown> | RequestParamItem[] | null]
}>()

type EditorMode = 'simple' | 'advanced'
const mode = ref<EditorMode>('simple')

const simpleParams = ref<Record<string, string> | null>(null)
const advancedItems = ref<AdvancedItem[]>([])

function detectMode(val: Record<string, unknown> | RequestParamItem[] | null): EditorMode {
  if (!val) return 'simple'
  if (Array.isArray(val)) return 'advanced'
  // If it's an object, check if it looks like advanced format
  if (typeof val === 'object') {
    const keys = Object.keys(val)
    // If the first value in the object looks like a param item, treat as advanced
    const firstVal = val[keys[0]]
    if (firstVal && typeof firstVal === 'object' && !Array.isArray(firstVal)) {
      const item = firstVal as Record<string, unknown>
      if ('in' in item || 'required' in item) {
        return 'advanced'
      }
    }
    return 'simple'
  }
  return 'simple'
}

function initFromProps(): void {
  const val = props.modelValue
  const detected = detectMode(val)
  mode.value = detected

  if (detected === 'simple') {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const kv: Record<string, string> = {}
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        kv[k] = String(v ?? '')
      }
      simpleParams.value = kv
    } else {
      simpleParams.value = null
    }
  } else {
    if (Array.isArray(val)) {
      advancedItems.value = val.map((item: RequestParamItem) => ({
        name: item.name || '',
        in: item.in || 'query',
        required: item.required || false,
        param_type: item.param_type || '',
        description: item.description || '',
      }))
    } else if (val && typeof val === 'object') {
      // Convert object to advanced items
      advancedItems.value = Object.entries(val as Record<string, unknown>).map(([name, item]) => {
        const obj = item as Record<string, unknown>
        return {
          name,
          in: (obj.in as AdvancedItem['in']) || 'query',
          required: !!obj.required,
          param_type: String(obj.param_type || obj.type || ''),
          description: String(obj.description || ''),
        }
      })
    } else {
      advancedItems.value = []
    }
  }
}

function onSimpleChange(val: Record<string, string> | null): void {
  simpleParams.value = val
  emit('update:modelValue', val as Record<string, unknown> | null)
}

function emitAdvanced(): void {
  const items: RequestParamItem[] = advancedItems.value
    .filter((item) => item.name.trim())
    .map((item) => ({
      name: item.name.trim(),
      in: item.in,
      required: item.required,
      param_type: item.param_type || undefined,
      description: item.description || undefined,
    }))
  emit('update:modelValue', items.length > 0 ? items : null)
}

function addAdvancedItem(): void {
  advancedItems.value.push({
    name: '',
    in: 'query',
    required: false,
    param_type: '',
    description: '',
  })
}

function removeAdvancedItem(index: number): void {
  advancedItems.value.splice(index, 1)
  emitAdvanced()
}

function onModeChange(): void {
  if (mode.value === 'simple') {
    // Convert advanced to simple
    const kv: Record<string, string> = {}
    for (const item of advancedItems.value) {
      if (item.name.trim()) {
        kv[item.name.trim()] = ''
      }
    }
    simpleParams.value = Object.keys(kv).length > 0 ? kv : null
    emit('update:modelValue', simpleParams.value as Record<string, unknown> | null)
  } else {
    // Convert simple to advanced
    advancedItems.value = []
    if (simpleParams.value) {
      for (const [key] of Object.entries(simpleParams.value)) {
        advancedItems.value.push({
          name: key,
          in: 'query',
          required: false,
          param_type: '',
          description: '',
        })
      }
    }
    emitAdvanced()
  }
}

watch(() => props.modelValue, () => {
  initFromProps()
}, { deep: true })

onMounted(() => {
  initFromProps()
})
</script>

<style scoped>
.params-editor {
  width: 100%;
}

.mode-switch {
  width: 100%;
  justify-content: flex-start;
}

.advanced-mode {
  width: 100%;
}
</style>
