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
  recordsList: [],
  loading: false
}
const mutations = {
  SET_RECORDS_LIST(state, list) {
    state.recordsList = list
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  }
}

const actions = {
  /**
   * params: { page, size, plateNumber?, parkingName?, status?, startTime?, endTime? }
   * returns: { total }
   */
  async fetchRecordsList({ commit }, params = {}) {
    commit('SET_LOADING', true)
    try {
      const query = {
        plateNumber: params.plateNumber || '',
        parkingName: params.parkingName || '',
        status: params.status || '',
        startTime: params.startTime || '',
        endTime: params.endTime || '',
        page: params.page || 1,
        size: params.size || 10
      }
  const { data } = await axiosInstance.get('/api/parkRecord/getParkRecord', { params: query })
      if (data && data.code === 200) {
        const records = (data.data && data.data.records) || []
        const mapped = records.map(item => ({
          id: item.recordId,
          recordNo: item.recordNo,
          parkingLotSn: item.parkingLotSn,
          parkingName: item.parkName,
          plateNumber: item.plateNumber,
          entryTime: item.inTime,
          exitTime: item.outTime,
          images: [item.entryImage, item.exitImage].filter(Boolean),
          duration: item.stopTime || '',
          durationMinutes: isNaN(Number(item.stopTime)) ? null : Number(item.stopTime),
          amount: parseFloat(item.totalAmount) || 0,
          // backend: '1' = 停车中, '2' = 已完成
          status: item.status === '2' ? 'completed' : 'parking',
          createTime: item.createTime,
          updateTime: item.updateTime
        }))
        commit('SET_RECORDS_LIST', mapped)
        return { total: Number(data.data.total || mapped.length) }
      } else {
        commit('SET_RECORDS_LIST', [])
        return { total: 0 }
      }
    } catch (error) {
      console.error('获取进出场记录失败:', error)
      commit('SET_RECORDS_LIST', [])
      return { total: 0 }
    } finally {
      commit('SET_LOADING', false)
    }
  }
  ,
  async fetchRecordDetail(_, recordNo) {
    try {
      const { data } = await axiosInstance.get('/api/parkRecord/getCarInfo', { params: { recordNo } })
      if (data && data.code === 200 && data.data) {
        const item = data.data
        const mapped = {
          id: item.recordId,
          recordNo: item.recordNo,
          parkingLotSn: item.parkingLotSn,
          parkingName: item.parkName,
          plateNumber: item.plateNumber,
          entryTime: item.inTime,
          exitTime: item.outTime === '-' ? null : item.outTime,
          images: [item.entryImage, item.exitImage].filter(Boolean),
          duration: item.stopTime || '',
          durationMinutes: isNaN(Number(item.stopTime)) ? null : Number(item.stopTime),
          amount: isNaN(parseFloat(item.totalAmount)) ? 0 : parseFloat(item.totalAmount),
          // backend: '1' = 停车中, '2' = 已完成
          status: item.status === '2' ? 'completed' : 'parking',
          createTime: item.createTime,
          updateTime: item.updateTime,
          rawStatus: item.status
        }
        return mapped
      }
      throw new Error(data?.msg || 'Record not found')
    } catch (error) {
      console.error('获取记录详情失败:', error)
      throw error
    }
  }
  ,
  async forceExit(_, payload) {
    try {
      const { data } = await axiosInstance.post('/api/parkRecord/forceOut', payload)
      if (data && data.code === 200) {
        return data
      }
      throw new Error(data?.msg || '强制出场失败')
    } catch (error) {
      console.error('强制出场失败:', error)
      throw error
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
