<template>
  <div class="parking-management">
    <el-card>
      <div slot="header" class="card-header">
        <span>停车场管理</span>
        <el-button type="primary" @click="showAddDialog = true">
          <i class="el-icon-plus"></i>
          添加停车场
        </el-button>
      </div>

      <!-- 搜索区域 -->
      <div class="search-area">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="车场编号">
            <el-input
              v-model="searchForm.code"
              placeholder="请输入车场编号"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="停车场名称">
            <el-input
              v-model="searchForm.name"
              placeholder="请输入停车场名称"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option label="正常" value="active"></el-option>
              <el-option label="维护中" value="maintenance"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="el-icon-search"></i>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="el-icon-refresh"></i>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域 -->
      <el-table
        :data="parkingList"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="code" label="车场编号" width="140"></el-table-column>
        <el-table-column prop="name" label="停车场名称" min-width="150"></el-table-column>
        <el-table-column prop="address" label="地址" min-width="200"></el-table-column>
        <el-table-column prop="totalSpaces" label="总车位" width="100"></el-table-column>
        <el-table-column prop="availableSpaces" label="可用车位" width="100"></el-table-column>
        <el-table-column prop="hourlyRate" label="时租价格" width="100">
          <template slot-scope="scope">
            ¥{{ scope.row.hourlyRate }}/小时
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '正常' : '维护中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160"></el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(scope.row)">删除</el-button>
            <el-button size="mini" type="info" @click="handleViewDetails(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        />
      </div>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="showAddDialog"
      width="600px"
      @close="resetForm"
    >
      <el-form
        :model="parkingForm"
        :rules="parkingRules"
        ref="parkingForm"
        label-width="100px"
      >
        <el-form-item label="停车场名称" prop="name">
          <el-input v-model="parkingForm.name" placeholder="请输入停车场名称"></el-input>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="parkingForm.address" placeholder="请输入详细地址"></el-input>
        </el-form-item>
        <el-form-item label="总车位数" prop="totalSpaces">
          <el-input-number
            v-model="parkingForm.totalSpaces"
            :min="1"
            :max="10000"
            placeholder="请输入总车位数"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="可用车位数" prop="availableSpaces">
          <el-input-number
            v-model="parkingForm.availableSpaces"
            :min="0"
            :max="parkingForm.totalSpaces"
            placeholder="请输入可用车位数"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="时租价格" prop="hourlyRate">
          <el-input-number
            v-model="parkingForm.hourlyRate"
            :min="0"
            :precision="2"
            placeholder="请输入时租价格"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="parkingForm.contactPerson" placeholder="请输入联系人姓名"></el-input>
        </el-form-item>
        <el-form-item label="联系人电话" prop="contactPhone">
          <el-input v-model="parkingForm.contactPhone" placeholder="请输入联系人电话"></el-input>
        </el-form-item>
        <el-form-item label="营业时间" prop="openingHours">
          <el-input v-model="parkingForm.openingHours" placeholder="请输入营业时间，如：06:00-23:00"></el-input>
        </el-form-item>
        <el-form-item label="纬度" prop="lat">
          <el-input-number
            v-model="parkingForm.lat"
            :precision="6"
            placeholder="请输入纬度"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="经度" prop="lng">
          <el-input-number
            v-model="parkingForm.lng"
            :precision="6"
            placeholder="请输入经度"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="parkingForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="正常" value="active"></el-option>
            <el-option label="维护中" value="maintenance"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      title="停车场详情"
      :visible.sync="showDetailDialog"
      width="500px"
    >
      <div v-if="currentParking" class="parking-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="停车场名称">{{ currentParking.name }}</el-descriptions-item>
          <el-descriptions-item label="地址">{{ currentParking.address }}</el-descriptions-item>
          <el-descriptions-item label="总车位数">{{ currentParking.totalSpaces }}</el-descriptions-item>
          <el-descriptions-item label="可用车位数">{{ currentParking.availableSpaces }}</el-descriptions-item>
          <el-descriptions-item label="使用率">
            {{ Math.round((currentParking.totalSpaces - currentParking.availableSpaces) / currentParking.totalSpaces * 100) }}%
          </el-descriptions-item>
          <el-descriptions-item label="时租价格">¥{{ currentParking.hourlyRate }}/小时</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentParking.contactPerson || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系人电话">{{ currentParking.contactPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="营业时间">{{ currentParking.openingHours || '-' }}</el-descriptions-item>
          <el-descriptions-item label="纬度">{{ currentParking.lat || '-' }}</el-descriptions-item>
          <el-descriptions-item label="经度">{{ currentParking.lng || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentParking.status === 'active' ? 'success' : 'danger'">
              {{ currentParking.status === 'active' ? '正常' : '维护中' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentParking.createTime }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'ParkingManagement',
  data() {
    return {
      searchForm: {
        code: '',
        name: '',
        status: ''
      },
      showAddDialog: false,
      showDetailDialog: false,
      currentParking: null,
      isEdit: false,
      currentPage: 1,
      pageSize: 10,
      total: 0,
      selectedRows: [],
      parkingForm: {
        name: '',
        address: '',
        totalSpaces: 0,
        availableSpaces: 0,
        hourlyRate: 0,
        contactPerson: '',
        contactPhone: '',
        openingHours: '',
        lat: 0,
        lng: 0,
        status: 'active'
      },
      parkingRules: {
        name: [
          { required: true, message: '请输入停车场名称', trigger: 'blur' }
        ],
        address: [
          { required: true, message: '请输入地址', trigger: 'blur' }
        ],
        totalSpaces: [
          { required: true, message: '请输入总车位数', trigger: 'blur' }
        ],
        availableSpaces: [
          { required: true, message: '请输入可用车位数', trigger: 'blur' }
        ],
        hourlyRate: [
          { required: true, message: '请输入时租价格', trigger: 'blur' }
        ],
        contactPerson: [
          { required: true, message: '请输入联系人姓名', trigger: 'blur' }
        ],
        contactPhone: [
          { required: true, message: '请输入联系人电话', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
        ],
        openingHours: [
          { required: true, message: '请输入营业时间', trigger: 'blur' }
        ],
        lat: [
          { required: true, message: '请输入纬度', trigger: 'blur' }
        ],
        lng: [
          { required: true, message: '请输入经度', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      }
    }
  },
  computed: {
    ...mapState('parking', ['parkingList', 'loading']),
    dialogTitle() {
      return this.isEdit ? '编辑停车场' : '添加停车场'
    }
  },
  mounted() {
    this.fetchParkingList({
      page: this.currentPage,
      pageSize: this.pageSize,
      name: this.searchForm.name,
      code: this.searchForm.code,
      status: this.searchForm.status
    }).then((result) => this.updateTotal(result.total))
  },
  methods: {
    ...mapActions('parking', ['fetchParkingList', 'addParking', 'getParkingDetail', 'updateParking', 'deleteParking']),
    updateTotal(totalFromBackend) {
      if (totalFromBackend !== undefined) {
        this.total = totalFromBackend
      }
    },
    handleSearch() {
      this.currentPage = 1
      this.fetchParkingList({
        page: this.currentPage,
        pageSize: this.pageSize,
        name: this.searchForm.name,
        code: this.searchForm.code,
        status: this.searchForm.status
      }).then((result) => this.updateTotal(result.total))
    },
    handleReset() {
      this.searchForm = {
        code: '',
        name: '',
        status: ''
      }
      this.currentPage = 1
      this.fetchParkingList({
        page: this.currentPage,
        pageSize: this.pageSize
      }).then((result) => this.updateTotal(result.total))
    },
    handleSelectionChange(selection) {
      this.selectedRows = selection
    },
    async handleEdit(row) {
      try {
        // 获取完整的停车场详情
        const detail = await this.getParkingDetail(row.code)
        this.isEdit = true
        this.parkingForm = {
          code: detail.code,
          name: detail.name,
          address: detail.address,
          totalSpaces: detail.totalSpaces,
          availableSpaces: detail.availableSpaces,
          hourlyRate: detail.hourlyRate,
          contactPerson: detail.contactPerson || '',
          contactPhone: detail.contactPhone || '',
          openingHours: detail.openingHours || '',
          lat: detail.lat || 0,
          lng: detail.lng || 0,
          status: detail.status
        }
        this.showAddDialog = true
      } catch (error) {
        this.$message.error(error.message || '获取停车场信息失败')
      }
    },
    handleDelete(row) {
      this.$confirm(`确定要删除停车场"${row.name}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await this.deleteParking(row.code)
          this.$message.success('删除成功')
          this.fetchParkingList({
            page: this.currentPage,
            pageSize: this.pageSize,
            name: this.searchForm.name,
            code: this.searchForm.code,
            status: this.searchForm.status
          }).then((result) => this.updateTotal(result.total))
        } catch (error) {
          this.$message.error(error.message || '删除失败')
        }
      })
    },
    async handleViewDetails(row) {
      try {
        const detail = await this.getParkingDetail(row.code)
        this.currentParking = detail
        this.showDetailDialog = true
      } catch (error) {
        this.$message.error(error.message || '获取详情失败')
      }
    },
    async handleSubmit() {
      this.$refs.parkingForm.validate(async (valid) => {
        if (valid) {
          try {
            if (!this.isEdit) {
              // 添加停车场
              await this.addParking(this.parkingForm)
              this.$message.success('添加成功')
            } else {
              // 编辑停车场
              await this.updateParking(this.parkingForm)
              this.$message.success('编辑成功')
            }
            this.showAddDialog = false
            this.fetchParkingList({
              page: this.currentPage,
              pageSize: this.pageSize,
              name: this.searchForm.name,
              code: this.searchForm.code,
              status: this.searchForm.status
            }).then((result) => this.updateTotal(result.total))
          } catch (error) {
            this.$message.error(error.message || '操作失败')
          }
        }
      })
    },
    resetForm() {
      this.$refs.parkingForm.resetFields()
      this.parkingForm = {
        name: '',
        address: '',
        totalSpaces: 0,
        availableSpaces: 0,
        hourlyRate: 0,
        contactPerson: '',
        contactPhone: '',
        openingHours: '',
        lat: 0,
        lng: 0,
        status: 'active'
      }
      this.isEdit = false
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1
      this.fetchParkingList({
        page: this.currentPage,
        pageSize: this.pageSize,
        name: this.searchForm.name,
        code: this.searchForm.code,
        status: this.searchForm.status
      }).then((result) => this.updateTotal(result.total))
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchParkingList({
        page: this.currentPage,
        pageSize: this.pageSize,
        name: this.searchForm.name,
        code: this.searchForm.code,
        status: this.searchForm.status
      }).then((result) => this.updateTotal(result.total))
    }
  }
}
</script>

<style scoped>
.parking-management {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-area {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.search-form {
  margin: 0;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.parking-detail {
  padding: 10px 0;
}
</style>
