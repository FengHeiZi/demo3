# Axios 配置修复说明

## 问题描述
之前获取用户信息时报404错误,原因是axios配置不完整导致请求路径不正确。

## 修复内容

### 1. 创建统一的axios配置文件
**文件:** `src/utils/request.js`

- 配置了 `baseURL`,自动从环境变量读取后端API地址
- 添加了请求拦截器,自动在请求头添加token
- 添加了响应拦截器,统一处理401/403/404/500等错误
- 集成了 json-bigint 处理大数字问题

### 2. 更新所有文件使用统一的request实例

已修改以下文件,将 `import axios from 'axios'` 改为 `import request from '@/utils/request'`:

- ✅ `src/main.js` - 主配置文件
- ✅ `src/views/Login.vue` - 登录页面
- ✅ `src/views/Dashboard.vue` - 仪表盘页面
- ✅ `src/views/AIChat.vue` - AI聊天页面
- ✅ `src/views/Profile/index.vue` - 用户资料页面
- ✅ `src/store/modules/orders.js` - 订单模块
- ✅ `src/store/modules/records.js` - 进出场记录模块
- ✅ `src/store/modules/parking.js` - 停车场管理模块

### 3. API请求路径说明

所有API请求会自动拼接 baseURL:

- **开发环境**: `http://localhost:9094` + `/api/xxx` = `http://localhost:9094/api/xxx`
- **生产环境**: `/api` + `/api/xxx` = `/api/api/xxx` (通过Nginx反向代理)

## 环境配置

### 开发环境 (.env.development)
```
VUE_APP_API_BASE_URL=http://localhost:9094
```

### 生产环境 (.env.production)
```
VUE_APP_API_BASE_URL=/api
```

## 使用方法

在组件或store中使用:

```javascript
import request from '@/utils/request'

// GET 请求
const { data } = await request.get('/api/userInfo/getUserInfo', {
  params: { id: 123 }
})

// POST 请求
const { data } = await request.post('/api/userInfo/updateProfile', {
  realName: '张三',
  email: 'test@example.com'
})
```

## 注意事项

1. 所有接口路径都需要以 `/api` 开头
2. Token会自动从 sessionStorage 读取并添加到请求头
3. 401错误会自动清除登录信息并跳转到登录页
4. 其他错误会自动显示错误提示
