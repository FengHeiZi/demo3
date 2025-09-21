import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'
import parking from './modules/parking'
import records from './modules/records'
import orders from './modules/orders'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    user,
    parking,
    records,
    orders
  }
})
