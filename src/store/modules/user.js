const state = {
  token: sessionStorage.getItem('token') || '',
  userInfo: JSON.parse(sessionStorage.getItem('userInfo') || '{}'),
  userProfile: JSON.parse(sessionStorage.getItem('userProfile') || '{}'),
  permissions: []
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    sessionStorage.setItem('token', token)
  },
  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo
    sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
  },
  SET_USER_PROFILE(state, userProfile) {
    state.userProfile = userProfile
    sessionStorage.setItem('userProfile', JSON.stringify(userProfile))
  },
  UPDATE_USER_PROFILE(state, updates) {
    state.userProfile = { ...state.userProfile, ...updates }
    sessionStorage.setItem('userProfile', JSON.stringify(state.userProfile))
    // 同时更新 userInfo 中的相关字段
    if (updates.username) {
      state.userInfo.username = updates.username
      sessionStorage.setItem('userInfo', JSON.stringify(state.userInfo))
    }
  },
  CLEAR_USER_DATA(state) {
    state.token = ''
    state.userInfo = {}
    state.userProfile = {}
    state.permissions = []
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('userInfo')
    sessionStorage.removeItem('userProfile')
  }
}

const actions = {
  login({ commit }, { token, userInfo }) {
    commit('SET_TOKEN', token)
    commit('SET_USER_INFO', userInfo)
  },
  logout({ commit }) {
    commit('CLEAR_USER_DATA')
  },
  // 获取用户详细资料
  async fetchUserProfile() {
    try {
      // 调用后端 API 获取用户详细信息
      // const response = await axios.get('/api/user/getInfo')
      // commit('SET_USER_PROFILE', response.data)

      // 暂时返回模拟数据
      return Promise.resolve()
    } catch (error) {
      console.error('获取用户资料失败:', error)
      return Promise.reject(error)
    }
  },
  // 更新用户资料
  async updateUserProfile({ commit }, profileData) {
    try {
      // 调用后端 API 更新用户资料
      // const response = await axios.post('/api/user/updateProfile', profileData)

      commit('UPDATE_USER_PROFILE', profileData)
      return Promise.resolve()
    } catch (error) {
      console.error('更新用户资料失败:', error)
      return Promise.reject(error)
    }
  },
  // 修改密码
  async changePassword() {
    try {
      // 调用后端 API 修改密码
      // const { oldPassword, newPassword } = passwordData
      // const response = await axios.post('/api/user/changePassword', {
      //   oldPassword,
      //   newPassword
      // })

      return Promise.resolve()
    } catch (error) {
      console.error('修改密码失败:', error)
      return Promise.reject(error)
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
