<template>
  <div class="json-editor">
    <div class="json-editor-toolbar">
      <el-button
        size="small"
        :icon="MagicStick"
        :disabled="readonly"
        @click="formatJson"
      >
        格式化
      </el-button>
      <span v-if="jsonError" class="json-error-msg">{{ jsonError }}</span>
    </div>
    <el-input
      :model-value="modelValue"
      type="textarea"
      :rows="computedRows"
      :readonly="readonly"
      :class="{ 'has-error': !!jsonError }"
      :style="{ height: height }"
      placeholder='{"key": "value"}'
      @update:model-value="handleInput"
      @blur="validate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { MagicStick } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  modelValue: string
  readonly?: boolean
  height?: string
}>(), {
  readonly: false,
  height: '200px',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const jsonError = ref<string | null>(null)

const computedRows = computed(() => {
  const lines = (props.modelValue || '').split('\n').length
  return Math.max(4, lines + 2)
})

function handleInput(value: string): void {
  jsonError.value = null
  emit('update:modelValue', value)
}

function validate(): void {
  if (!props.modelValue || !props.modelValue.trim()) {
    jsonError.value = null
    return
  }

  try {
    JSON.parse(props.modelValue)
    jsonError.value = null
  } catch (e) {
    jsonError.value = (e as Error).message
  }
}

function formatJson(): void {
  if (!props.modelValue || !props.modelValue.trim()) {
    return
  }

  try {
    const parsed = JSON.parse(props.modelValue)
    const formatted = JSON.stringify(parsed, null, 2)
    emit('update:modelValue', formatted)
    jsonError.value = null
  } catch (e) {
    jsonError.value = (e as Error).message
  }
}
</script>

<style scoped>
.json-editor {
  width: 100%;
}

.json-editor-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.json-error-msg {
  font-size: 12px;
  color: #f56c6c;
  flex: 1;
  text-align: right;
}

:deep(.el-textarea__inner) {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
}

:deep(.has-error .el-textarea__inner) {
  border-color: #f56c6c;
  box-shadow: 0 0 0 1px #f56c6c inset;
}

:deep(.has-error .el-textarea__inner:focus) {
  border-color: #f56c6c;
  box-shadow: 0 0 0 1px #f56c6c inset;
}
</style>
