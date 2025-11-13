const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,

  // 生产环境配置
  publicPath: process.env.NODE_ENV === 'production' ? '/' : '/',
  outputDir: 'dist',
  assetsDir: 'static',
  productionSourceMap: false, // 生产环境不生成 source map，减小打包体积

  devServer: {
    port: 9093, // 开发服务器端口
    allowedHosts: 'all', // 允许所有主机访问,解决 cpolar 域名访问问题
    proxy: {
      '/api': {
        target: 'http://localhost:9094',
        changeOrigin: true,
        pathRewrite: { '^/api': '' }, // 将 /api 前缀去掉
        onProxyRes: function(proxyRes, req, res) {
          // 确保代理不修改响应内容
          delete proxyRes.headers['content-encoding']
        }
      }
    }
  },

  // 优化配置
  configureWebpack: {
    optimization: {
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          libs: {
            name: 'chunk-libs',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            chunks: 'initial'
          },
          elementUI: {
            name: 'chunk-elementUI',
            priority: 20,
            test: /[\\/]node_modules[\\/]_?element-ui(.*)/
          },
          echarts: {
            name: 'chunk-echarts',
            priority: 20,
            test: /[\\/]node_modules[\\/]_?echarts(.*)/
          }
        }
      }
    }
  }
})
