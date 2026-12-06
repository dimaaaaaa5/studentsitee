/**
 * Reads an image file and returns a square, centre-cropped JPEG data URL (default 256px).
 * Keeps avatars small (~20–40 КБ) so they are cheap to store and upload.
 */
export function fileToAvatarDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Оберіть файл зображення (JPG, PNG, WebP).'))
    if (file.size > 5 * 1024 * 1024) return reject(new Error('Файл завеликий — максимум 5 МБ.'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const side = Math.min(img.width, img.height)
      const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
      canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Не вдалося прочитати зображення.'))
    }
    img.src = url
  })
}
