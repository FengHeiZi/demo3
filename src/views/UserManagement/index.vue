<template>
  <div class="user-management">
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <!-- 待审批用户 -->
      <el-tab-pane label="待审批用户" name="pending">
        <div class="tab-content">
          <div class="header">
            <h3>用户注册审批</h3>
            <el-button type="primary" icon="el-icon-refresh" @click="fetchPendingUsers">刷新</el-button>
          </div>

          <el-table
            :data="pendingUserList"
            style="width: 100%"
            v-loading="pendingLoading"
          >
            <el-table-column prop="userName" label="用户名" min-width="120"></el-table-column>
            <el-table-column prop="phone" label="手机号" min-width="120"></el-table-column>
            <el-table-column prop="email" label="邮箱" min-width="180"></el-table-column>
            <el-table-column prop="parkingLotSn" label="停车场编号" min-width="130"></el-table-column>
            <el-table-column prop="createTime" label="注册时间" min-width="170">
              <template slot-scope="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="180">
              <template slot-scope="scope">
                <el-button type="success" size="small" @click="handleApprove(scope.row)">
                  同意
                </el-button>
                <el-button type="danger" size="small" @click="handleReject(scope.row)">
                  拒绝
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              @size-change="handlePendingSizeChange"
              @current-change="handlePendingCurrentChange"
              :current-page="pendingPagination.currentPage"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="pendingPagination.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="pendingPagination.total"
            >
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>

      <!-- 已审批用户 -->
      <el-tab-pane label="已审批用户" name="approved">
        <div class="tab-content">
          <div class="header">
            <h3>已审批用户列表</h3>
            <div>
              <el-input
                v-model="searchKeyword"
                placeholder="请输入用户名搜索"
                clearable
                style="width: 300px; margin-right: 10px;"
                @clear="fetchApprovedUsers"
              >
                <el-button slot="append" icon="el-icon-search" @click="fetchApprovedUsers"></el-button>
              </el-input>
              <el-button type="primary" icon="el-icon-refresh" @click="fetchApprovedUsers">刷新</el-button>
            </div>
          </div>

          <el-table
            :data="approvedUserList"
            style="width: 100%"
            v-loading="approvedLoading"
          >
            <el-table-column prop="userName" label="用户名" min-width="120"></el-table-column>
            <el-table-column prop="phone" label="手机号" min-width="120"></el-table-column>
            <el-table-column prop="email" label="邮箱" min-width="180"></el-table-column>
            <el-table-column prop="role" label="角色" min-width="120">
              <template slot-scope="scope">
                <el-tag :type="getRoleType(scope.row.role)" size="small">
                  {{ getRoleText(scope.row.role) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="账户状态" min-width="100">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)" size="small">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="parkingLotSn" label="停车场编号" min-width="130"></el-table-column>
            <el-table-column prop="createTime" label="注册时间" min-width="170">
              <template slot-scope="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="250">
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="handleToggleStatus(scope.row)"
                  v-if="scope.row.role !== 1"
                >
                  {{ scope.row.status === '1' ? '禁用' : '启用' }}
                </el-button>
                <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
                <el-button
                  type="text"
                  size="small"
                  style="color: #F56C6C;"
                  @click="handleDelete(scope.row)"
                  :disabled="scope.row.role === 1"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              @size-change="handleApprovedSizeChange"
              @current-change="handleApprovedCurrentChange"
              :current-page="approvedPagination.currentPage"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="approvedPagination.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="approvedPagination.total"
            >
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 编辑用户对话框 -->
    <el-dialog
      title="编辑用户信息"
      :visible.sync="editDialogVisible"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form :model="editForm" :rules="formRules" ref="editForm" label-width="120px">
        <el-form-item label="用户名">
          <el-input v-model="editForm.userName" disabled></el-input>
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="editForm.realName" placeholder="请输入真实姓名"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="editForm.role" placeholder="请选择角色">
            <el-option label="超级管理员" :value="1"></el-option>
            <el-option label="车场管理员" :value="2"></el-option>
            <el-option label="操作员" :value="3"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="停车场编号" prop="parkingLotSn">
          <el-input v-model="editForm.parkingLotSn" placeholder="请输入车场编号"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="editDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmitEdit" :loading="submitLoading">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 拒绝理由对话框 -->
    <el-dialog
      title="拒绝注册申请"
      :visible.sync="rejectDialogVisible"
      width="500px"
    >
      <el-form :model="rejectForm" ref="rejectForm" label-width="100px">
        <el-form-item label="拒绝理由" prop="reason">
          <el-input
            type="textarea"
            v-model="rejectForm.reason"
            placeholder="请输入拒绝理由（可选）"
            :rows="4"
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="rejectDialogVisible = false">取 消</el-button>
        <el-button type="danger" @click="handleConfirmReject" :loading="submitLoading">确认拒绝</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'UserManagement',
  data() {
    return {
      activeTab: 'pending',
      pendingLoading: false,
      approvedLoading: false,
      submitLoading: false,
      searchKeyword: '',

      // 待审批用户列表
      pendingUserList: [],
      pendingPagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },

      // 已审批用户列表
      approvedUserList: [],
      approvedPagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },

      // 编辑对话框
      editDialogVisible: false,
      editForm: {
        id: '',
        userName: '',
        realName: '',
        phone: '',
        email: '',
        role: 0,
        parkingLotSn: ''
      },

      // 拒绝对话框
      rejectDialogVisible: false,
      rejectForm: {
        userId: '',
        reason: ''
      },

      formRules: {
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' }
        ],
        phone: [
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ],
        role: [
          { required: true, message: '请选择角色', trigger: 'change' }
        ]
      }
    }
  },
  mounted() {
    this.fetchPendingUsers()
  },
  methods: {
    // Tab切换
    handleTabClick(tab) {
      if (tab.name === 'pending') {
        this.fetchPendingUsers()
      } else {
        this.fetchApprovedUsers()
      }
    },

    // 获取待审批用户列表 (status = 0)
    async fetchPendingUsers() {
      this.pendingLoading = true
      try {
        const params = {
          page: this.pendingPagination.currentPage,
          size: this.pendingPagination.pageSize,
          status: 0  // 0表示待审批
        }

        const response = await this.$axios.get('/api/userInfo/getUserList', { params })

        if (response.data.code === 200) {
          this.pendingUserList = response.data.data.records || []
          this.pendingPagination.total = response.data.data.total || 0
        } else {
          this.$message.error(response.data.msg || '获取待审批用户列表失败')
        }
      } catch (error) {
        this.$message.error('获取待审批用户列表失败：' + error.message)
      } finally {
        this.pendingLoading = false
      }
    },

    // 获取已审批用户列表 (status != 0)
    async fetchApprovedUsers() {
      this.approvedLoading = true
      try {
        const params = {
          page: this.approvedPagination.currentPage,
          size: this.approvedPagination.pageSize,
          status: 'neq:0'  // neq:0表示获取所有已审批用户（status不等于0，包括启用和禁用）
        }

        const response = await this.$axios.get('/api/userInfo/getUserList', { params })

        if (response.data.code === 200) {
          this.approvedUserList = response.data.data.records || []
          this.approvedPagination.total = response.data.data.total || 0
        } else {
          this.$message.error(response.data.msg || '获取已审批用户列表失败')
        }
      } catch (error) {
        this.$message.error('获取已审批用户列表失败：' + error.message)
      } finally {
        this.approvedLoading = false
      }
    },

    // 同意注册
    async handleApprove(row) {
      try {
        await this.$confirm('确定同意该用户的注册申请吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'success'
        })

        // 调用审批接口：POST /approvals/{id}/{status}
        const response = await this.$axios.post(`/api/approvals/${row.id}/true`)

        if (response.data.code === 200) {
          this.$message.success('已同意该用户的注册申请')
          this.fetchPendingUsers()
        } else {
          this.$message.error(response.data.msg || '操作失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('操作失败：' + error.message)
        }
      }
    },

    // 拒绝注册
    handleReject(row) {
      this.rejectForm.userId = row.id
      this.rejectForm.reason = ''
      this.rejectDialogVisible = true
    },

    // 确认拒绝
    async handleConfirmReject() {
      this.submitLoading = true
      try {
        // 调用审批接口：POST /approvals/{id}/{status}
        const response = await this.$axios.post(`/api/approvals/${this.rejectForm.userId}/false`)

        if (response.data.code === 200) {
          this.$message.success('已拒绝该用户的注册申请')
          this.rejectDialogVisible = false
          this.fetchPendingUsers()
        } else {
          this.$message.error(response.data.msg || '操作失败')
        }
      } catch (error) {
        this.$message.error('操作失败：' + error.message)
      } finally {
        this.submitLoading = false
      }
    },

    // 切换用户状态（启用/禁用）
    async handleToggleStatus(row) {
      const action = row.status === '1' ? '禁用' : '启用'
      const newStatus = row.status === '1' ? '2' : '1'

      try {
        await this.$confirm(`确定要${action}该用户吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })

        // 调用更新状态接口：POST /api/approvals/{id}/status/{status}
        const response = await this.$axios.post(`/api/approvals/${row.id}/status/${newStatus}`)

        if (response.data.code === 200) {
          this.$message.success(`${action}成功`)
          this.fetchApprovedUsers()
        } else {
          this.$message.error(response.data.msg || `${action}失败`)
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(`${action}失败：` + error.message)
        }
      }
    },

    // 编辑用户
    handleEdit(row) {
      this.editDialogVisible = true
      this.$nextTick(() => {
        this.editForm = {
          id: row.id,
          userName: row.userName,
          realName: row.realName,
          phone: row.phone,
          email: row.email,
          role: row.role,
          parkingLotSn: row.parkingLotSn
        }
      })
    },

    // 提交编辑
    handleSubmitEdit() {
      this.$refs.editForm.validate(async (valid) => {
        if (!valid) {
          return false
        }

        this.submitLoading = true
        try {
          // 使用新的后端接口 POST /api/approvals/{id}
          const requestBody = {
            realName: this.editForm.realName,
            phone: this.editForm.phone,
            email: this.editForm.email,
            role: String(this.editForm.role),
            parkingLotSn: this.editForm.parkingLotSn
          }

          const response = await this.$axios.post(`/api/approvals/${this.editForm.id}`, requestBody)

          if (response.data.code === 200) {
            this.$message.success('更新成功')
            this.editDialogVisible = false
            this.fetchApprovedUsers()
          } else {
            this.$message.error(response.data.msg || '更新失败')
          }
        } catch (error) {
          this.$message.error('更新失败：' + error.message)
        } finally {
          this.submitLoading = false
        }
      })
    },

    // 删除用户
    async handleDelete(row) {
      if (row.role === 1) {
        this.$message.warning('超级管理员不能被删除')
        return
      }

      try {
        await this.$confirm('确定要删除该用户吗？删除后无法恢复！', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })

        // 调用删除接口：DELETE /api/approvals/delete?id={id}
        const response = await this.$axios.delete('/api/approvals/delete', {
          params: { id: row.id }
        })

        if (response.data.code === 200) {
          this.$message.success('删除成功')
          this.fetchApprovedUsers()
        } else {
          this.$message.error(response.data.msg || '删除失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败：' + error.message)
        }
      }
    },

    // 对话框关闭
    handleDialogClose() {
      this.$refs.editForm && this.$refs.editForm.resetFields()
      this.editForm = {
        id: '',
        userName: '',
        realName: '',
        phone: '',
        email: '',
        role: 0,
        parkingLotSn: ''
      }
    },

    // 待审批分页
    handlePendingSizeChange(val) {
      this.pendingPagination.pageSize = val
      this.pendingPagination.currentPage = 1
      this.fetchPendingUsers()
    },
    handlePendingCurrentChange(val) {
      this.pendingPagination.currentPage = val
      this.fetchPendingUsers()
    },

    // 已审批分页
    handleApprovedSizeChange(val) {
      this.approvedPagination.pageSize = val
      this.approvedPagination.currentPage = 1
      this.fetchApprovedUsers()
    },
    handleApprovedCurrentChange(val) {
      this.approvedPagination.currentPage = val
      this.fetchApprovedUsers()
    },

    // 获取角色标签类型
    getRoleType(role) {
      const roleMap = {
        1: 'danger',    // 超级管理员
        2: 'warning',   // 车场管理员
        3: 'success'    // 操作员
      }
      return roleMap[role] || 'info'
    },

    // 获取角色文本
    getRoleText(role) {
      const roleMap = {
        1: '超级管理员',
        2: '车场管理员',
        3: '操作员'
      }
      return roleMap[role] || '未知'
    },

    // 获取状态标签类型
    getStatusType(status) {
      const statusMap = {
        '0': 'info',      // 待审核
        '1': 'success',   // 启用
        '2': 'danger',    // 禁用
        '3': 'warning'    // 审批未通过
      }
      return statusMap[status] || 'info'
    },

    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        '0': '待审核',
        '1': '启用',
        '2': '禁用',
        '3': '审批未通过'
      }
      return statusMap[status] || '未知'
    },

    // 格式化日期
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    }
  }
}
</script>

<style scoped>
.user-management {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  min-height: calc(100vh - 110px);
  max-width: 100%;
  overflow: hidden;
}

.tab-content {
  padding-top: 10px;
  max-width: 100%;
  overflow-x: auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.el-tabs {
  min-height: 400px;
}
</style>
