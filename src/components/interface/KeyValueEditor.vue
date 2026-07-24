<template>
  <div class="kv-editor">
    <div
      v-for="(entry, index) in entries"
      :key="index"
      class="kv-row"
    >
      <el-input
        v-model="entry.key"
        placeholder="参数名"
        class="kv-key"
        :disabled="disabled"
        @input="emitChange"
      />
      <el-input
        v-model="entry.value"
        placeholder="参数值"
        class="kv-value"
        :disabled="disabled"
        @input="emitChange"
      />
      <el-button
        v-if="!disabled"
        type="danger"
        :icon="Delete"
        circle
        size="small"
        @click="removeRow(index)"
      />
    </div>
    <el-button
      v-if="!disabled"
      type="primary"
      :icon="Plus"
      size="small"
      class="kv-add-btn"
      @click="addRow"
    >
      添加
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'

interface KvEntry {
  key: string
  value: string
}

const props = withDefaults(defineProps<{
  modelValue: Record<string, string> | null
  disabled?: boolean
}>(), {
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, string> | null]
}>()

const entries = ref<KvEntry[]>([])

function initFromProps(): void {
  const source = props.modelValue
  if (source && typeof source === 'object' && !Array.isArray(source)) {
    entries.value = Object.entries(source).map(([key, value]) => ({
      key,
      value: String(value),
    }))
  } else {
    entries.value = []
  }
}

function emitChange(): void {
  if (entries.value.length === 0) {
    emit('update:modelValue', null)
    return
  }

  const result: Record<string, string> = {}
  for (const entry of entries.value) {
    if (entry.key.trim()) {
      result[entry.key.trim()] = entry.value
    }
  }

  if (Object.keys(result).length === 0) {
    emit('update:modelValue', null)
  } else {
    emit('update:modelValue', result)
  }
}

function addRow(): void {
  entries.value.push({ key: '', value: '' })
}

function removeRow(index: number): void {
  entries.value.splice(index, 1)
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
.kv-editor {
  width: 100%;
}

.kv-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.kv-key {
  flex: 1;
  min-width: 120px;
}

.kv-value {
  flex: 2;
  min-width: 160px;
}

.kv-add-btn {
  margin-top: 4px;
}
</style>
