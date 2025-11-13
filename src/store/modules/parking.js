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
  parkingList: [],
  currentParking: null,
  loading: false
}

const mutations = {
  SET_PARKING_LIST(state, list) {
    state.parkingList = list
  },
  SET_CURRENT_PARKING(state, parking) {
    state.currentParking = parking
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  }
}

const actions = {
  async fetchParkingList({ commit }, params = {}) {
    commit('SET_LOADING', true)
    try {
      const query = {
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        parkName: params.name || '',
        lotSn: params.code || '',
        status: params.status === 'active' ? '1' : params.status === 'maintenance' ? '0' : ''
      }
      const { data } = await axiosInstance.get('/api/parking/getParkingListNew', { params: query })
      const records = data?.data?.records || []
      const mapped = records.map(item => ({
        code: item.lotSn,
        name: item.parkName,
        address: item.address,
        totalSpaces: Number(item.totalSpaces),
        availableSpaces: Number(item.availableSpaces),
        hourlyRate: Number(item.hourlyRate || 0),
        status: item.status === '1' ? 'active' : 'maintenance',
        createTime: item.createTime,
        updateTime: item.updateTime,
        id: item.id
      }))
      commit('SET_PARKING_LIST', mapped)
      return { total: Number(data?.data?.total || mapped.length) }
    } catch (error) {
      console.error('获取停车场列表失败:', error)
      commit('SET_PARKING_LIST', [])
      return { total: 0 }
    } finally {
      commit('SET_LOADING', false)
    }
  },
  async addParking(context, parkingData) {
    try {
      const payload = {
        parkName: parkingData.name,
        address: parkingData.address,
        totalSpaces: String(parkingData.totalSpaces),
        availableSpaces: String(parkingData.availableSpaces),
        contactPerson: parkingData.contactPerson,
        contactPhone: parkingData.contactPhone,
        hourlyRate: String(parkingData.hourlyRate),
        openingHours: parkingData.openingHours,
        lat: String(parkingData.lat),
        lng: String(parkingData.lng),
        status: parkingData.status === 'active' ? '1' : '0'
      }
      const { data } = await axiosInstance.post('/api/parking/addParking', payload)
      if (data && data.code === 200) {
        return { success: true }
      } else {
        throw new Error(data?.msg || '添加失败')
      }
    } catch (error) {
      console.error('添加停车场失败:', error)
      throw error
    }
  },
  async getParkingDetail(context, lotSn) {
    try {
      const { data } = await axiosInstance.get('/api/parking/getParkingDetail', {
        params: { lotSn }
      })
      if (data && data.code === 200) {
        const detail = data.data
        return {
          code: detail.lotSn,
          name: detail.parkName,
          address: detail.address,
          totalSpaces: Number(detail.totalSpaces),
          availableSpaces: Number(detail.availableSpaces),
          contactPerson: detail.contactPerson,
          contactPhone: detail.contactPhone,
          hourlyRate: Number(detail.hourlyRate),
          openingHours: detail.openingHours,
          lat: Number(detail.lat),
          lng: Number(detail.lng),
          status: detail.status === '1' ? 'active' : 'maintenance',
          createTime: detail.createTime,
          updateTime: detail.updateTime,
          id: detail.id
        }
      } else {
        throw new Error(data?.msg || '获取详情失败')
      }
    } catch (error) {
      console.error('获取停车场详情失败:', error)
      throw error
    }
  },
  async updateParking(context, parkingData) {
    try {
      const payload = {
        lotSn: parkingData.code,
        parkName: parkingData.name,
        address: parkingData.address,
        totalSpaces: String(parkingData.totalSpaces),
        availableSpaces: String(parkingData.availableSpaces),
        contactPerson: parkingData.contactPerson,
        contactPhone: parkingData.contactPhone,
        hourlyRate: String(parkingData.hourlyRate),
        openingHours: parkingData.openingHours,
        lat: String(parkingData.lat),
        lng: String(parkingData.lng),
        status: parkingData.status === 'active' ? '1' : '0'
      }
      const { data } = await axiosInstance.post('/api/parking/updateParking', payload)
      if (data && data.code === 200) {
        return { success: true }
      } else {
        throw new Error(data?.msg || '更新失败')
      }
    } catch (error) {
      console.error('更新停车场失败:', error)
      throw error
    }
  },
  async deleteParking(context, lotSn) {
    try {
      const { data } = await axiosInstance.post('/api/parking/deleteParking', null, {
        params: { lotSn }
      })
      if (data && data.code === 200) {
        return { success: true }
      } else {
        throw new Error(data?.msg || '删除失败')
      }
    } catch (error) {
      console.error('删除停车场失败:', error)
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
