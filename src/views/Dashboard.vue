<template>
  <div class="page-container">
    <div class="page-header">
      <h2>仪表盘</h2>
    </div>

    <!-- Welcome message -->
    <el-card class="welcome-card mb-20">
      <div class="welcome-content">
        <div>
          <h3>欢迎回来，{{ userStore.userInfo?.username || '用户' }} 👋</h3>
          <p class="text-muted">今天是 {{ todayDate }}，祝您工作愉快！</p>
        </div>
        <el-icon class="welcome-icon" :size="64" color="#409eff">
          <Odometer />
        </el-icon>
      </div>
    </el-card>

    <!-- Quick stats cards -->
    <div class="stats-row">
      <div
        v-for="stat in statsCards"
        :key="stat.title"
        class="stat-card"
        :style="{ borderLeftColor: stat.color }"
      >
        <div class="stat-icon" :style="{ background: stat.bgColor }">
          <el-icon :size="28" :color="stat.color">
            <Collection v-if="stat.icon === 'collection'" />
            <Monitor v-else-if="stat.icon === 'monitor'" />
            <DataAnalysis v-else-if="stat.icon === 'data-analysis'" />
            <Setting v-else />
          </el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">{{ stat.title }}</div>
          <div class="stat-value" :style="{ color: stat.color }">
            {{ stat.loading ? '加载中...' : stat.value }}
          </div>
        </div>
      </div>
    </div>

    <!-- Quick actions -->
    <el-card class="mb-20">
      <template #header>
        <span class="card-header-title">快捷操作</span>
      </template>
      <div class="quick-actions">
        <el-button type="primary" :icon="Link" @click="navigate('/interfaces')">
          创建接口
        </el-button>
        <el-button type="success" :icon="VideoPlay" @click="navigate('/test-execute')">
          执行测试
        </el-button>
        <el-button type="warning" :icon="Document" @click="navigate('/reports')">
          查看报告
        </el-button>
        <el-button type="danger" :icon="MagicStick" @click="navigate('/ai-generate')">
          AI 生成
        </el-button>
      </div>
    </el-card>

    <!-- Recent interfaces -->
    <el-card>
      <template #header>
        <div class="flex-between">
          <span class="card-header-title">最近接口</span>
          <el-button text type="primary" @click="navigate('/interfaces')">
            查看全部
          </el-button>
        </div>
      </template>
      <el-table
        v-if="recentInterfaces.length > 0"
        :data="recentInterfaces"
        stripe
        size="default"
        style="width: 100%"
      >
        <el-table-column label="接口名称" min-width="180">
          <template #default="{ row }">
            <span class="interface-name-link" @click="onInterfaceClick(row.id)">
              {{ row.name }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="请求方法" width="100">
          <template #default="{ row }">
            <span class="method-tag" :class="row.method">{{ row.method }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路径" min-width="200" />
        <el-table-column label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.updated_at) }}
          </template>
        </el-table-column>
      </el-table>
      <div v-else class="empty-state">
        <div class="empty-icon">
          <el-icon :size="64"><FolderOpened /></el-icon>
        </div>
        <div class="empty-text">暂无接口数据，点击上方"创建接口"开始吧</div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Odometer,
  Link,
  VideoPlay,
  Document,
  MagicStick,
  FolderOpened,
  Collection,
  Monitor,
  DataAnalysis,
  Setting,
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useInterfaceStore } from '@/stores/interface'
import { useEnvironmentStore } from '@/stores/environment'
import { formatDateTime } from '@/utils/format'
import type { InterfaceResp } from '@/types/interface'

const router = useRouter()
const userStore = useUserStore()
const interfaceStore = useInterfaceStore()
const environmentStore = useEnvironmentStore()

const recentInterfaces = ref<InterfaceResp[]>([])
const totalTests = ref(0)
const passRate = ref('0%')
const statsLoading = ref(true)

const todayDate = computed(() => {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `${year}年${month}月${day}日 星期${weekdays[d.getDay()]}`
})

interface StatCard {
  title: string
  value: string | number
  icon: string
  color: string
  bgColor: string
  loading: boolean
}

const statsCards = computed<StatCard[]>(() => [
  {
    title: '接口总数',
    value: interfaceStore.total,
    icon: 'collection',
    color: '#409eff',
    bgColor: '#ecf5ff',
    loading: interfaceStore.loading,
  },
  {
    title: '测试总数',
    value: totalTests.value,
    icon: 'monitor',
    color: '#67c23a',
    bgColor: '#f0f9eb',
    loading: statsLoading.value,
  },
  {
    title: '通过率',
    value: passRate.value,
    icon: 'data-analysis',
    color: '#e6a23c',
    bgColor: '#fdf6ec',
    loading: statsLoading.value,
  },
  {
    title: '环境数量',
    value: environmentStore.environments.length,
    icon: 'setting',
    color: '#f56c6c',
    bgColor: '#fef0f0',
    loading: environmentStore.loading,
  },
])

function navigate(path: string): void {
  router.push(path)
}

function onInterfaceClick(id: number): void {
  router.push(`/interfaces?id=${id}`)
}

onMounted(async () => {
  try {
    await Promise.all([
      interfaceStore.fetchList({ skip: 0, limit: 5 }),
      environmentStore.fetchAll(),
    ])

    recentInterfaces.value = interfaceStore.interfaces.slice(0, 5)

    // Try to fetch per-interface stats to compute aggregates
    if (recentInterfaces.value.length > 0) {
      let totalPassed = 0
      let totalAll = 0
      for (const iface of recentInterfaces.value) {
        try {
          const stat = await interfaceStore.fetchStats(iface.id)
          if (stat) {
            totalPassed += stat.passed
            totalAll += stat.total_tests
          }
        } catch {
          // skip interfaces that have no stats
        }
      }
      totalTests.value = totalAll
      if (totalAll > 0) {
        passRate.value = ((totalPassed / totalAll) * 100).toFixed(1) + '%'
      } else {
        passRate.value = '--'
      }
    }
  } catch {
    // ignore fetch errors on dashboard
  } finally {
    statsLoading.value = false
  }
})
</script>

<style scoped>
.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.welcome-card :deep(.el-card__body) {
  padding: 24px 32px;
}

.welcome-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #fff;
}

.welcome-content h3 {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #fff;
}

.welcome-content p {
  margin: 0;
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
}

.welcome-icon {
  opacity: 0.85;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border-left: 4px solid;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: default;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
}

.card-header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.quick-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.interface-name-link {
  color: #409eff;
  cursor: pointer;
}

.interface-name-link:hover {
  text-decoration: underline;
}
</style>
