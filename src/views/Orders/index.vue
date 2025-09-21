<template>
  <div class="orders-management">
    <el-card>
      <div slot="header" class="card-header">
        <span>订单记录管理</span>
        <div class="header-actions">
          <el-button type="success" @click="handleExport">
            <i class="el-icon-download"></i>
            导出订单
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
          <el-form-item label="订单号">
            <el-input
              v-model="searchForm.orderNo"
              placeholder="请输入订单号"
              clearable
              style="width: 150px"
            />
          </el-form-item>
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
          <el-form-item label="支付状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option label="已支付" value="paid"></el-option>
              <el-option label="待支付" value="pending"></el-option>
              <el-option label="已取消" value="cancelled"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间">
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

      <!-- 统计卡片 -->
      <div class="stats-cards">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon total">
                <i class="el-icon-s-order"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.totalOrders }}</div>
                <div class="stat-label">总订单数</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon paid">
                <i class="el-icon-circle-check"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.paidOrders }}</div>
                <div class="stat-label">已支付</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon pending">
                <i class="el-icon-time"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.pendingOrders }}</div>
                <div class="stat-label">待支付</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon revenue">
                <i class="el-icon-money"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">¥{{ stats.totalRevenue }}</div>
                <div class="stat-label">总收入</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 表格区域 -->
      <el-table
        :data="filteredOrdersList"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="orderNo" label="订单号" width="150"></el-table-column>
        <el-table-column prop="plateNumber" label="车牌号" width="120"></el-table-column>
        <el-table-column prop="parkingName" label="停车场" min-width="150"></el-table-column>
        <el-table-column prop="amount" label="金额" width="100">
          <template slot-scope="scope">
            ¥{{ scope.row.amount }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="支付状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160"></el-table-column>
        <el-table-column prop="payTime" label="支付时间" width="160">
          <template slot-scope="scope">
            {{ scope.row.payTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleViewDetails(scope.row)">详情</el-button>
            <el-button 
              v-if="scope.row.status === 'pending'"
              size="mini" 
              type="success" 
              @click="handleConfirmPayment(scope.row)"
            >
              确认支付
            </el-button>
            <el-button 
              v-if="scope.row.status === 'pending'"
              size="mini" 
              type="danger" 
              @click="handleCancelOrder(scope.row)"
            >
              取消订单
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
      title="订单详情"
      :visible.sync="showDetailDialog"
      width="600px"
    >
      <div v-if="currentOrder" class="order-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ currentOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="车牌号">{{ currentOrder.plateNumber }}</el-descriptions-item>
          <el-descriptions-item label="停车场">{{ currentOrder.parkingName }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">¥{{ currentOrder.amount }}</el-descriptions-item>
          <el-descriptions-item label="支付状态">
            <el-tag :type="getStatusType(currentOrder.status)">
              {{ getStatusText(currentOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentOrder.createTime }}</el-descriptions-item>
          <el-descriptions-item label="支付时间">{{ currentOrder.payTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ currentOrder.paymentMethod || '微信支付' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 确认支付对话框 -->
    <el-dialog
      title="确认支付"
      :visible.sync="showConfirmPaymentDialog"
      width="400px"
    >
      <div class="confirm-payment-form">
        <p>确定要确认订单 <strong>{{ confirmPaymentOrder?.orderNo }}</strong> 的支付吗？</p>
        <el-form :model="confirmPaymentForm" label-width="100px">
          <el-form-item label="支付金额">
            <el-input-number
              v-model="confirmPaymentForm.amount"
              :precision="2"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="支付方式">
            <el-select v-model="confirmPaymentForm.paymentMethod" style="width: 100%">
              <el-option label="微信支付" value="wechat"></el-option>
              <el-option label="支付宝" value="alipay"></el-option>
              <el-option label="现金支付" value="cash"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="confirmPaymentForm.remark"
              type="textarea"
              placeholder="请输入备注信息"
              :rows="3"
            />
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="showConfirmPaymentDialog = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmPaymentSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'OrdersManagement',
  data() {
    return {
      searchForm: {
        orderNo: '',
        plateNumber: '',
        parkingName: '',
        status: '',
        dateRange: []
      },
      showDetailDialog: false,
      showConfirmPaymentDialog: false,
      currentOrder: null,
      confirmPaymentOrder: null,
      currentPage: 1,
      pageSize: 10,
      total: 0,
      selectedRows: [],
      confirmPaymentForm: {
        amount: 0,
        paymentMethod: 'wechat',
        remark: ''
      },
      parkingOptions: [
        { name: '万达广场停车场' },
        { name: '国贸中心停车场' },
        { name: '朝阳公园停车场' },
        { name: '三里屯太古里停车场' }
      ],
      stats: {
        totalOrders: 0,
        paidOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0
      }
    }
  },
  computed: {
    ...mapState('orders', ['ordersList', 'loading']),
    filteredOrdersAll() {
      let filtered = this.ordersList
      
      if (this.searchForm.orderNo) {
        filtered = filtered.filter(item => 
          item.orderNo.toLowerCase().includes(this.searchForm.orderNo.toLowerCase())
        )
      }
      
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
          const createTime = new Date(item.createTime)
          return createTime >= new Date(startTime) && createTime <= new Date(endTime)
        })
      }
      return filtered
    },
    filteredOrdersList() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.filteredOrdersAll.slice(start, end)
    }
  },
  mounted() {
    this.fetchOrdersList()
  },
  methods: {
    ...mapActions('orders', ['fetchOrdersList']),
    updateStatsAndTotal() {
      const all = this.filteredOrdersAll
      this.total = all.length
      this.calculateStats(all)
    },
    calculateStats(orders) {
      this.stats.totalOrders = orders.length
      this.stats.paidOrders = orders.filter(order => order.status === 'paid').length
      this.stats.pendingOrders = orders.filter(order => order.status === 'pending').length
      this.stats.totalRevenue = orders
        .filter(order => order.status === 'paid')
        .reduce((sum, order) => sum + parseFloat(order.amount), 0)
    },
    getStatusType(status) {
      const statusMap = {
        paid: 'success',
        pending: 'warning',
        cancelled: 'danger'
      }
      return statusMap[status] || 'info'
    },
    getStatusText(status) {
      const statusMap = {
        paid: '已支付',
        pending: '待支付',
        cancelled: '已取消'
      }
      return statusMap[status] || '未知'
    },
    handleSearch() {
      this.currentPage = 1
      this.updateStatsAndTotal()
    },
    handleReset() {
      this.searchForm = {
        orderNo: '',
        plateNumber: '',
        parkingName: '',
        status: '',
        dateRange: []
      }
      this.currentPage = 1
      this.updateStatsAndTotal()
    },
    handleRefresh() {
      this.fetchOrdersList()
      this.$message.success('刷新成功')
      this.updateStatsAndTotal()
    },
    handleSelectionChange(selection) {
      this.selectedRows = selection
    },
    handleViewDetails(row) {
      this.currentOrder = row
      this.showDetailDialog = true
    },
    handleConfirmPayment(row) {
      this.confirmPaymentOrder = row
      this.confirmPaymentForm = {
        amount: parseFloat(row.amount),
        paymentMethod: 'wechat',
        remark: ''
      }
      this.showConfirmPaymentDialog = true
    },
    handleConfirmPaymentSubmit() {
      if (!this.confirmPaymentForm.amount || this.confirmPaymentForm.amount <= 0) {
        this.$message.error('请输入有效的支付金额')
        return
      }
      
      // 这里应该调用确认支付API
      this.$message.success('确认支付成功')
      this.showConfirmPaymentDialog = false
      this.fetchOrdersList()
    },
    handleCancelOrder(row) {
      this.$confirm(`确定要取消订单"${row.orderNo}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 这里应该调用取消订单API
        this.$message.success('取消订单成功')
        this.fetchOrdersList()
      })
    },
    handleExport() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请选择要导出的订单')
        return
      }
      
      // 这里应该调用导出API
      this.$message.success(`成功导出 ${this.selectedRows.length} 个订单`)
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1
      this.updateStatsAndTotal()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.updateStatsAndTotal()
    }
  }
}
</script>

<style scoped>
.orders-management {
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

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 20px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.stat-icon.paid {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.stat-icon.revenue {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.order-detail {
  padding: 10px 0;
}

.confirm-payment-form {
  padding: 10px 0;
}
</style>
