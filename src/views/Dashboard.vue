<template>
  <div class="dashboard" v-loading="pageLoading" element-loading-text="加载中...">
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
            <div class="stat-number">¥{{ stats.totalIncome.toFixed ? stats.totalIncome.toFixed(2) : stats.totalIncome }}</div>
            <div class="stat-label">总收入</div>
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
            <div style="display:flex;align-items:center;gap:8px;">
              <el-input-number v-model="usageSize" :min="1" :max="20" size="small" @change="onUsageSizeChange" />
              <span style="color:#909399;font-size:12px;">显示条数</span>
            </div>
          </div>
          <div ref="usageChart" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <!-- 收入趋势图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <div slot="header" class="card-header">
            <span>收入趋势</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <el-select v-model="revenueType" size="small" @change="onRevenueTypeChange" style="width:120px;">
                <el-option label="日" value="day"></el-option>
                <el-option label="周" value="week"></el-option>
                <el-option label="月" value="month"></el-option>
              </el-select>
            </div>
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
            <div style="display:flex;align-items:center;gap:8px;">
              <el-input-number v-model="recentSize" :min="1" :max="20" size="small" @change="onSizeChange" />
              <span style="color:#909399;font-size:12px;">显示条数</span>
              <el-button type="text" @click="$router.push('/orders')">查看更多</el-button>
            </div>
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
            <div style="display:flex;align-items:center;gap:8px;">
              <el-input-number v-model="parkingStatusSize" :min="1" :max="20" size="small" @change="onParkingStatusSizeChange" />
              <span style="color:#909399;font-size:12px;">显示条数</span>
              <el-button type="text" @click="$router.push('/parking')">查看更多</el-button>
            </div>
          </div>
          <el-table :data="displayedParkingStatus" style="width: 100%">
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
      pageLoading: true, // 页面加载状态
      stats: {
        totalParkings: 0,
        totalSpaces: 0,
        availableSpaces: 0,
        totalIncome: 0
      },
      recentOrders: [],
      recentSize: 5,
      usageSize: 5,
      parkingStatusSize: 5,
      revenueType: 'week',
      revenueChartInstance: null,
      revenueData: {
        labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        values: [8200, 9320, 9010, 9340, 12900, 13300, 13200]
      },
      parkingStatusList: []
    }
  },
  computed: {
    // 根据 parkingStatusSize 显示对应数量的停车场状态
    displayedParkingStatus() {
      return this.parkingStatusList.slice(0, this.parkingStatusSize)
    }
  },
  mounted() {
    // 并行加载所有数据,提升加载速度
    Promise.all([
      this.loadStatsCard(),
      this.loadRecentOrders(),
      this.loadParkingStatus()
    ]).catch(err => {
      console.error('数据加载失败:', err)
    }).finally(() => {
      this.pageLoading = false // 数据加载完成,隐藏加载提示
    })

    // 图表初始化(依赖 DOM 元素)
    this.$nextTick(() => {
      this.initCharts()
    })
  },
  methods: {
    initCharts() {
      this.loadUsageChart()
      this.initRevenueChart()
    },
    async initRevenueChart() {
      this.revenueChartInstance = echarts.init(this.$refs.revenueChart)
      await this.loadRevenueChart()
    },
    async loadRevenueChart() {
      const chart = this.revenueChartInstance || echarts.init(this.$refs.revenueChart)

      try {
        // 调用后端接口获取数据
        const res = await this.$axios.get('/api/dashboard/getRevenueTrend', {
          params: { type: this.revenueType }
        })

        if (res && res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
          // 按创建时间从早到晚排序（从左往右时间递增）
          const dataList = res.data.data.sort((a, b) => {
            return new Date(a.createTime) - new Date(b.createTime)
          })

          // 从后端数据中提取 x 轴（时间）和 y 轴（金额）
          let labels = []
          let values = []

          if (this.revenueType === 'day') {
            // day 类型：后端返回整点时间，提取小时作为 x 轴
            labels = dataList.map(item => {
              const time = new Date(item.createTime)
              const hour = time.getHours()
              return `${hour}:00`
            })
            values = dataList.map(item => parseFloat(item.money) || 0)
          } else if (this.revenueType === 'week') {
            // week 类型：后端返回日期，转换为周几
            const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
            labels = dataList.map(item => {
              const time = new Date(item.createTime)
              const dayOfWeek = time.getDay()
              return weekDays[dayOfWeek]
            })
            values = dataList.map(item => parseFloat(item.money) || 0)
          } else if (this.revenueType === 'month') {
            // month 类型：后端返回日期，提取日期作为 x 轴
            labels = dataList.map(item => {
              const time = new Date(item.createTime)
              const day = time.getDate()
              return `${day}日`
            })
            values = dataList.map(item => parseFloat(item.money) || 0)
          }

          // 更新数据
          this.revenueData.labels = labels
          this.revenueData.values = values
        } else {
          console.warn('getRevenueTrend 返回数据格式异常', res)
          // 使用默认数据
          this.setDefaultRevenueData()
        }
      } catch (err) {
        console.error('加载收入趋势失败', err)
        // 使用默认数据
        this.setDefaultRevenueData()
      }

      // 渲染图表
      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: params => {
            const param = params[0]
            return `${param.name}<br/>收入: ¥${param.value.toFixed(2)}`
          }
        },
        xAxis: {
          type: 'category',
          data: this.revenueData.labels,
          axisLabel: {
            rotate: this.revenueType === 'month' ? 45 : 0
          }
        },
        yAxis: {
          type: 'value',
          name: '收入(元)',
          axisLabel: {
            formatter: '¥{value}'
          }
        },
        series: [{
          data: this.revenueData.values,
          type: 'line',
          smooth: true,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
                { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
              ]
            }
          },
          lineStyle: {
            color: '#409EFF',
            width: 2
          },
          itemStyle: {
            color: '#409EFF'
          }
        }]
      }
      chart.setOption(option)
    },

    // 设置默认收入数据（后端接口失败时使用）
    setDefaultRevenueData() {
      if (this.revenueType === 'month') {
        const now = new Date()
        const year = now.getFullYear()
        const month = now.getMonth()
        const lastDay = new Date(year, month + 1, 0).getDate()
        this.revenueData.labels = Array.from({ length: lastDay }, (_, i) => `${i + 1}日`)
        this.revenueData.values = new Array(lastDay).fill(0)
      } else if (this.revenueType === 'week') {
        this.revenueData.labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
        this.revenueData.values = [0, 0, 0, 0, 0, 0, 0]
      } else {
        this.revenueData.labels = Array.from({ length: 24 }, (_, i) => `${i}:00`)
        this.revenueData.values = new Array(24).fill(0)
      }
    },
    onRevenueTypeChange() {
      this.loadRevenueChart()
    },
    async loadRecentOrders() {
      try {
  const res = await this.$axios.get('/api/dashboard/getRecentOrders', { params: { size: this.recentSize } })
        if (res && res.data && res.data.code === 200) {
          const arr = res.data.data || []
          this.recentOrders = arr.map(r => ({
            orderNo: r.paymentNo,
            parkingName: r.parkName,
            amount: parseFloat(r.payMoney).toFixed ? parseFloat(r.payMoney).toFixed(2) : r.payMoney,
            status: (r.status === '1') ? 'paid' : (r.status === '0' ? 'pending' : 'cancelled'),
            createTime: r.createTime
          }))
        } else {
          console.warn('getRecentOrders 返回异常', res)
        }
      } catch (err) {
        console.error('加载最近订单失败', err)
      }
    },
    async loadStatsCard() {
      try {
        const res = await fetch('/api/dashboard/getStatisticsCard')
        const json = await res.json()
        if (json && json.code === 200 && json.data) {
          const d = json.data
          this.stats.totalParkings = parseInt(d.totalParking || 0)
          this.stats.totalSpaces = parseInt(d.totalParkingSpaces || 0)
          this.stats.availableSpaces = parseInt(d.availableSpaces || 0)
          // 后端返回 totalIncome 字段
          this.stats.totalIncome = d.totalIncome !== null ? parseFloat(d.totalIncome) : 0
        } else {
          console.warn('getStatisticsCard 返回异常', json)
        }
      } catch (err) {
        console.error('加载统计卡片失败', err)
      }
    },
    async loadUsageChart() {
      const chart = echarts.init(this.$refs.usageChart)
      try {
          const res = await this.$axios.get('/api/dashboard/getParkingUsage', { params: { size: this.usageSize } })
        if (res && res.data && res.data.code === 200) {
          const list = res.data.data || []
          const seriesData = list.map(item => ({ name: item.parkName, value: parseFloat(item.parkUsage) || 0 }))
          const legendData = list.map(item => item.parkName)
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: params => `${params.name}: ${params.value}% (${(list.find(i=>i.parkName===params.name)||{}).usedSpaces || '-'} / ${(list.find(i=>i.parkName===params.name)||{}).totalSpaces || '-'})`
            },
            legend: { orient: 'vertical', left: 'left', data: legendData },
            series: [
              { name: '停车场使用率', type: 'pie', radius: '50%', data: seriesData, emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } } }
            ]
          }
          chart.setOption(option)
        } else {
          console.warn('getParkingUsage 返回异常', res)
        }
      } catch (err) {
        console.error('加载停车场使用率数据失败', err)
      }
    },

    onSizeChange() {
      // when recent orders size changes, refresh recent orders only
      this.loadRecentOrders()
    },
    onUsageSizeChange() {
      // when usage size changes, refresh usage chart only
      this.loadUsageChart()
    },
    onParkingStatusSizeChange() {
      // when parking status size changes, reload parking status data
      this.loadParkingStatus()
    },
    async loadParkingStatus() {
      try {
        const res = await this.$axios.get('/api/dashboard/getParkingStatus', {
          params: { size: this.parkingStatusSize }
        })
        if (res && res.data && res.data.code === 200) {
          const list = res.data.data || []
          this.parkingStatusList = list.map(item => {
            const totalSpaces = parseInt(item.totalSpaces) || 0
            const usedSpaces = parseInt(item.usedSpaces) || 0
            const availableSpaces = totalSpaces - usedSpaces
            const usageRate = parseFloat(item.parkUsage) || 0

            return {
              name: item.parkName,
              parkSn: item.parkSn,
              availableSpaces: availableSpaces,
              totalSpaces: totalSpaces,
              usageRate: Math.round(usageRate), // 四舍五入为整数
              status: item.parkStatus === '1' ? 'active' : 'maintenance'
            }
          })
        } else {
          console.warn('getParkingStatus 返回异常', res)
        }
      } catch (err) {
        console.error('加载停车场状态失败', err)
        // 降级：使用默认数据
        this.parkingStatusList = []
      }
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
