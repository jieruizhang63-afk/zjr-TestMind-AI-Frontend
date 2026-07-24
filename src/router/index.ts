import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '仪表盘' },
      },
      {
        path: 'interfaces',
        name: 'InterfaceList',
        component: () => import('@/views/InterfaceList.vue'),
        meta: { title: '接口管理' },
      },
      {
        path: 'test-execute',
        name: 'TestExecute',
        component: () => import('@/views/TestExecute.vue'),
        meta: { title: '测试执行' },
      },
      {
        path: 'reports',
        name: 'TestReportList',
        component: () => import('@/views/TestReportList.vue'),
        meta: { title: '测试报告' },
      },
      {
        path: 'reports/:id',
        name: 'TestReportDetail',
        component: () => import('@/views/TestReportDetail.vue'),
        meta: { title: '报告详情' },
      },
      {
        path: 'ai-doc-parse',
        name: 'AIDocParse',
        component: () => import('@/views/AIDocParse.vue'),
        meta: { title: 'AI 文档解析' },
      },
      {
        path: 'ai-generate',
        name: 'AIGenerate',
        component: () => import('@/views/AIGenerate.vue'),
        meta: { title: 'AI 生成用例' },
      },
      {
        path: 'environments',
        name: 'EnvironmentList',
        component: () => import('@/views/EnvironmentList.vue'),
        meta: { title: '环境管理' },
      },
      {
        path: 'settings',
        name: 'UserSettings',
        component: () => import('@/views/UserSettings.vue'),
        meta: { title: '用户设置' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// Navigation guard
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth !== false && !token) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  if ((to.name === 'Login' || to.name === 'Register') && token) {
    next({ name: 'Dashboard' })
    return
  }

  next()
})

export default router
