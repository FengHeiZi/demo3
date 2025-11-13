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
      },
      {
        path: 'ai-chat',
        name: 'AIChat',
        component: () => import('@/views/AIChat.vue'),
        meta: { title: '车场管家', icon: 'el-icon-chat-dot-round' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile/index.vue'),
        meta: { title: '个人资料', icon: 'el-icon-user' }
      },
      {
        path: 'user-management',
        name: 'UserManagement',
        component: () => import('@/views/UserManagement/index.vue'),
        meta: { title: '用户管理', icon: 'el-icon-user-solid', requiresSuperAdmin: true }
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
  const token = sessionStorage.getItem('token')
  if (to.path === '/login') {
    next()
  } else if (!token) {
    next('/login')
  } else {
    // 检查是否需要超级管理员权限
    if (to.meta.requiresSuperAdmin) {
      const userInfoStr = sessionStorage.getItem('userInfo')
      if (userInfoStr) {
        const userInfo = JSON.parse(userInfoStr)
        // role为1表示超级管理员
        if (userInfo.role === 1 || userInfo.role === '1') {
          next()
        } else {
          // 非超级管理员，禁止访问
          next('/dashboard')
        }
      } else {
        next('/login')
      }
    } else {
      next()
    }
  }
})

export default router
