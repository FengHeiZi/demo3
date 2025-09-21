<template>
  <div class="page">
    <div class="prototype">
      <div class="brand">
        <div class="logo" aria-hidden="true">P</div>
        <div class="brand-text">
          <h1 class="brand-title">ParkWise 智慧停车</h1>
        </div>
      </div>

      <form class="card" @submit.prevent="handleSubmit" novalidate>
        <h2 class="card-title">车场账号登录</h2>

        <div class="field" :class="{ error: errors.username }">
          <label for="username">账号</label>
          <div class="input-wrap">
            <span class="iconbox" aria-hidden="true"><span class="icon" v-html="icons.parking"></span></span>
            <input
              id="username"
              type="text"
              autocomplete="username"
              placeholder="请输入手机号 / 邮箱 / 用户名"
              v-model.trim="form.username"
              @keydown.enter.exact.prevent="focusPassword"
              @input="clearError('username')"
            />
          </div>
          <p class="helper" v-if="errors.username">{{ errors.username }}</p>
        </div>

        <div class="field" :class="{ error: errors.password }">
          <label for="password">密码</label>
          <div class="input-wrap">
            <span class="iconbox" aria-hidden="true"><span class="icon" v-html="icons.lock"></span></span>
            <input
              id="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="请输入登录密码"
              v-model.trim="form.password"
              ref="pwd"
              @keydown.enter.exact.prevent="handleSubmit"
              @input="clearError('password')"
            />
            <button type="button" class="eye" :aria-pressed="showPassword.toString()" @click="togglePassword" :title="showPassword ? '隐藏密码' : '显示密码'">
              <span v-html="showPassword ? icons.eyeOff : icons.eye" aria-hidden="true"></span>
            </button>
          </div>
          <p class="helper" v-if="errors.password">{{ errors.password }}</p>
        </div>

        <div class="field" :class="{ error: errors.verificationCode }">
          <label for="verificationCode">验证码</label>
          <div class="input-wrap">
            <span class="iconbox" aria-hidden="true"><span class="icon" v-html="icons.shield"></span></span>
            <input
              id="verificationCode"
              type="text"
              placeholder="请输入验证码"
              v-model.trim="form.verificationCode"
              @keydown.enter.exact.prevent="handleSubmit"
              @input="clearError('verificationCode')"
            />
            <button 
              type="button" 
              class="get-code-btn" 
              :disabled="!canGetCode || countdown > 0"
              @click="getVerificationCode"
            >
              {{ countdown > 0 ? `${countdown}s后重发` : '获取验证码' }}
            </button>
          </div>
          <p class="helper" v-if="errors.verificationCode">{{ errors.verificationCode }}</p>
        </div>

        <div class="row between">
          <label class="checkbox">
            <input type="checkbox" v-model="form.remember" />
            <span>记住我</span>
          </label>
          <a href="javascript:void(0)" class="link" @click="onForgot">忘记密码？</a>
        </div>

        <button
          class="btn-primary"
          type="submit"
          :disabled="isDisabled || loading"
          :class="{ loading }"
        >
          <span class="spinner" v-if="loading"></span>
          <span>{{ loading ? '正在登录...' : '登录' }}</span>
        </button>

        <p class="success" v-if="success">登录成功！这是一个原型演示。</p>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'UserLogin',
  data() {
    return {
      form: {
        username: '',
        password: '',
        verificationCode: '',
        remember: true
      },
      showPassword: false,
      loading: false,
      success: false,
      countdown: 0,
      errors: {
        username: '',
        password: '',
        verificationCode: ''
      },
      icons: {
        parking: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" opacity=".14"/><path d="M8 6.5h5.2c2.1 0 3.8 1.7 3.8 3.8s-1.7 3.8-3.8 3.8H10V18H8V6.5Zm5.1 5.6c1.1 0 2-0.9 2-2s-0.9-2-2-2H10v4h3.1Z" fill="currentColor"/></svg>',
        lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 8h-1V6a4 4 0 10-8 0v2H7a2 2 0 00-2 2v9a2 2 0 002 2h10a2 2 0 002-2v-9a2 2 0 00-2-2Zm-6 8.73V18h2v-1.27a2 2 0 10-2 0ZM9 6a3 3 0 116 0v2H9V6Z" fill="currentColor"/></svg>',
        eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 5C5 5 1 12 1 12s4 7 11 7 11-7 11-7-4-7-11-7Zm0 12a5 5 0 110-10 5 5 0 010 10Z" fill="currentColor"/></svg>',
        eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 3l18 18-1.5 1.5L18 21.5C15.96 22.47 14.02 23 12 23 5 23 1 16 1 16s1.42-2.45 3.91-4.67L1.5 4.5 3 3Zm7.73 7.73l2.54 2.54A3 3 0 0012 9a2.98 2.98 0 00-1.27.73ZM12 7a5 5 0 014.77 6.73l3.2 3.2C22.58 14.45 24 12 24 12s-4-7-12-7c-.69 0-1.36.06-2 .17l2.08 2.08C12.17 7.09 12.09 7 12 7Z" fill="currentColor"/></svg>',
        shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill="currentColor"/></svg>'
      }
    }
  },
  computed: {
    isDisabled() {
      return !this.form.username || !this.form.password || !this.form.verificationCode || this.hasErrors
    },
    hasErrors() {
      return Boolean(this.errors.username || this.errors.password || this.errors.verificationCode)
    },
    canGetCode() {
      return this.form.username && this.isValidAccount(this.form.username)
    }
  },
  methods: {
    clearError(key) {
      this.errors[key] = ''
    },
    focusPassword() {
      const el = this.$refs.pwd
      if (el && el.focus) el.focus()
    },
    togglePassword() {
      this.showPassword = !this.showPassword
    },
    validate() {
      let valid = true
      if (!this.form.username) {
        this.errors.username = '请输入账号'
        valid = false
      } else if (!this.isValidAccount(this.form.username)) {
        this.errors.username = '请输入有效的手机号/邮箱/用户名'
        valid = false
      }
      if (!this.form.password) {
        this.errors.password = '请输入密码'
        valid = false
      } else if (this.form.password.length < 6) {
        this.errors.password = '密码长度至少 6 位'
        valid = false
      }
      if (!this.form.verificationCode) {
        this.errors.verificationCode = '请输入验证码'
        valid = false
      } else if (!/^\d{6}$/.test(this.form.verificationCode)) {
        this.errors.verificationCode = '验证码应为6位数字'
        valid = false
      }
      if (!valid) this.shake()
      return valid
    },
    isValidAccount(v) {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      const isPhone = /^(\+?\d{2,3}-?)?1[3-9]\d{9}$/.test(v)
      const isUsername = /^[A-Za-z0-9_-]{3,32}$/.test(v)
      return isEmail || isPhone || isUsername
    },
    async handleSubmit() {
      if (this.loading) return
      this.errors.username = ''
      this.errors.password = ''
      this.errors.verificationCode = ''
      this.success = false
      if (!this.validate()) return
      
      this.loading = true
      
      try {
        const params = new URLSearchParams()
        params.append('username', this.form.username)
        params.append('password', this.form.password)
        params.append('code', this.form.verificationCode)

        const { data } = await axios.post('/api/auth/login', params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        })

        // 检查后端返回的状态码
        if (data && data.code === 200) {
          // 登录成功
          this.loading = false
          this.success = true

          const token = data?.data?.token || `token-${Date.now()}`
          const userInfo = data?.data?.user || { username: this.form.username, role: data?.data?.role || 'admin' }

          this.$store.dispatch('user/login', { token, userInfo })
          this.$router.push('/dashboard')
        } else {
          // 登录失败，后端返回了错误信息
          this.loading = false
          this.$message && this.$message.error(data?.msg || '登录失败')
        }
        
      } catch (error) {
        this.loading = false
        console.error('登录失败:', error)
        
        // 处理后端返回的错误信息
        const responseData = error?.response?.data
        if (responseData && responseData.code === 500) {
          // 后端返回的错误信息
          this.$message && this.$message.error(responseData.msg || '登录失败')
        } else if (error?.response?.data?.message) {
          this.$message && this.$message.error(error.response.data.message)
        } else {
          this.$message && this.$message.error('登录失败，请检查账号/密码/验证码')
        }
      }
    },
    onForgot() {
      alert('原型演示：请联系管理员或使用邮箱找回密码。')
    },
    fillDemo() {
      this.form.username = 'design@acme.com'
      this.form.password = 'Design#2025'
    },
    resetForm() {
      this.form.username = ''
      this.form.password = ''
      this.form.verificationCode = ''
      this.form.remember = true
      this.errors.username = ''
      this.errors.password = ''
      this.errors.verificationCode = ''
      this.success = false
      this.showPassword = false
      this.countdown = 0
    },
    shake() {
      const el = this.$el.querySelector('.card')
      if (!el) return
      el.classList.remove('shake')
      void el.offsetWidth
      el.classList.add('shake')
      setTimeout(() => el.classList.remove('shake'), 500)
    },
    async getVerificationCode() {
      if (!this.canGetCode || this.countdown > 0) return
      
      try {
        // 调用后端获取验证码
        const { data } = await axios.get('/api/auth/getCode', {
          params: { username: this.form.username }
        })
        // 根据后端返回处理：若直接返回code，可提示或自动填充演示
        if (data && typeof data === 'string') {
          this.form.verificationCode = data
        }
        alert(`验证码已发送${this.form.username ? '到 ' + this.form.username : ''}`)
        
        // 开始倒计时
        this.countdown = 60
        const timer = setInterval(() => {
          this.countdown--
          if (this.countdown <= 0) {
            clearInterval(timer)
          }
        }, 1000)
      } catch (error) {
        console.error('获取验证码失败:', error)
        this.$message && this.$message.error('获取验证码失败，请重试')
      }
    }
  }
}
</script>

