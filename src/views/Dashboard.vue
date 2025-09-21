<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <!-- 统计卡片 -->
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon parking">
            <i class="el-icon-location"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalParkings }}</div>
            <div class="stat-label">停车场总数</div>
          </div>
        </div>
      </el-col>
      
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon spaces">
            <i class="el-icon-s-grid"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalSpaces }}</div>
            <div class="stat-label">总车位数</div>
          </div>
        </div>
      </el-col>
      
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon available">
            <i class="el-icon-circle-check"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.availableSpaces }}</div>
            <div class="stat-label">可用车位</div>
          </div>
        </div>
      </el-col>
      
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon revenue">
            <i class="el-icon-money"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">¥{{ stats.todayRevenue }}</div>
            <div class="stat-label">今日收入</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <!-- 停车场使用率图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <div slot="header" class="card-header">
            <span>停车场使用率</span>
          </div>
          <div ref="usageChart" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <!-- 收入趋势图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <div slot="header" class="card-header">
            <span>收入趋势</span>
          </div>
          <div ref="revenueChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <!-- 最近订单 -->
      <el-col :span="12">
        <el-card class="table-card">
          <div slot="header" class="card-header">
            <span>最近订单</span>
            <el-button type="text" @click="$router.push('/orders')">查看更多</el-button>
          </div>
          <el-table :data="recentOrders" style="width: 100%">
            <el-table-column prop="orderNo" label="订单号" width="120"></el-table-column>
            <el-table-column prop="parkingName" label="停车场" width="150"></el-table-column>
            <el-table-column prop="amount" label="金额" width="80"></el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)" size="mini">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间"></el-table-column>
          </el-table>
        </el-card>
      </el-col>
      
      <!-- 停车场状态 -->
      <el-col :span="12">
        <el-card class="table-card">
          <div slot="header" class="card-header">
            <span>停车场状态</span>
            <el-button type="text" @click="$router.push('/parking')">查看更多</el-button>
          </div>
          <el-table :data="parkingStatus" style="width: 100%">
            <el-table-column prop="name" label="停车场名称" width="150"></el-table-column>
            <el-table-column prop="availableSpaces" label="可用车位" width="80"></el-table-column>
            <el-table-column prop="totalSpaces" label="总车位" width="80"></el-table-column>
            <el-table-column prop="usageRate" label="使用率" width="80">
              <template slot-scope="scope">
                <el-progress 
                  :percentage="scope.row.usageRate" 
                  :color="getUsageRateColor(scope.row.usageRate)"
                  :show-text="false"
                  :stroke-width="6"
                ></el-progress>
                <span style="margin-left: 8px;">{{ scope.row.usageRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'" size="mini">
                  {{ scope.row.status === 'active' ? '正常' : '维护' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'DashboardHome',
  data() {
    return {
      stats: {
        totalParkings: 8,
        totalSpaces: 3200,
        availableSpaces: 856,
        todayRevenue: 12580
      },
      recentOrders: [
        {
          orderNo: 'ORD001',
          parkingName: '万达广场停车场',
          amount: '25.00',
          status: 'paid',
          createTime: '2024-01-20 14:30:00'
        },
        {
          orderNo: 'ORD002',
          parkingName: '国贸中心停车场',
          amount: '40.00',
          status: 'pending',
          createTime: '2024-01-20 14:25:00'
        },
        {
          orderNo: 'ORD003',
          parkingName: '朝阳公园停车场',
          amount: '15.00',
          status: 'paid',
          createTime: '2024-01-20 14:20:00'
        }
      ],
      parkingStatus: [
        {
          name: '万达广场停车场',
          availableSpaces: 120,
          totalSpaces: 500,
          usageRate: 76,
          status: 'active'
        },
        {
          name: '国贸中心停车场',
          availableSpaces: 200,
          totalSpaces: 800,
          usageRate: 75,
          status: 'active'
        },
        {
          name: '朝阳公园停车场',
          availableSpaces: 45,
          totalSpaces: 200,
          usageRate: 77,
          status: 'active'
        }
      ]
    }
  },
  mounted() {
    this.initCharts()
  },
  methods: {
    initCharts() {
      this.initUsageChart()
      this.initRevenueChart()
    },
    initUsageChart() {
      const chart = echarts.init(this.$refs.usageChart)
      const option = {
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: '停车场使用率',
            type: 'pie',
            radius: '50%',
            data: [
              { value: 76, name: '万达广场' },
              { value: 75, name: '国贸中心' },
              { value: 77, name: '朝阳公园' },
              { value: 65, name: '三里屯' },
              { value: 82, name: '王府井' }
            ],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
      chart.setOption(option)
    },
    initRevenueChart() {
      const chart = echarts.init(this.$refs.revenueChart)
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            data: [8200, 9320, 9010, 9340, 12900, 13300, 13200],
            type: 'line',
            smooth: true,
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0, color: 'rgba(64, 158, 255, 0.3)'
                }, {
                  offset: 1, color: 'rgba(64, 158, 255, 0.1)'
                }]
              }
            }
          }
        ]
      }
      chart.setOption(option)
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
    getUsageRateColor(rate) {
      if (rate >= 90) return '#f56c6c'
      if (rate >= 70) return '#e6a23c'
      return '#67c23a'
    }
  }
}
</script>

<style scoped>
.dashboard {
  padding: 0;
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
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 24px;
  color: white;
}

.stat-icon.parking {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.stat-icon.spaces {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.stat-icon.available {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
}

.stat-icon.revenue {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.chart-card, .table-card {
  height: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
  width: 100%;
}
</style>
