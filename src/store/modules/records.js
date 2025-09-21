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
  async fetchRecordsList({ commit }) {
    commit('SET_LOADING', true)
    try {
      // 模拟API调用
      const mockData = [
        {
          id: 1,
          plateNumber: '京A12345',
          parkingName: '万达广场停车场',
          entryTime: '2024-01-20 09:30:00',
          exitTime: '2024-01-20 11:45:00',
          duration: '2小时15分钟',
          amount: 25.00,
          status: 'completed'
        },
        {
          id: 2,
          plateNumber: '京B67890',
          parkingName: '国贸中心停车场',
          entryTime: '2024-01-20 14:20:00',
          exitTime: null,
          duration: '进行中',
          amount: 0,
          status: 'parking'
        },
        {
          id: 3,
          plateNumber: '京C11111',
          parkingName: '朝阳公园停车场',
          entryTime: '2024-01-20 10:15:00',
          exitTime: '2024-01-20 12:30:00',
          duration: '2小时15分钟',
          amount: 15.00,
          status: 'completed'
        }
      ]
      commit('SET_RECORDS_LIST', mockData)
    } catch (error) {
      console.error('获取进出场记录失败:', error)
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