<style>
:root {
  --bg-start: #e0f2fe; /* 天空蓝 */
  --bg-end: #ecfeff;   /* 清浅湖蓝 */
  --grid: rgba(3, 105, 161, 0.06);
  --glow: rgba(56, 189, 248, 0.35);
  --card-bg: rgba(255, 255, 255, 0.55);
  --stroke: rgba(255, 255, 255, 0.7);
  --shadow: 0 10px 30px rgba(2, 6, 23, 0.12);
  --primary: #0284c7;      /* 停车平台主色：湖蓝 */
  --primary-700: #0369a1;  /* 深色悬停 */
  --danger: #ef4444;
  --text-main: #0b1324;
  --text-sub: #4b5563;
  --ring: rgba(2, 132, 199, 0.32);
}

* { box-sizing: border-box; }
html, body, #app { height: 100%; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  color: var(--text-main);
  background:
    radial-gradient(1200px 600px at 70% 20%, var(--glow), transparent 60%),
    linear-gradient(135deg, var(--bg-start), var(--bg-end));
}

.page {
  display: grid;
  place-items: center;
  height: 100vh;
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px;
}

/* 背景停车网格装饰 */
.page::before {
  content: "";
  position: fixed;
  inset: 0;
  background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 44px 44px, 44px 44px;
  mask-image: radial-gradient(ellipse at 20% 30%, rgba(0,0,0,.8), transparent 65%);
  pointer-events: none;
}

