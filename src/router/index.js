import Vue from 'vue'
import VueRouter from 'vue-router'
import Login from '@/views/Login.vue'
import Layout from '@/layout/index.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '仪表盘', icon: 'el-icon-s-data' }
      },
      {
        path: 'parking',
        name: 'Parking',
        component: () => import('@/views/Parking/index.vue'),
        meta: { title: '停车场管理', icon: 'el-icon-location' }
      },
      {
        path: 'records',
        name: 'Records',
        component: () => import('@/views/Records/index.vue'),
        meta: { title: '进出场记录', icon: 'el-icon-document' }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/Orders/index.vue'),
        meta: { title: '订单记录', icon: 'el-icon-s-order' }
      },
      {
        path: 'system',
        name: 'System',
        component: () => import('@/views/System/index.vue'),
        meta: { title: '系统管理', icon: 'el-icon-setting' }
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - ParkWise 智慧停车`
  }
  
  // 检查登录状态
  const token = localStorage.getItem('token')
  if (to.path === '/login') {
    next()
  } else if (!token) {
    next('/login')
  } else {
    next()
  }
})

export default router
