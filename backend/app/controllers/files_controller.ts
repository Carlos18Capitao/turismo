import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { createReadStream, existsSync } from 'node:fs'
import { extname } from 'node:path'

const AVATAR_DIR = 'tmp/uploads/avatars'

function contentTypeForExt(ext: string) {
  switch (ext.toLowerCase()) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg'
    case '.png':
      return 'image/png'
    case '.webp':
      return 'image/webp'
    case '.gif':
      return 'image/gif'
    default:
      return 'application/octet-stream'
  }
}

export default class FilesController {
  async avatar({ params, response }: HttpContext) {
    const name = String(params.name ?? '')

    // Avoid path traversal
    if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) {
      return response.badRequest({ code: 'BAD_REQUEST', message: 'Invalid file name' })
    }

    const filePath = app.makePath(AVATAR_DIR, name)
    if (!existsSync(filePath)) {
      return response.notFound({ code: 'NOT_FOUND', message: 'File not found' })
    }

    response.type(contentTypeForExt(extname(name)))
    return response.stream(createReadStream(filePath))
  }
}

