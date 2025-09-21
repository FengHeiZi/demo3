<template>
  <div class="system-management">
    <el-row :gutter="20">
      <!-- 用户管理 -->
      <el-col :span="12">
        <el-card>
          <div slot="header" class="card-header">
            <span>用户管理</span>
            <el-button type="primary" size="small" @click="showAddUserDialog = true">
              <i class="el-icon-plus"></i>
              添加用户
            </el-button>
          </div>
          
          <el-table :data="userList" style="width: 100%" size="small">
            <el-table-column prop="username" label="用户名" width="120"></el-table-column>
            <el-table-column prop="role" label="角色" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'primary'" size="mini">
                  {{ scope.row.role === 'admin' ? '管理员' : '操作员' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'" size="mini">
                  {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastLogin" label="最后登录" width="140"></el-table-column>
            <el-table-column label="操作" width="120">
              <template slot-scope="scope">
                <el-button size="mini" @click="handleEditUser(scope.row)">编辑</el-button>
                <el-button size="mini" type="danger" @click="handleDeleteUser(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 系统设置 -->
      <el-col :span="12">
        <el-card>
          <div slot="header" class="card-header">
            <span>系统设置</span>
          </div>
          
          <el-form :model="systemSettings" label-width="120px" size="small">
            <el-form-item label="系统名称">
              <el-input v-model="systemSettings.systemName" placeholder="请输入系统名称"></el-input>
            </el-form-item>
            <el-form-item label="默认时租价格">
              <el-input-number
                v-model="systemSettings.defaultHourlyRate"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="免费停车时长">
              <el-input-number
                v-model="systemSettings.freeParkingMinutes"
                :min="0"
                style="width: 100%"
              />
              <span style="margin-left: 10px; color: #909399;">分钟</span>
            </el-form-item>
            <el-form-item label="自动清理记录">
              <el-switch v-model="systemSettings.autoCleanRecords"></el-switch>
            </el-form-item>
            <el-form-item label="清理天数">
              <el-input-number
                v-model="systemSettings.cleanDays"
                :min="1"
                :disabled="!systemSettings.autoCleanRecords"
                style="width: 100%"
              />
              <span style="margin-left: 10px; color: #909399;">天</span>
            </el-form-item>
            <el-form-item label="系统通知">
              <el-switch v-model="systemSettings.systemNotification"></el-switch>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveSettings">保存设置</el-button>
              <el-button @click="handleResetSettings">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <!-- 系统日志 -->
      <el-col :span="24">
        <el-card>
          <div slot="header" class="card-header">
            <span>系统日志</span>
            <div class="header-actions">
              <el-button type="success" size="small" @click="handleExportLogs">
                <i class="el-icon-download"></i>
                导出日志
              </el-button>
              <el-button type="danger" size="small" @click="handleClearLogs">
                <i class="el-icon-delete"></i>
                清空日志
              </el-button>
            </div>
          </div>
          
          <el-table :data="logList" style="width: 100%" size="small" max-height="400">
            <el-table-column prop="time" label="时间" width="160"></el-table-column>
            <el-table-column prop="level" label="级别" width="80">
              <template slot-scope="scope">
                <el-tag :type="getLogLevelType(scope.row.level)" size="mini">
                  {{ scope.row.level }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="user" label="用户" width="100"></el-table-column>
            <el-table-column prop="action" label="操作" width="150"></el-table-column>
            <el-table-column prop="description" label="描述" min-width="200"></el-table-column>
            <el-table-column prop="ip" label="IP地址" width="120"></el-table-column>
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              @size-change="handleLogSizeChange"
              @current-change="handleLogCurrentChange"
              :current-page="logCurrentPage"
              :page-sizes="[10, 20, 50]"
              :page-size="logPageSize"
              layout="total, sizes, prev, pager, next"
              :total="logTotal"
              small
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加用户对话框 -->
    <el-dialog
      title="添加用户"
      :visible.sync="showAddUserDialog"
      width="500px"
      @close="resetUserForm"
    >
      <el-form
        :model="userForm"
        :rules="userRules"
        ref="userForm"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="userForm.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="userForm.confirmPassword" type="password" placeholder="请确认密码"></el-input>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="管理员" value="admin"></el-option>
            <el-option label="操作员" value="operator"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="userForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="正常" value="active"></el-option>
            <el-option label="禁用" value="disabled"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="showAddUserDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitUser">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'SystemManagement',
  data() {
    return {
      showAddUserDialog: false,
      userList: [
        {
          id: 1,
          username: 'admin',
          role: 'admin',
          status: 'active',
          lastLogin: '2024-01-20 14:30:00'
        },
        {
          id: 2,
          username: 'operator1',
          role: 'operator',
          status: 'active',
          lastLogin: '2024-01-20 13:45:00'
        },
        {
          id: 3,
          username: 'operator2',
          role: 'operator',
          status: 'disabled',
          lastLogin: '2024-01-19 16:20:00'
        }
      ],
      userForm: {
        username: '',
        password: '',
        confirmPassword: '',
        role: 'operator',
        status: 'active'
      },
      userRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请确认密码', trigger: 'blur' },
          { validator: this.validateConfirmPassword, trigger: 'blur' }
        ],
        role: [
          { required: true, message: '请选择角色', trigger: 'change' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      },
      systemSettings: {
        systemName: 'ParkWise 智慧停车管理系统',
        defaultHourlyRate: 5,
        freeParkingMinutes: 15,
        autoCleanRecords: true,
        cleanDays: 30,
        systemNotification: true
      },
      logList: [
        {
          time: '2024-01-20 14:30:00',
          level: 'INFO',
          user: 'admin',
          action: '登录系统',
          description: '管理员登录系统',
          ip: '192.168.1.100'
        },
        {
          time: '2024-01-20 14:25:00',
          level: 'INFO',
          user: 'operator1',
          action: '添加停车场',
          description: '添加了新的停车场：三里屯太古里停车场',
          ip: '192.168.1.101'
        },
        {
          time: '2024-01-20 14:20:00',
          level: 'WARN',
          user: 'system',
          action: '系统警告',
          description: '停车场使用率超过90%',
          ip: '127.0.0.1'
        },
        {
          time: '2024-01-20 14:15:00',
          level: 'ERROR',
          user: 'system',
          action: '系统错误',
          description: '支付接口连接超时',
          ip: '127.0.0.1'
        }
      ],
      logCurrentPage: 1,
      logPageSize: 10,
      logTotal: 4
    }
  },
  methods: {
    validateConfirmPassword(rule, value, callback) {
      if (value !== this.userForm.password) {
        callback(new Error('两次输入密码不一致'))
      } else {
        callback()
      }
    },
    handleEditUser(user) {
      this.$message.info(`编辑用户 ${user.username} 功能开发中...`)
    },
    handleDeleteUser(user) {
      this.$confirm(`确定要删除用户"${user.username}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      })
    },
    handleSubmitUser() {
      this.$refs.userForm.validate((valid) => {
        if (valid) {
          this.$message.success('添加用户成功')
          this.showAddUserDialog = false
        }
      })
    },
    resetUserForm() {
      this.$refs.userForm.resetFields()
      this.userForm = {
        username: '',
        password: '',
        confirmPassword: '',
        role: 'operator',
        status: 'active'
      }
    },
    handleSaveSettings() {
      this.$message.success('设置保存成功')
    },
    handleResetSettings() {
      this.systemSettings = {
        systemName: 'ParkWise 智慧停车管理系统',
        defaultHourlyRate: 5,
        freeParkingMinutes: 15,
        autoCleanRecords: true,
        cleanDays: 30,
        systemNotification: true
      }
      this.$message.info('设置已重置')
    },
    handleExportLogs() {
      this.$message.success('日志导出成功')
    },
    handleClearLogs() {
      this.$confirm('确定要清空所有日志吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.logList = []
        this.logTotal = 0
        this.$message.success('日志清空成功')
      })
    },
    getLogLevelType(level) {
      const levelMap = {
        INFO: 'success',
        WARN: 'warning',
        ERROR: 'danger'
      }
      return levelMap[level] || 'info'
    },
    handleLogSizeChange(val) {
      this.logPageSize = val
      this.logCurrentPage = 1
    },
    handleLogCurrentChange(val) {
      this.logCurrentPage = val
    }
  }
}
</script>

<style scoped>
.system-management {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style>
