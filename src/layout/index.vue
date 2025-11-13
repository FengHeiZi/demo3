<template>
  <div class="app-wrapper">
    <div class="sidebar-container">
      <div class="logo-container">
        <div class="logo">
          <span class="logo-icon">P</span>
          <span class="logo-text">ParkWise</span>
        </div>
      </div>
      
      <el-menu
        :default-active="$route.path"
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <el-menu-item index="/dashboard">
          <i class="el-icon-s-data"></i>
          <span slot="title">仪表盘</span>
        </el-menu-item>
        
        <el-menu-item index="/parking">
          <i class="el-icon-location"></i>
          <span slot="title">停车场管理</span>
        </el-menu-item>
        
        <el-menu-item index="/records">
          <i class="el-icon-document"></i>
          <span slot="title">进出场记录</span>
        </el-menu-item>
        
        <el-menu-item index="/orders">
          <i class="el-icon-s-order"></i>
          <span slot="title">订单记录</span>
        </el-menu-item>
        
        <el-menu-item index="/ai-chat">
          <i class="el-icon-chat-line-round"></i>
          <span slot="title">车场管家</span>
        </el-menu-item>
        
        <el-menu-item index="/system">
          <i class="el-icon-setting"></i>
          <span slot="title">系统管理</span>
        </el-menu-item>

        <!-- 用户管理菜单项 - 仅超级管理员可见 -->
        <el-menu-item index="/user-management" v-if="isSuperAdmin">
          <i class="el-icon-user-solid"></i>
          <span slot="title">用户管理</span>
        </el-menu-item>
      </el-menu>
    </div>
    
    <div class="main-container">
      <div class="navbar">
        <div class="navbar-left">
          <h1 class="page-title">{{ $route.meta.title || '仪表盘' }}</h1>
        </div>
        <div class="navbar-right">
          <el-dropdown @command="handleCommand">
            <span class="user-dropdown">
              <i class="el-icon-user"></i>
              {{ displayName }}
              <i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="profile">个人资料</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
      
      <div class="app-main">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'AppLayout',
  computed: {
    ...mapState('user', ['userInfo']),
    displayName() {
      // 优先显示真实姓名，其次用户名
      return this.userInfo.realName || this.userInfo.username || '管理员'
    },
    // 判断是否为超级管理员 (role为1表示超级管理员)
    isSuperAdmin() {
      return this.userInfo.role === 1 || this.userInfo.role === '1'
    }
  },
  methods: {
    handleCommand(command) {
      if (command === 'logout') {
        this.$confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$store.dispatch('user/logout')
          this.$router.push('/login')
          this.$message.success('退出成功')
        })
      } else if (command === 'profile') {
        this.$router.push('/profile')
      }
    }
  }
}
</script>

<style scoped>
.app-wrapper {
  display: flex;
  height: 100vh;
}

.sidebar-container {
  width: 210px;
  background-color: #304156;
  overflow: hidden;
}

.logo-container {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b2f3a;
}

.logo {
  display: flex;
  align-items: center;
  color: #fff;
}

.logo-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: linear-gradient(135deg, #409EFF, #67C23A);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 8px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
}

.sidebar-menu {
  border: none;
  height: calc(100vh - 50px);
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.navbar {
  height: 50px;
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #303133;
}

.user-dropdown {
  cursor: pointer;
  color: #606266;
  font-size: 14px;
}

.app-main {
  flex: 1;
  padding: 20px;
  background-color: #f0f2f5;
  overflow-y: auto;
}
</style>
