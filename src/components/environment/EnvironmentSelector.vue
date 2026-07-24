<template>
  <el-select
    :model-value="modelValue"
    :disabled="disabled"
    placeholder="请选择环境"
    style="width: 100%"
    @update:model-value="$emit('update:modelValue', $event)"
    @visible-change="onVisibleChange"
  >
    <el-option
      v-for="env in environmentStore.environments"
      :key="env.id"
      :label="env.display_name || env.name"
      :value="env.name"
    >
      <span>{{ env.display_name || env.name }}</span>
      <el-tag
        v-if="env.is_default"
        size="small"
        type="success"
        class="ml-8"
      >
        默认
      </el-tag>
    </el-option>
  </el-select>
</template>

<script setup lang="ts">
import { useEnvironmentStore } from '@/stores/environment'

defineProps<{
  modelValue: string
  disabled?: boolean
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()

const environmentStore = useEnvironmentStore()
let fetched = false

function onVisibleChange(visible: boolean): void {
  if (visible && !fetched) {
    fetched = true
    environmentStore.fetchAll()
  }
}
</script>
