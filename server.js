import fs from 'fs'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const backendRoot = path.dirname(fileURLToPath(import.meta.url))
const distServerPath = path.join(backendRoot, 'dist', 'server.js')

const port = process.env.PORT || '3000'
const hostname = process.env.HOSTNAME || '0.0.0.0'

process.env.NODE_ENV = process.env.NODE_ENV || 'production'
process.env.PORT = port
process.env.HOSTNAME = hostname
if (!process.env.RENDER_EXTERNAL_URL && process.env.NEXT_PUBLIC_SITE_URL) {
  process.env.RENDER_EXTERNAL_URL = process.env.NEXT_PUBLIC_SITE_URL
}

if (!fs.existsSync(distServerPath)) {
  throw new Error(
    'backend/dist/server.js를 찾을 수 없습니다. 먼저 루트에서 npm install을 실행해 프론트엔드 빌드를 생성하세요.'
  )
}

await import(pathToFileURL(distServerPath).href)