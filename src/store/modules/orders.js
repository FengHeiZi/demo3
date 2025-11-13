import axios from 'axios'
import JSONbig from 'json-bigint'

// 配置 axios 处理大数字
const JSONbigString = JSONbig({ storeAsString: true })
const axiosInstance = axios.create({
  responseType: 'text',
  transformResponse: [function (data) {
    if (typeof data === 'string' && data) {
      try {
        return JSONbigString.parse(data)
      } catch (err) {
        return data
      }
    }
    return data
  }]
})

const state = {
  ordersList: [],
  loading: false
}

const mutations = {
  SET_ORDERS_LIST(state, list) {
    state.ordersList = list
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  }
}

const actions = {
  async fetchOrdersList({ commit }, payload = {}) {
    // payload 可包含筛选与分页字段：paymentNo, parkingName, parkingCode, plateNumber, payStatus, startTime, endTime, page, pageSize
    commit('SET_LOADING', true)
    try {
      const params = {
        paymentNo: payload.paymentNo || '',
        parkingName: payload.parkingName || payload.parking || '',
        parkingCode: payload.parkingCode || '',
        plateNumber: payload.plateNumber || '',
        payStatus: payload.payStatus || payload.status || '',
        page: payload.page || payload.current || 1,
        pageSize: payload.pageSize || payload.size || 10
      }

      // 使用 POST 发送 JSON body 到后端（更兼容代理和服务器）
      const res = await axiosInstance.post('/api/payment/getPaymentList', params, { headers: { 'Content-Type': 'application/json' } })
      if (res && res.data && res.data.code === 200 && res.data.data) {
        const records = res.data.data.records || []
        const mapped = records.map(r => ({
          // ✅ 保留后端原始字段名，方便前端直接使用
          paymentId: r.paymentId,
          paymentNo: r.paymentNo,
          plateNumber: r.plateNumber,
          parkName: r.parkName,
          payMoney: parseFloat(r.payMoney),
          payType: r.payType,  // ✅ 添加支付方式字段
          status: (r.status === '1') ? 'paid' : (r.status === '0' ? 'pending' : 'cancelled'),
          createTime: r.createTime,
          payTime: r.payTime || null,

          // ✅ 同时保留旧字段名，兼容可能的旧代码
          id: r.paymentId,
          orderNo: r.paymentNo,
          parkingName: r.parkName,
          parkingCode: r.parkingCode || r.parkCode || '',
          amount: parseFloat(r.payMoney),

          raw: r  // 保留原始数据
        }))

        // 按 createTime 降序排序（时间字符串格式假设为 yyyy-MM-dd HH:mm:ss）
        mapped.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))

        commit('SET_ORDERS_LIST', mapped)
        return res
      } else {
        // 返回非200或格式不对时清空列表
        commit('SET_ORDERS_LIST', [])
        return res
      }
    } catch (error) {
      console.error('获取订单列表失败:', error)
      commit('SET_ORDERS_LIST', [])
      return { error }
    } finally {
      commit('SET_LOADING', false)
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
