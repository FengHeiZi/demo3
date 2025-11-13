import axios from 'axios'
import JSONbig from 'json-bigint'
import router from '@/router'
import { Message } from 'element-ui'

// 配置 json-bigint 处理大数字
const JSONbigString = JSONbig({ storeAsString: true })

// 创建 axios 实例
const request = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://localhost:9094',
  timeout: 10000,
  transformResponse: [function (data) {
    if (typeof data === 'string') {
      try {
        // 使用 json-bigint 解析 JSON,将大数字转换为字符串
        return JSONbigString.parse(data)
      } catch (err) {
        return data
      }
    }
    return data
  }]
})

// 请求拦截器 - 添加token
request.interceptors.request.use(
  config => {
    const token = sessionStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 统一处理错误
request.interceptors.response.use(
  response => {
    return response
  },
  error => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // 未授权,清除token并跳转到登录页
          sessionStorage.clear()
          router.push('/login')
          Message.error('登录已过期,请重新登录')
          break
        case 403:
          Message.error('没有权限访问')
          break
        case 404:
          Message.error('请求的资源不存在')
          break
        case 500:
          Message.error('服务器错误,请稍后重试')
          break
        default:
          Message.error(error.response.data?.msg || '请求失败')
      }
    } else if (error.request) {
      Message.error('网络错误,请检查网络连接')
    } else {
      Message.error('请求配置错误')
    }
    return Promise.reject(error)
  }
)

export default request
