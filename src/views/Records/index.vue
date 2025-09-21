<template>
  <div class="records-management">
    <el-card>
      <div slot="header" class="card-header">
        <span>进出场记录管理</span>
        <div class="header-actions">
          <el-button type="success" @click="handleExport">
            <i class="el-icon-download"></i>
            导出记录
          </el-button>
          <el-button type="primary" @click="handleRefresh">
            <i class="el-icon-refresh"></i>
            刷新
          </el-button>
        </div>
      </div>

      <!-- 搜索区域 -->
      <div class="search-area">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="车牌号">
            <el-input
              v-model="searchForm.plateNumber"
              placeholder="请输入车牌号"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="停车场">
            <el-select v-model="searchForm.parkingName" placeholder="请选择停车场" clearable style="width: 200px">
              <el-option
                v-for="parking in parkingOptions"
                :key="parking.name"
                :label="parking.name"
                :value="parking.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option label="已完成" value="completed"></el-option>
              <el-option label="停车中" value="parking"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="进场时间">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
              style="width: 350px"
            />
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
        :data="filteredRecordsList"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="plateNumber" label="车牌号" width="120"></el-table-column>
        <el-table-column prop="parkingName" label="停车场" min-width="150"></el-table-column>
        <el-table-column prop="entryTime" label="进场时间" width="160"></el-table-column>
        <el-table-column prop="exitTime" label="出场时间" width="160">
          <template slot-scope="scope">
            {{ scope.row.exitTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="停车时长" width="120"></el-table-column>
        <el-table-column prop="amount" label="费用" width="100">
          <template slot-scope="scope">
            {{ scope.row.amount > 0 ? `¥${scope.row.amount}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'completed' ? 'success' : 'warning'">
              {{ scope.row.status === 'completed' ? '已完成' : '停车中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleViewDetails(scope.row)">详情</el-button>
            <el-button 
              v-if="scope.row.status === 'parking'"
              size="mini" 
              type="danger" 
              @click="handleForceExit(scope.row)"
            >
              强制出场
            </el-button>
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

    <!-- 详情对话框 -->
    <el-dialog
      title="进出场记录详情"
      :visible.sync="showDetailDialog"
      width="600px"
    >
      <div v-if="currentRecord" class="record-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="记录ID">{{ currentRecord.id }}</el-descriptions-item>
          <el-descriptions-item label="车牌号">{{ currentRecord.plateNumber }}</el-descriptions-item>
          <el-descriptions-item label="停车场">{{ currentRecord.parkingName }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentRecord.status === 'completed' ? 'success' : 'warning'">
              {{ currentRecord.status === 'completed' ? '已完成' : '停车中' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="进场时间">{{ currentRecord.entryTime }}</el-descriptions-item>
          <el-descriptions-item label="出场时间">{{ currentRecord.exitTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="停车时长">{{ currentRecord.duration }}</el-descriptions-item>
          <el-descriptions-item label="停车费用">
            {{ currentRecord.amount > 0 ? `¥${currentRecord.amount}` : '-' }}
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 如果有图片，可以在这里显示 -->
        <div v-if="currentRecord.images && currentRecord.images.length > 0" class="record-images">
          <h4>相关图片</h4>
          <div class="image-gallery">
            <el-image
              v-for="(image, index) in currentRecord.images"
              :key="index"
              :src="image"
              :preview-src-list="currentRecord.images"
              class="record-image"
            />
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 强制出场对话框 -->
    <el-dialog
      title="强制出场"
      :visible.sync="showForceExitDialog"
      width="400px"
    >
      <div class="force-exit-form">
        <p>确定要强制车辆 <strong>{{ forceExitRecord?.plateNumber }}</strong> 出场吗？</p>
        <el-form :model="forceExitForm" label-width="100px">
          <el-form-item label="出场时间">
            <el-date-picker
              v-model="forceExitForm.exitTime"
              type="datetime"
              placeholder="选择出场时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="forceExitForm.remark"
              type="textarea"
              placeholder="请输入备注信息"
              :rows="3"
            />
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="showForceExitDialog = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmForceExit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'RecordsManagement',
  data() {
    return {
      searchForm: {
        plateNumber: '',
        parkingName: '',
        status: '',
        dateRange: []
      },
      showDetailDialog: false,
      showForceExitDialog: false,
      currentRecord: null,
      forceExitRecord: null,
      currentPage: 1,
      pageSize: 10,
      total: 0,
      selectedRows: [],
      forceExitForm: {
        exitTime: '',
        remark: ''
      },
      parkingOptions: [
        { name: '万达广场停车场' },
        { name: '国贸中心停车场' },
        { name: '朝阳公园停车场' },
        { name: '三里屯太古里停车场' }
      ]
    }
  },
  computed: {
    ...mapState('records', ['recordsList', 'loading']),
    filteredRecordsAll() {
      let filtered = this.recordsList
      
      if (this.searchForm.plateNumber) {
        filtered = filtered.filter(item => 
          item.plateNumber.toLowerCase().includes(this.searchForm.plateNumber.toLowerCase())
        )
      }
      
      if (this.searchForm.parkingName) {
        filtered = filtered.filter(item => item.parkingName === this.searchForm.parkingName)
      }
      
      if (this.searchForm.status) {
        filtered = filtered.filter(item => item.status === this.searchForm.status)
      }
      
      if (this.searchForm.dateRange && this.searchForm.dateRange.length === 2) {
        const [startTime, endTime] = this.searchForm.dateRange
        filtered = filtered.filter(item => {
          const entryTime = new Date(item.entryTime)
          return entryTime >= new Date(startTime) && entryTime <= new Date(endTime)
        })
      }
      
      return filtered
    },
    filteredRecordsList() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.filteredRecordsAll.slice(start, end)
    }
  },
  mounted() {
    this.fetchRecordsList()
  },
  methods: {
    ...mapActions('records', ['fetchRecordsList']),
    updateTotal() {
      this.total = this.filteredRecordsAll.length
    },
    handleSearch() {
      this.currentPage = 1
      this.updateTotal()
    },
    handleReset() {
      this.searchForm = {
        plateNumber: '',
        parkingName: '',
        status: '',
        dateRange: []
      }
      this.currentPage = 1
      this.updateTotal()
    },
    handleRefresh() {
      this.fetchRecordsList()
      this.$message.success('刷新成功')
      this.updateTotal()
    },
    handleSelectionChange(selection) {
      this.selectedRows = selection
    },
    handleViewDetails(row) {
      this.currentRecord = row
      this.showDetailDialog = true
    },
    handleForceExit(row) {
      this.forceExitRecord = row
      this.forceExitForm = {
        exitTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        remark: ''
      }
      this.showForceExitDialog = true
    },
    handleConfirmForceExit() {
      if (!this.forceExitForm.exitTime) {
        this.$message.error('请选择出场时间')
        return
      }
      
      // 这里应该调用强制出场API
      this.$message.success('强制出场成功')
      this.showForceExitDialog = false
      this.fetchRecordsList()
    },
    handleExport() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请选择要导出的记录')
        return
      }
      
      // 这里应该调用导出API
      this.$message.success(`成功导出 ${this.selectedRows.length} 条记录`)
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1
      this.updateTotal()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.updateTotal()
    }
  }
}
</script>

<style scoped>
.records-management {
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

.record-detail {
  padding: 10px 0;
}

.record-images {
  margin-top: 20px;
}

.image-gallery {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.record-image {
  width: 100px;
  height: 100px;
  border-radius: 4px;
  cursor: pointer;
}

.force-exit-form {
  padding: 10px 0;
}
</style>
