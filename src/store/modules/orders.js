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
  async fetchOrdersList({ commit }) {
    commit('SET_LOADING', true)
    try {
      // 模拟API调用
      const mockData = [
        {
          id: 1,
          orderNo: 'ORD20240120001',
          plateNumber: '京A12345',
          parkingName: '万达广场停车场',
          amount: 25.00,
          status: 'paid',
          createTime: '2024-01-20 11:45:00',
          payTime: '2024-01-20 11:46:00'
        },
        {
          id: 2,
          orderNo: 'ORD20240120002',
          plateNumber: '京B67890',
          parkingName: '国贸中心停车场',
          amount: 40.00,
          status: 'pending',
          createTime: '2024-01-20 14:20:00',
          payTime: null
        },
        {
          id: 3,
          orderNo: 'ORD20240120003',
          plateNumber: '京C11111',
          parkingName: '朝阳公园停车场',
          amount: 15.00,
          status: 'paid',
          createTime: '2024-01-20 12:30:00',
          payTime: '2024-01-20 12:31:00'
        }
      ]
      commit('SET_ORDERS_LIST', mockData)
    } catch (error) {
      console.error('获取订单列表失败:', error)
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
