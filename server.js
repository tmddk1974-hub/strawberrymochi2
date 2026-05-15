import fs from 'fs'
import path from 'path'
import http from 'http'
import { createReadStream } from 'fs'
import { fileURLToPath } from 'url'

const backendRoot = path.dirname(fileURLToPath(import.meta.url))
const frontendDist = path.resolve(backendRoot, '..', 'frontend', 'dist')

const port = Number(process.env.PORT || 3000)
const hostname = process.env.HOSTNAME || '0.0.0.0'

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase()
  res.writeHead(200, {
    'Content-Type': mimeTypes[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
  })
  createReadStream(filePath).pipe(res)
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(payload))
}

if (!fs.existsSync(frontendDist)) {
  throw new Error('frontend/dist를 찾을 수 없습니다. 먼저 npm install을 실행해 Vite 빌드를 생성하세요.')
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET'
  const requestUrl = new URL(req.url || '/', `http://${req.headers.host || hostname}`)
  const pathname = decodeURIComponent(requestUrl.pathname)

  if (pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', message: 'Backend is running' })
    return
  }

  if (method !== 'GET' && method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const filePath = path.join(frontendDist, pathname)
  const normalizedPath = path.normalize(filePath)

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'Not found' })
    return
  }

  if (fs.existsSync(normalizedPath) && fs.statSync(normalizedPath).isFile()) {
    sendFile(res, normalizedPath)
    return
  }

  const hasExtension = path.extname(pathname) !== ''
  if (hasExtension) {
    sendJson(res, 404, { error: 'Not found' })
    return
  }

  sendFile(res, path.join(frontendDist, 'index.html'))
})

server.listen(port, hostname, () => {
  console.log(`Server listening on http://${hostname}:${port}`)
})