.prototype { display: flex; flex-direction: column; justify-content: center; }
.brand { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.logo { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: linear-gradient(135deg, #38bdf8, #0284c7); color: white; font-weight: 800; box-shadow: var(--shadow); }
.brand-title { margin: 0; font-size: 22px; letter-spacing: 0.2px; }
.brand-sub { margin: 2px 0 0; color: var(--text-sub); font-size: 13px; }


.card { position: relative; backdrop-filter: saturate(140%) blur(10px); background: var(--card-bg); border: 1px solid var(--stroke); border-radius: 18px; box-shadow: var(--shadow); padding: 28px; width: 100%; max-width: 600px; }
.card-title { margin: 2px 0 6px; font-size: 22px; letter-spacing: .2px; }
.card-sub { margin: 0 0 16px; font-size: 13px; color: var(--text-sub); border-bottom: 1px dashed rgba(2, 6, 23, 0.08); padding-bottom: 12px; }

.field { margin-bottom: 12px; }
.field label { display: block; font-size: 13px; color: var(--text-sub); margin-bottom: 8px; }
.input-wrap { position: relative; display: flex; align-items: center; }
.iconbox { position: absolute; left: 8px; width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; background: linear-gradient(135deg, #e0f2fe, #bae6fd); color: #0284c7; border: 1px solid rgba(2, 132, 199, .18); box-shadow: 0 2px 6px rgba(2, 132, 199, .08) inset; }
.input-wrap input { width: 100%; padding: 14px 44px 14px 58px; border-radius: 12px; border: 1px solid rgba(15, 23, 42, 0.08); background: white; outline: none; transition: box-shadow .2s, border-color .2s, transform .06s; font-size: 15px; }
.input-wrap input:focus { border-color: var(--primary); box-shadow: 0 0 0 4px var(--ring); }
.input-wrap .icon { position: static; color: #0284c7; }
.eye { position: absolute; right: 8px; height: 34px; padding: 0 8px; border: none; background: transparent; color: #64748b; border-radius: 8px; cursor: pointer; }
.eye:hover { background: rgba(15, 23, 42, 0.04); }
.get-code-btn { position: absolute; right: 8px; height: 34px; padding: 0 12px; border: none; background: var(--primary); color: white; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 600; transition: background .2s, opacity .2s; }
.get-code-btn:hover:not(:disabled) { background: var(--primary-700); }
.get-code-btn:disabled { opacity: .5; cursor: not-allowed; }

.helper { margin: 6px 6px 0; font-size: 12px; color: var(--danger); }
.field.error .input-wrap input { border-color: var(--danger); box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.18); }

.row { display: flex; align-items: center; gap: 10px; }
.between { justify-content: space-between; margin: 10px 2px 2px; }
.checkbox { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-sub); cursor: pointer; user-select: none; }
.checkbox input { width: 16px; height: 16px; accent-color: var(--primary); }
.link { color: var(--primary); text-decoration: none; font-size: 13px; }
.link:hover { text-decoration: underline; }

.btn-primary { width: 100%; margin-top: 14px; padding: 14px 18px; border-radius: 12px; border: 1px solid transparent; background: linear-gradient(135deg, var(--primary), var(--primary-700)); color: white; font-weight: 800; letter-spacing: .3px; cursor: pointer; box-shadow: var(--shadow); transition: transform .06s ease, filter .2s ease, opacity .2s ease; font-size: 15px; }
.btn-primary:hover { filter: brightness(1.02); }
.btn-primary:active { transform: translateY(1px); }
.btn-primary:disabled { opacity: .5; cursor: not-allowed; }
.btn-primary.loading { position: relative; }
.spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.5); border-top-color: white; border-radius: 50%; margin-right: 8px; display: inline-block; vertical-align: -3px; animation: spin .9s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.success { margin: 10px 4px 0; font-size: 13px; color: #16a34a; }

.footer-actions { display: flex; gap: 10px; margin-top: 14px; }
.btn-ghost { padding: 8px 12px; border-radius: 10px; border: 1px solid rgba(15, 23, 42, 0.1); background: rgba(255,255,255,.65); color: #0f172a; cursor: pointer; transition: background .2s, transform .06s; }
.btn-ghost:hover { background: white; }
.btn-ghost:active { transform: translateY(1px); }

.shake { animation: shake .45s cubic-bezier(.36,.07,.19,.97) both; }
@keyframes shake {
  10%, 90% { transform: translateX(-1px); }
  20%, 80% { transform: translateX(2px); }
  30%, 50%, 70% { transform: translateX(-4px); }
  40%, 60% { transform: translateX(4px); }
}

.spec { background: rgba(255,255,255,.7); border: 1px solid var(--stroke); backdrop-filter: blur(6px); border-radius: 16px; padding: 18px 18px 14px; box-shadow: var(--shadow); overflow: auto; }
.spec h3 { margin: 6px 0 10px; font-size: 16px; }
.spec ul { margin: 0; padding-left: 18px; line-height: 1.7; color: var(--text-sub); font-size: 13px; }
.spec ul ul { margin-top: 6px; }
.spec .spec-demo { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 6px; }
.spec .chip { padding: 6px 10px; border-radius: 999px; border: 1px solid rgba(15,23,42,.08); background: white; cursor: pointer; font-size: 12px; }
.spec .chip:hover { background: #f8fafc; }
.hint { margin-top: 8px; color: #64748b; font-size: 12px; }

@media (max-width: 980px) {
  .page { height: 100vh; max-width: 680px; }
  .prototype { align-items: center; }
  .card { max-width: 600px; }
}
</style>
