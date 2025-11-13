<template>
  <div class="ai-chat">
    <el-card>
      <div slot="header" class="card-header">
        <span>车场管家</span>
        <el-button
          v-if="isStreaming"
          type="danger"
          size="small"
          @click="stopGeneration"
          plain
        >
          停止生成
        </el-button>
      </div>

      <div class="chat-window" ref="chatWindow">
        <div v-for="(m, idx) in messages" :key="idx" :class="['msg', m.role]">
          <div class="avatar">{{ m.role === 'user' ? '我' : 'AI' }}</div>
          <div class="bubble">
            <div v-if="m.role === 'ai'" v-html="formatMessage(m.text)"></div>
            <div v-else>{{ m.text }}</div>
          </div>
        </div>
        <div v-if="isStreaming && currentStreamingMessage" class="msg ai">
          <div class="avatar">AI</div>
          <div class="bubble streaming">
            <div v-html="formatMessage(currentStreamingMessage)"></div>
            <span class="cursor">▊</span>
          </div>
        </div>
      </div>

      <div class="chat-input">
        <el-input
          v-model="inputText"
          placeholder="请输入问题，按 Enter 发送"
          @keyup.enter.native="sendMessage"
          :disabled="isStreaming"
          clearable
        />
        <el-button
          type="primary"
          :loading="isStreaming"
          :disabled="isStreaming || !inputText.trim()"
          @click="sendMessage"
          style="margin-left:8px"
        >
          {{ isStreaming ? '生成中...' : '发送' }}
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'AIChat',
  data() {
    return {
      messages: [
        { role: 'ai', text: '您好，我是车场管家，请告诉我您的问题。' }
      ],
      inputText: '',
      isStreaming: false,
      currentStreamingMessage: '',
      abortController: null
    }
  },
  methods: {
    async sendMessage() {
      const question = (this.inputText || '').trim()
      if (!question || this.isStreaming) return

      // 添加用户消息
      this.messages.push({ role: 'user', text: question })
      this.inputText = ''
      this.isStreaming = true
      this.currentStreamingMessage = ''

      // 创建 AbortController 用于停止请求
      this.abortController = new AbortController()

      try {
        // 使用 fetch 进行流式请求，message 作为 URL 参数
        const url = new URL(`${this.$axios.defaults.baseURL || ''}/api/ai/chat`, window.location.origin)
        url.searchParams.append('message', question)

        const response = await fetch(url.toString(), {
          method: 'POST',
          headers: {
            'Authorization': sessionStorage.getItem('token') || ''
          },
          signal: this.abortController.signal
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        // 获取 ReadableStream
        const reader = response.body.getReader()
        const decoder = new TextDecoder('utf-8')

        // 读取流数据
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read()

          if (done) {
            // 流结束，将当前消息添加到历史记录
            if (this.currentStreamingMessage) {
              this.messages.push({
                role: 'ai',
                text: this.currentStreamingMessage
              })
            }
            break
          }

          // 解码数据并追加到当前消息
          const chunk = decoder.decode(value, { stream: true })
          this.currentStreamingMessage += chunk

          // 自动滚动到底部
          this.$nextTick(() => {
            this.scrollToBottom()
          })
        }
      } catch (err) {
        console.error('流式请求失败:', err)

        // 如果不是用户主动取消的请求
        if (err.name !== 'AbortError') {
          const errorMsg = '请求失败：' + (err.message || '未知错误')
          if (this.currentStreamingMessage) {
            // 如果已有部分消息，添加错误提示
            this.messages.push({
              role: 'ai',
              text: this.currentStreamingMessage + '\n\n' + errorMsg
            })
          } else {
            this.messages.push({ role: 'ai', text: errorMsg })
          }
        } else {
          // 用户取消了请求
          if (this.currentStreamingMessage) {
            this.messages.push({
              role: 'ai',
              text: this.currentStreamingMessage + '\n\n[已停止生成]'
            })
          }
        }
      } finally {
        this.isStreaming = false
        this.currentStreamingMessage = ''
        this.abortController = null

        // 最终滚动到底部
        this.$nextTick(() => {
          this.scrollToBottom()
        })
      }
    },

    // 停止生成
    stopGeneration() {
      if (this.abortController) {
        this.abortController.abort()
      }
    },

    // 滚动到底部
    scrollToBottom() {
      const el = this.$refs.chatWindow
      if (el) {
        el.scrollTop = el.scrollHeight
      }
    },

    // 格式化消息（支持换行）
    formatMessage(text) {
      if (!text) return ''
      return text.replace(/\n/g, '<br>')
    }
  }
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ai-chat .chat-window {
  max-height: 500px;
  overflow-y: auto;
  padding: 12px;
  background: #fafbfd;
  border-radius: 4px;
  margin-bottom: 12px;
  scroll-behavior: smooth;
}

.msg {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.msg .avatar {
  width: 48px;
  height: 48px;
  text-align: center;
  font-weight: bold;
  color: #fff;
  background: #909399;
  border-radius: 8px;
  padding: 8px 6px;
  margin-right: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.msg.user .avatar {
  background: linear-gradient(135deg, #409eff, #3a8ee6);
}

.msg.ai .avatar {
  background: linear-gradient(135deg, #67c23a, #5daf34);
}

.msg .bubble {
  background: #fff;
  padding: 10px 14px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  max-width: 75%;
  word-break: break-word;
  line-height: 1.6;
  position: relative;
}

.msg .bubble.streaming {
  border: 1px solid #67c23a;
  background: #f0f9ff;
}

.msg .bubble .cursor {
  display: inline-block;
  margin-left: 2px;
  animation: blink 1s infinite;
  color: #67c23a;
  font-weight: bold;
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

.chat-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-input .el-input {
  flex: 1;
}

/* 滚动条样式 */
.chat-window::-webkit-scrollbar {
  width: 6px;
}

.chat-window::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.chat-window::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.chat-window::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
