<template>
  <div class="stat-card">
    <div class="stat-icon-wrapper" :style="{ background: bgColor }">
      <el-icon v-if="icon" :size="24" :color="iconColor">
        <component :is="iconComponent" />
      </el-icon>
      <span v-else class="stat-icon-text">{{ title.charAt(0) }}</span>
    </div>
    <div class="stat-body">
      <div class="stat-title">{{ title }}</div>
      <div class="stat-value-row">
        <span class="stat-value">{{ displayValue }}</span>
        <span v-if="unit" class="stat-unit">{{ unit }}</span>
      </div>
      <div v-if="trend !== undefined && trend !== null" class="stat-trend">
        <el-icon :size="14">
          <CaretTop v-if="trend > 0" />
          <CaretBottom v-else-if="trend < 0" />
          <Minus v-else />
        </el-icon>
        <span :class="trendClass">{{ Math.abs(trend) }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { CaretTop, CaretBottom, Minus } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  title: string
  value: number | string
  unit?: string
  trend?: number
  icon?: string
}>(), {
  unit: undefined,
  trend: undefined,
  icon: undefined,
})

const displayValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString()
  }
  return props.value
})

const trendClass = computed(() => {
  if (props.trend === undefined || props.trend === null) return ''
  if (props.trend > 0) return 'trend-up'
  if (props.trend < 0) return 'trend-down'
  return 'trend-flat'
})

const iconColor = computed(() => {
  if (props.trend === undefined || props.trend === null) return '#409eff'
  if (props.trend > 0) return '#67c23a'
  if (props.trend < 0) return '#f56c6c'
  return '#909399'
})

const bgColor = computed(() => {
  if (props.trend === undefined || props.trend === null) return '#ecf5ff'
  if (props.trend > 0) return '#f0f9eb'
  if (props.trend < 0) return '#fef0f0'
  return '#f5f7fa'
})

const iconComponent = computed<Component | null>(() => {
  // The icon prop is a string name; we don't have a dynamic icon resolver here,
  // so we return null and fall back to the first character display.
  return null
})
</script>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: default;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.stat-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-text {
  font-size: 20px;
  font-weight: 700;
  color: #409eff;
}

.stat-body {
  flex: 1;
  min-width: 0;
}

.stat-title {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.stat-unit {
  font-size: 13px;
  color: #909399;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: 4px;
  font-size: 12px;
}

.trend-up {
  color: #67c23a;
}

.trend-down {
  color: #f56c6c;
}

.trend-flat {
  color: #909399;
}
</style>
