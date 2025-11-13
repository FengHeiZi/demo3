<template>
  <div class="profile-container">
    <!-- 用户信息头部卡片 -->
    <el-card class="profile-header">
      <div class="header-content">
        <div class="avatar-section">
          <el-avatar :size="100" :src="getAvatarUrl(userProfile.avatar)" @error="handleAvatarError">
            <i class="el-icon-user-solid" style="font-size: 50px"></i>
          </el-avatar>
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :before-upload="beforeAvatarUpload"
            :http-request="handleAvatarUpload"
          >
            <el-button size="small" type="text" class="upload-btn">
              <i class="el-icon-camera"></i> 更换头像
            </el-button>
          </el-upload>
        </div>
        <div class="user-basic">
          <h2>{{ userProfile.realName || userProfile.username || userInfo.username }}</h2>
          <p class="role-tag">
            <el-tag :type="getRoleType(userProfile.role)" size="small">
              {{ getRoleText(userProfile.role) }}
            </el-tag>
            <el-tag v-if="userProfile.status" :type="userProfile.status === '1' ? 'success' : 'danger'" size="small" style="margin-left: 8px">
              {{ userProfile.status === '1' ? '正常' : '禁用' }}
            </el-tag>
          </p>
          <p class="info-item">
            <i class="el-icon-user"></i> 用户名: {{ userProfile.username || userInfo.username }}
          </p>
          <p class="info-item">
            <i class="el-icon-message"></i> 邮箱: {{ userProfile.email || '未设置' }}
          </p>
          <p class="info-item">
            <i class="el-icon-phone"></i> 手机: {{ userProfile.phone || '未设置' }}
          </p>
          <p class="info-item" v-if="userProfile.updateTime">
            <i class="el-icon-time"></i> 最近更新: {{ userProfile.updateTime }}
          </p>
        </div>
      </div>
    </el-card>

    <!-- 标签页 -->
    <el-card class="profile-tabs" style="margin-top: 20px">
      <el-tabs v-model="activeTab">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="basic">
          <el-form
            ref="basicForm"
            :model="basicForm"
            :rules="basicRules"
            label-width="100px"
            class="profile-form"
          >
            <el-form-item label="用户名">
              <el-input v-model="basicForm.username" disabled>
                <i slot="prefix" class="el-icon-user"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="真实姓名" prop="realName">
              <el-input v-model="basicForm.realName" :disabled="!isEditing">
                <i slot="prefix" class="el-icon-s-custom"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="basicForm.email" :disabled="!isEditing">
                <i slot="prefix" class="el-icon-message"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="basicForm.phone" :disabled="!isEditing">
                <i slot="prefix" class="el-icon-phone"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="角色">
              <el-input :value="getRoleText(basicForm.role)" disabled>
                <i slot="prefix" class="el-icon-medal"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="账户状态">
              <el-tag :type="basicForm.status === '1' ? 'success' : 'danger'">
                {{ basicForm.status === '1' ? '正常' : '禁用' }}
              </el-tag>
            </el-form-item>
            <el-form-item label="创建时间" v-if="basicForm.createTime">
              <el-input v-model="basicForm.createTime" disabled>
                <i slot="prefix" class="el-icon-date"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="更新时间" v-if="basicForm.updateTime">
              <el-input v-model="basicForm.updateTime" disabled>
                <i slot="prefix" class="el-icon-time"></i>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-button v-if="!isEditing" type="primary" @click="handleEdit">
                <i class="el-icon-edit"></i> 编辑资料
              </el-button>
              <template v-else>
                <el-button type="primary" @click="handleSave" :loading="saving">
                  <i class="el-icon-check"></i> 保存
                </el-button>
                <el-button @click="handleCancel">
                  <i class="el-icon-close"></i> 取消
                </el-button>
              </template>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 修改密码 -->
        <el-tab-pane label="修改密码" name="password">
          <el-form
            ref="passwordForm"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="120px"
            class="profile-form"
            style="max-width: 600px"
          >
            <el-form-item label="当前密码" prop="oldPassword">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                placeholder="请输入当前密码"
                show-password
              >
                <i slot="prefix" class="el-icon-lock"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码（至少6位）"
                show-password
              >
                <i slot="prefix" class="el-icon-key"></i>
              </el-input>
            </el-form-item>
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
              >
                <i slot="prefix" class="el-icon-key"></i>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleChangePassword" :loading="changingPassword">
                <i class="el-icon-check"></i> 确认修改
              </el-button>
              <el-button @click="resetPasswordForm">
                <i class="el-icon-refresh"></i> 重置
              </el-button>
            </el-form-item>
            <el-alert
              title="密码安全提示"
              type="warning"
              description="修改密码后需要重新登录，建议使用字母、数字、特殊字符的组合以提高密码安全性"
              :closable="false"
              show-icon
            />
          </el-form>
        </el-tab-pane>

        <!-- 登录记录 -->
        <el-tab-pane label="登录记录" name="loginLog">
          <el-table :data="loginLogs" v-loading="loadingLogs" stripe>
            <el-table-column type="index" label="序号" width="60"></el-table-column>
            <el-table-column prop="loginTime" label="登录时间" width="180">
              <template slot-scope="scope">
                <i class="el-icon-time"></i> {{ scope.row.loginTime }}
              </template>
            </el-table-column>
            <el-table-column prop="ipAddress" label="IP地址" width="150">
              <template slot-scope="scope">
                <i class="el-icon-location"></i> {{ scope.row.ipAddress }}
              </template>
            </el-table-column>
            <el-table-column prop="device" label="设备" width="120">
              <template slot-scope="scope">
                <el-tag size="small">{{ scope.row.device }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="browser" label="浏览器" show-overflow-tooltip></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === '成功' ? 'success' : 'danger'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-if="loginLogs.length > 0"
            @current-change="handleLogPageChange"
            :current-page="logPage"
            :page-size="10"
            layout="total, prev, pager, next"
            :total="loginLogTotal"
            style="margin-top: 20px; text-align: right"
          />
        </el-tab-pane>

        <!-- 操作日志 -->
        <el-tab-pane label="操作日志" name="operationLog">
          <el-form :inline="true" class="search-form">
            <el-form-item label="操作类型">
              <el-select v-model="operationSearch.type" placeholder="全部" clearable>
                <el-option label="新增" value="create"></el-option>
                <el-option label="修改" value="update"></el-option>
                <el-option label="删除" value="delete"></el-option>
                <el-option label="查询" value="query"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="operationSearch.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleOperationSearch">
                <i class="el-icon-search"></i> 搜索
              </el-button>
              <el-button @click="resetOperationSearch">
                <i class="el-icon-refresh"></i> 重置
              </el-button>
            </el-form-item>
          </el-form>
          <el-table :data="operationLogs" v-loading="loadingOperations" stripe>
            <el-table-column type="index" label="序号" width="60"></el-table-column>
            <el-table-column prop="operationTime" label="操作时间" width="180">
              <template slot-scope="scope">
                <i class="el-icon-time"></i> {{ scope.row.operationTime }}
              </template>
            </el-table-column>
            <el-table-column prop="type" label="操作类型" width="100">
              <template slot-scope="scope">
                <el-tag :type="getOperationType(scope.row.type)" size="small">
                  {{ getOperationText(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="module" label="模块" width="120"></el-table-column>
            <el-table-column prop="description" label="操作描述" show-overflow-tooltip></el-table-column>
            <el-table-column prop="ipAddress" label="IP地址" width="130"></el-table-column>
          </el-table>
          <el-pagination
            v-if="operationLogs.length > 0"
            @current-change="handleOperationPageChange"
            :current-page="operationPage"
            :page-size="10"
            layout="total, prev, pager, next"
            :total="operationLogTotal"
            style="margin-top: 20px; text-align: right"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'UserProfile',
  data() {
    // 验证邮箱
    const validateEmail = (rule, value, callback) => {
      if (!value) {
        callback()
      } else {
        const emailReg = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
        if (!emailReg.test(value)) {
          callback(new Error('请输入正确的邮箱格式'))
        } else {
          callback()
        }
      }
    }

    // 验证手机号
    const validatePhone = (rule, value, callback) => {
      if (!value) {
        callback()
      } else {
        const phoneReg = /^1[3-9]\d{9}$/
        if (!phoneReg.test(value)) {
          callback(new Error('请输入正确的手机号'))
        } else {
          callback()
        }
      }
    }

    // 验证新密码
    const validateNewPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入新密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'))
      } else if (value === this.passwordForm.oldPassword) {
        callback(new Error('新密码不能与旧密码相同'))
      } else {
        callback()
      }
    }

    // 验证确认密码
    const validateConfirmPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请再次输入新密码'))
      } else if (value !== this.passwordForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }

    return {
      activeTab: 'basic',
      isEditing: false,
      saving: false,
      changingPassword: false,
      loadingLogs: false,
      loadingOperations: false,

      // 用户资料数据
      userProfile: {
        id: '',
        username: '',
        realName: '',
        email: '',
        phone: '',
        avatar: '',
        role: null,
        parkingLotSn: '',
        status: '',
        createTime: '',
        updateTime: ''
      },

      // 基本信息表单
      basicForm: {
        id: '',
        username: '',
        realName: '',
        email: '',
        phone: '',
        role: null,
        parkingLotSn: '',
        status: '',
        createTime: '',
        updateTime: ''
      },
      basicFormBackup: {},

      // 基本信息验证规则
      basicRules: {
        email: [{ validator: validateEmail, trigger: 'blur' }],
        phone: [{ validator: validatePhone, trigger: 'blur' }]
      },

      // 修改密码表单
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },

      // 密码验证规则
      passwordRules: {
        oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
        newPassword: [{ required: true, validator: validateNewPassword, trigger: 'blur' }],
        confirmPassword: [{ required: true, validator: validateConfirmPassword, trigger: 'blur' }]
      },

      // 登录记录
      loginLogs: [],
      logPage: 1,
      loginLogTotal: 0,

      // 操作日志
      operationLogs: [],
      operationPage: 1,
      operationLogTotal: 0,
      operationSearch: {
        type: '',
        dateRange: []
      }
    }
  },
  computed: {
    ...mapState({
      userInfo: state => state.user.userInfo
    })
  },
  created() {
    this.loadUserProfile()
  },
  methods: {
    // 加载用户资料
    async loadUserProfile() {
      try {
        // 从后端获取最新的用户信息
        const response = await this.$axios.get('/api/userInfo/getUserInfo', {
          params: { id: this.userInfo.id }
        })

        if (response.data && response.data.code === 200) {
          const userData = response.data.data
          this.userProfile = {
            id: userData.id,
            username: userData.userName,
            realName: userData.realName || '',
            email: userData.email || '',
            phone: userData.phone || '',
            avatar: userData.avatarUrl || '',
            role: userData.role,
            parkingLotSn: userData.parkingLotSn || '',
            status: userData.status || '1',
            createTime: userData.createTime || '',
            updateTime: userData.updateTime || ''
          }

          // 初始化表单数据
          this.basicForm = { ...this.userProfile }
          this.basicFormBackup = { ...this.userProfile }
        } else {
          // 如果后端返回失败，使用 store 中的数据
          this.userProfile = {
            id: this.userInfo.id,
            username: this.userInfo.username,
            realName: this.userInfo.realName || '',
            email: this.userInfo.email || '',
            phone: this.userInfo.phone || '',
            avatar: this.userInfo.avatar || '',
            role: this.userInfo.role,
            parkingLotSn: this.userInfo.parkingLotSn || '',
            status: this.userInfo.status || '1',
            createTime: this.userInfo.createTime || '',
            updateTime: this.userInfo.updateTime || ''
          }

          this.basicForm = { ...this.userProfile }
          this.basicFormBackup = { ...this.userProfile }
        }
      } catch (error) {
        console.error('加载用户信息失败:', error)
        // 出错时使用 store 中的数据作为备用
        this.userProfile = {
          id: this.userInfo.id,
          username: this.userInfo.username,
          realName: this.userInfo.realName || '',
          email: this.userInfo.email || '',
          phone: this.userInfo.phone || '',
          avatar: this.userInfo.avatar || '',
          role: this.userInfo.role,
          parkingLotSn: this.userInfo.parkingLotSn || '',
          status: this.userInfo.status || '1',
          createTime: this.userInfo.createTime || '',
          updateTime: this.userInfo.updateTime || ''
        }

        this.basicForm = { ...this.userProfile }
        this.basicFormBackup = { ...this.userProfile }
      }
    },

    // 编辑资料
    handleEdit() {
      this.isEditing = true
      this.basicFormBackup = { ...this.basicForm }
    },

    // 保存资料
    handleSave() {
      this.$refs.basicForm.validate(async valid => {
        if (valid) {
          this.saving = true
          try {
            // 调用后端 API 更新用户信息
            const updateData = {
              id: this.basicForm.id,
              realName: this.basicForm.realName,
              email: this.basicForm.email,
              phone: this.basicForm.phone
            }

            const response = await this.$axios.post('/api/userInfo/updateProfile', updateData)

            if (response.data && response.data.code === 200) {
              // 更新本地数据
              this.userProfile = { ...this.basicForm }

              // 同步更新 store 中的用户信息
              this.$store.commit('user/SET_USER_INFO', {
                ...this.userInfo,
                realName: this.basicForm.realName,
                email: this.basicForm.email,
                phone: this.basicForm.phone
              })

              this.isEditing = false
              this.$message.success(response.data.msg || '资料保存成功')
            } else {
              this.$message.error(response.data.msg || '保存失败')
            }
          } catch (error) {
            console.error('保存失败:', error)
            const errorMsg = error?.response?.data?.msg || '保存失败,请重试'
            this.$message.error(errorMsg)
          } finally {
            this.saving = false
          }
        }
      })
    },

    // 取消编辑
    handleCancel() {
      this.basicForm = { ...this.basicFormBackup }
      this.isEditing = false
      this.$refs.basicForm.clearValidate()
    },

    // 修改密码
    handleChangePassword() {
      this.$refs.passwordForm.validate(async valid => {
        if (valid) {
          this.$confirm('修改密码后需要重新登录，是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })
            .then(async () => {
              this.changingPassword = true
              try {
                // 调用后端 API 修改密码
                const passwordData = {
                  id: this.userProfile.id,
                  oldPassword: this.passwordForm.oldPassword,
                  newPassword: this.passwordForm.newPassword
                }

                const response = await this.$axios.post('/api/userInfo/changePassword', passwordData)

                if (response.data && response.data.code === 200) {
                  this.$message.success(response.data.msg || '密码修改成功，即将跳转到登录页面')

                  // 延迟后退出登录
                  setTimeout(() => {
                    this.$store.commit('user/CLEAR_USER_DATA')
                    this.$router.replace('/login')
                  }, 1500)
                } else {
                  this.$message.error(response.data.msg || '修改密码失败')
                  this.changingPassword = false
                }
              } catch (error) {
                console.error('修改密码失败:', error)
                const errorMsg = error?.response?.data?.msg || '修改密码失败，请检查当前密码是否正确'
                this.$message.error(errorMsg)
                this.changingPassword = false
              }
            })
            .catch(() => {})
        }
      })
    },

    // 重置密码表单
    resetPasswordForm() {
      this.$refs.passwordForm.resetFields()
    },

    // 头像上传前验证
    beforeAvatarUpload(file) {
      const isImage = file.type.startsWith('image/')
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isImage) {
        this.$message.error('只能上传图片文件!')
      }
      if (!isLt2M) {
        this.$message.error('图片大小不能超过 2MB!')
      }
      return isImage && isLt2M
    },

    // 自定义上传头像
    async handleAvatarUpload(param) {
      try {
        const formData = new FormData()
        formData.append('file', param.file)
        formData.append('id', this.userProfile.id)

        // 调用后端 API 上传头像
        const response = await this.$axios.post('/api/userInfo/uploadAvatar', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        if (response.data && response.data.code === 200) {
          // 更新头像URL
          this.userProfile.avatar = response.data.data
          this.basicForm.avatar = response.data.data

          // 同步更新 Vuex 中的用户信息
          this.$store.commit('user/SET_USER_INFO', {
            ...this.userInfo,
            avatar: response.data.data
          })

          this.$message.success(response.data.msg || '头像上传成功')
        } else {
          this.$message.error(response.data.msg || '头像上传失败')
        }
      } catch (error) {
        console.error('头像上传失败:', error)
        this.$message.error(error?.response?.data?.msg || '头像上传失败，请重试')
      }
    },

    // 加载登录记录
    async loadLoginLogs() {
      if (this.loginLogs.length > 0) return // 已加载

      this.loadingLogs = true
      try {
        // 调用后端 API 获取登录记录
        // const response = await this.$axios.get('/api/user/loginHistory', {
        //   params: { page: this.logPage, pageSize: 10 }
        // })

        // 模拟数据
        await new Promise(resolve => setTimeout(resolve, 500))
        this.loginLogs = [
          {
            loginTime: '2024-11-08 15:30:25',
            ipAddress: '192.168.1.100',
            device: 'Windows',
            browser: 'Chrome 119.0',
            status: '成功'
          },
          {
            loginTime: '2024-11-08 09:15:10',
            ipAddress: '192.168.1.100',
            device: 'Windows',
            browser: 'Chrome 119.0',
            status: '成功'
          },
          {
            loginTime: '2024-11-07 17:20:30',
            ipAddress: '192.168.1.105',
            device: 'MacOS',
            browser: 'Safari 17.0',
            status: '成功'
          },
          {
            loginTime: '2024-11-07 08:45:00',
            ipAddress: '192.168.1.100',
            device: 'Windows',
            browser: 'Chrome 119.0',
            status: '成功'
          },
          {
            loginTime: '2024-11-06 14:10:20',
            ipAddress: '192.168.1.100',
            device: 'Windows',
            browser: 'Chrome 119.0',
            status: '失败'
          }
        ]
        this.loginLogTotal = 25
      } catch (error) {
        console.error('加载登录记录失败:', error)
        this.$message.error('加载登录记录失败')
      } finally {
        this.loadingLogs = false
      }
    },

    // 登录记录翻页
    handleLogPageChange(page) {
      this.logPage = page
      this.loadLoginLogs()
    },

    // 加载操作日志
    async loadOperationLogs() {
      if (this.operationLogs.length > 0) return // 已加载

      this.loadingOperations = true
      try {
        // 调用后端 API 获取操作日志
        // const response = await this.$axios.get('/api/user/operationLog', {
        //   params: {
        //     page: this.operationPage,
        //     pageSize: 10,
        //     ...this.operationSearch
        //   }
        // })

        // 模拟数据
        await new Promise(resolve => setTimeout(resolve, 500))
        this.operationLogs = [
          {
            operationTime: '2024-11-08 15:35:00',
            type: 'update',
            module: '停车场管理',
            description: '修改了城市中心广场停车场的车位数量',
            ipAddress: '192.168.1.100'
          },
          {
            operationTime: '2024-11-08 14:20:15',
            type: 'create',
            module: '订单管理',
            description: '创建了新的停车订单 #2351',
            ipAddress: '192.168.1.100'
          },
          {
            operationTime: '2024-11-08 11:10:30',
            type: 'query',
            module: '进出场记录',
            description: '查询了今日进出场记录',
            ipAddress: '192.168.1.100'
          },
          {
            operationTime: '2024-11-08 09:45:00',
            type: 'update',
            module: '系统管理',
            description: '修改了系统配置参数',
            ipAddress: '192.168.1.100'
          },
          {
            operationTime: '2024-11-07 16:30:20',
            type: 'delete',
            module: '停车场管理',
            description: '删除了废弃的停车场记录',
            ipAddress: '192.168.1.100'
          }
        ]
        this.operationLogTotal = 48
      } catch (error) {
        console.error('加载操作日志失败:', error)
        this.$message.error('加载操作日志失败')
      } finally {
        this.loadingOperations = false
      }
    },

    // 操作日志搜索
    handleOperationSearch() {
      this.operationPage = 1
      this.operationLogs = []
      this.loadOperationLogs()
    },

    // 重置操作日志搜索
    resetOperationSearch() {
      this.operationSearch = {
        type: '',
        dateRange: []
      }
      this.handleOperationSearch()
    },

    // 操作日志翻页
    handleOperationPageChange(page) {
      this.operationPage = page
      this.loadOperationLogs()
    },

    // 获取操作类型标签类型
    getOperationType(type) {
      const types = {
        create: 'success',
        update: 'warning',
        delete: 'danger',
        query: 'info'
      }
      return types[type] || 'info'
    },

    // 获取操作类型文本
    getOperationText(type) {
      const texts = {
        create: '新增',
        update: '修改',
        delete: '删除',
        query: '查询'
      }
      return texts[type] || type
    },

    // 获取角色类型（用于标签颜色）
    getRoleType(role) {
      const types = {
        1: 'danger',   // 超级管理员 - 红色
        2: 'warning',  // 停车场管理员 - 橙色
        3: 'success'   // 操作员 - 绿色
      }
      return types[role] || 'info'
    },

    // 获取角色文本
    getRoleText(role) {
      const texts = {
        1: '超级管理员',
        2: '停车场管理员',
        3: '操作员'
      }
      return texts[role] || '未知角色'
    },

    // 获取头像URL
    getAvatarUrl(avatarPath) {
      // 如果没有头像，返回空字符串，会显示默认图标
      if (!avatarPath) {
        return ''
      }

      // 如果头像路径已经是完整URL（以http开头），直接返回
      if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
        return avatarPath
      }

      // 否则，返回相对路径（通过Nginx代理到后端）
      // avatarPath 格式: /avatars/avatar_xxx.png
      return avatarPath
    },

    // 头像加载失败处理
    handleAvatarError() {
      // 头像加载失败时，el-avatar会自动显示默认的用户图标
      // 可以在这里添加日志或其他处理
      console.warn('头像加载失败，显示默认图标')
      return true // 返回true表示使用默认插槽内容
    }
  },
  watch: {
    activeTab(val) {
      // 切换标签时加载对应数据
      if (val === 'loginLog') {
        this.loadLoginLogs()
      } else if (val === 'operationLog') {
        this.loadOperationLogs()
      }
    }
  }
}
</script>

<style scoped>
.profile-container {
  padding: 20px;
}

.profile-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 30px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.upload-btn {
  padding: 5px 10px;
  font-size: 12px;
}

.user-basic h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #303133;
}

.role-tag {
  margin: 5px 0;
}

.info-item {
  margin: 8px 0;
  color: #606266;
  font-size: 14px;
}

.info-item i {
  margin-right: 8px;
  color: #909399;
}

.profile-tabs {
  min-height: 500px;
}

.profile-form {
  max-width: 800px;
  margin-top: 20px;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    text-align: center;
  }

  .profile-form {
    max-width: 100%;
  }
}
</style>
