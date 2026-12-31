import { supabase } from './supabase.js'

const maxImageBytes = 2 * 1024 * 1024
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

export function makeUniqueSlug(name) {
  const base = name.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lehenga'
  return `${base}-${crypto.randomUUID().slice(0, 8)}`
}

async function optimizeImage(file) {
  if (!allowedTypes.has(file.type)) throw new Error(`${file.name}: use JPEG, PNG, or WebP.`)
  if (!globalThis.createImageBitmap) {
    if (file.size <= maxImageBytes) return file
    throw new Error(`${file.name}: image is over 2 MB and this browser cannot optimize it.`)
  }
  const bitmap = await createImageBitmap(file)
  try {
    if (file.size <= maxImageBytes && Math.max(bitmap.width, bitmap.height) <= 2000) return file
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.92, 0.88, 0.84, 0.8, 0.76, 0.72, 0.68]) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
      if (blob && blob.size <= maxImageBytes) return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp' })
    }
    throw new Error(`${file.name}: could not optimize this image under 2 MB.`)
  } finally { bitmap.close() }
}

export async function uploadProductImages(files, productId, onProgress = () => {}) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const paths = []
  try {
    for (let index = 0; index < files.length; index += 1) {
      onProgress({ current: index + 1, total: files.length })
      const file = await optimizeImage(files[index])
      if (file.size > maxImageBytes) throw new Error(`${file.name}: image must be 2 MB or smaller.`)
      const extension = file.type === 'image/png' ? 'png' : file.type === 'image/jpeg' ? 'jpg' : 'webp'
      const path = `${productId}/${crypto.randomUUID()}.${extension}`
      const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: false, contentType: file.type, cacheControl: '3600' })
      if (error) throw error
      paths.push(path)
    }
    return paths
  } catch (error) {
    if (paths.length) await supabase.storage.from('product-images').remove(paths)
    throw error
  }
}

function toRow(values, imagePaths, id, slug) {
  return {
    id, slug, name: values.name.trim(), category: values.category,
    rental_price: Number(values.rentalPrice), size: values.size.trim(), color: values.color.trim(),
    fabric: values.fabric.trim(), description: values.description.trim(), images: imagePaths,
    is_available: values.isAvailable, is_featured: values.isFeatured, is_active: values.isActive,
  }
}

export async function saveAdminProduct({ values, imageFiles, existingImagePaths, id, slug, isUpdate = false, onProgress }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (existingImagePaths.length + imageFiles.length > 5) throw new Error('A product can have up to five images.')
  const uploadedPaths = await uploadProductImages(imageFiles, id, onProgress)
  const row = toRow(values, [...existingImagePaths, ...uploadedPaths], id, slug)
  const request = isUpdate
    ? supabase.from('products').update(row).eq('id', id).select().single()
    : supabase.from('products').insert(row).select().single()
  const { data, error } = await request
  if (error) {
    if (uploadedPaths.length) await supabase.storage.from('product-images').remove(uploadedPaths)
    throw error
  }
  return data
}

export async function setProductActive(id, isActive) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('products').update({ is_active: isActive }).eq('id', id)
  if (error) throw error
}
