<template>
  <div class="field-assertion-editor">
    <div
      v-for="(item, index) in items"
      :key="index"
      class="assertion-row"
    >
      <el-card shadow="hover" size="small" class="assertion-card">
        <div class="assertion-row-content">
          <el-input
            v-model="item.path"
            placeholder="JSON 路径 (如 data.id)"
            size="small"
            class="path-input"
            @input="emitChange"
          />
          <el-select
            v-model="item.mode"
            placeholder="断言方式"
            size="small"
            class="mode-select"
            @change="onModeChange(index)"
          >
            <el-option label="相等 (eq)" value="eq" />
            <el-option label="包含 (contains)" value="contains" />
            <el-option label="属于 (in)" value="in" />
            <el-option label="正则 (regex)" value="regex" />
            <el-option label="存在 (exists)" value="exists" />
          </el-select>

          <el-input
            v-if="item.mode !== 'exists' && item.mode !== 'in'"
            v-model="item.expected"
            placeholder="期望值"
            size="small"
            class="expected-input"
            @input="emitChange"
          />

          <el-input
            v-if="item.mode === 'in'"
            v-model="item.expectedListStr"
            placeholder="多个值用逗号分隔"
            size="small"
            class="expected-input"
            @input="emitChange"
          />

          <el-button
            type="danger"
            :icon="Delete"
            circle
            size="small"
            @click="removeItem(index)"
          />
        </div>
      </el-card>
    </div>

    <el-button
      type="primary"
      :icon="Plus"
      size="small"
      @click="addItem"
    >
      添加断言
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import type { FieldAssertion, FieldAssertionMode } from '@/types/interface'

interface AssertionItem {
  path: string
  mode: FieldAssertionMode
  expected: string
  expectedListStr: string
}

const props = defineProps<{
  modelValue: FieldAssertion[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: FieldAssertion[]]
}>()

const items = ref<AssertionItem[]>([])

function initFromProps(): void {
  const source = props.modelValue
  if (source && Array.isArray(source)) {
    items.value = source.map((a: FieldAssertion) => ({
      path: a.path || '',
      mode: a.mode || 'eq',
      expected: a.expected || '',
      expectedListStr: a.expected_list ? a.expected_list.join(', ') : '',
    }))
  } else {
    items.value = []
  }
}

function emitChange(): void {
  const result: FieldAssertion[] = items.value
    .filter((item) => item.path.trim())
    .map((item) => {
      const assertion: FieldAssertion = {
        path: item.path.trim(),
        mode: item.mode,
      }
      if (item.mode === 'in') {
        assertion.expected_list = item.expectedListStr
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
      } else if (item.mode !== 'exists') {
        assertion.expected = item.expected
      }
      return assertion
    })

  emit('update:modelValue', result)
}

function addItem(): void {
  items.value.push({
    path: '',
    mode: 'eq',
    expected: '',
    expectedListStr: '',
  })
}

function removeItem(index: number): void {
  items.value.splice(index, 1)
  emitChange()
}

function onModeChange(index: number): void {
  // Clear irrelevant fields when mode changes
  const item = items.value[index]
  if (item.mode === 'exists') {
    item.expected = ''
    item.expectedListStr = ''
  } else if (item.mode === 'in') {
    item.expected = ''
  } else {
    item.expectedListStr = ''
  }
  emitChange()
}

watch(() => props.modelValue, () => {
  initFromProps()
}, { deep: true })

onMounted(() => {
  initFromProps()
})
</script>

<style scoped>
.field-assertion-editor {
  width: 100%;
}

.assertion-row {
  margin-bottom: 8px;
}

.assertion-card {
  border: 1px solid #e4e7ed;
}

.assertion-row-content {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.path-input {
  flex: 2;
  min-width: 160px;
}

.mode-select {
  width: 140px;
  flex-shrink: 0;
}

.expected-input {
  flex: 2;
  min-width: 160px;
}
</style>
