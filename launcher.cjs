const http = require('http')
const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')

const DIST = path.join(__dirname, 'dist')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml'
}

const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0]
  let filePath = path.join(DIST, url === '/' ? 'index.html' : url)
  const ext = path.extname(filePath)
  const contentType = MIME[ext] || 'application/octet-stream'

  fs.readFile(filePath, (err, data) => {
    if (err) {
      fs.readFile(path.join(DIST, 'index.html'), (err2, fallback) => {
        if (err2) { res.writeHead(404); res.end('Not Found'); return }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(fallback)
      })
      return
    }
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(data)
  })
})

function tryListen(port) {
  server.listen(port, () => {
    const url = 'http://localhost:' + port
    console.log('')
    console.log('  ================================')
    console.log('  拓麻歌子已启动!')
    console.log('  浏览器即将自动打开...')
    console.log('  如果没有打开，请访问: ' + url)
    console.log('  关闭此窗口即可退出游戏')
    console.log('  ================================')
    console.log('')
    setTimeout(() => {
      exec('start "" "' + url + '"')
    }, 500)
  })

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log('端口 ' + port + ' 被占用，尝试端口 ' + (port + 1))
      tryListen(port + 1)
    } else {
      console.error('启动失败:', err.message)
      process.exit(1)
    }
  })
}

tryListen(18080)
