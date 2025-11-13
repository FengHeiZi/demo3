import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import axios from 'axios'
import JSONbig from 'json-bigint'

Vue.config.productionTip = false

// 配置 axios，使用 json-bigint 处理大数字
const JSONbigString = JSONbig({ storeAsString: true })

// 创建 axios 实例，完全替换默认的 transformResponse
const axiosInstance = axios.create({
  // 设置 responseType 为 text,阻止 axios 自动解析 JSON
  responseType: 'text',
  transformResponse: [function (data) {
    if (typeof data === 'string' && data) {
      try {
        // 使用 json-bigint 解析 JSON，将大数字转换为字符串
        return JSONbigString.parse(data)
      } catch (err) {
        return data
      }
    }
    return data
  }]
})

Vue.prototype.$axios = axiosInstance

Vue.use(ElementUI)

new Vue({
  router,
  store,
  render: h => h(App),
}).$mount('#app')
