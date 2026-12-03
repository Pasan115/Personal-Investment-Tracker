import type { InvestmentData } from './types'
import { validateData } from './calculations'

let handle: FileSystemFileHandle | undefined
const databaseName = 'myshare-ledger-file-connection'
const storeName = 'connections'
const handleKey = 'investment-data-file'

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
async function rememberConnectedFile(fileHandle: FileSystemFileHandle) {
  const db = await database()
  await new Promise<void>((resolve, reject) => {
    const request = db.transaction(storeName, 'readwrite').objectStore(storeName).put(fileHandle, handleKey)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
  db.close()
}
async function rememberedFile(): Promise<FileSystemFileHandle | undefined> {
  const db = await database()
  const result = await new Promise<FileSystemFileHandle | undefined>((resolve, reject) => {
    const request = db.transaction(storeName, 'readonly').objectStore(storeName).get(handleKey)
    request.onsuccess = () => resolve(request.result as FileSystemFileHandle | undefined)
    request.onerror = () => reject(request.error)
  })
  db.close()
  return result
}
export const supportsFileAccess = () => 'showOpenFilePicker' in window && 'showSaveFilePicker' in window
export async function createFile(data: InvestmentData) { handle = await window.showSaveFilePicker!({ suggestedName: 'investment-data.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] }); await save(data); try { await rememberConnectedFile(handle) } catch { /* The current session can still use the selected file. */ } return handle.name }
export async function openFile(): Promise<{ data: InvestmentData; name: string }> { const [picked] = await window.showOpenFilePicker!({ types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] }); handle=picked; const data=JSON.parse(await (await handle.getFile()).text()); if (!validateData(data)) throw new Error('This is not a valid investment data file.'); try { await rememberConnectedFile(handle) } catch { /* The current session can still use the selected file. */ } return { data, name: handle.name } }
export async function restoreConnectedFile(): Promise<{ data: InvestmentData; name: string } | null> {
  if (!supportsFileAccess()) return null
  const stored = await rememberedFile()
  if (!stored || await stored.queryPermission({ mode: 'readwrite' }) !== 'granted') return null
  const data = JSON.parse(await (await stored.getFile()).text())
  if (!validateData(data)) throw new Error('The previously connected investment file is no longer valid JSON data.')
  handle = stored
  return { data, name: stored.name }
}
export async function rememberedFileName(): Promise<string | null> {
  try { return (await rememberedFile())?.name || null } catch { return null }
}
export async function reconnectRememberedFile(): Promise<{ data: InvestmentData; name: string }> {
  const stored = await rememberedFile()
  if (!stored) throw new Error('No previously selected file was found in this browser. Choose Open existing file.')
  const permission = await stored.queryPermission({ mode: 'readwrite' })
  if (permission !== 'granted' && await stored.requestPermission({ mode: 'readwrite' }) !== 'granted') {
    throw new Error('File permission was not granted. Choose Open existing file to select it again.')
  }
  const data = JSON.parse(await (await stored.getFile()).text())
  if (!validateData(data)) throw new Error('The remembered file is not valid investment data.')
  handle = stored
  return { data, name: stored.name }
}
export async function save(data: InvestmentData) { if (!handle) throw new Error('No connected file'); const writable=await handle.createWritable(); await writable.write(JSON.stringify({ ...data, lastUpdated: new Date().toISOString() }, null, 2)); await writable.close() }
export async function importFile(file: File) { const data=JSON.parse(await file.text()); if (!validateData(data)) throw new Error('Invalid investment-data.json file.'); return data as InvestmentData }
export function exportFile(data: InvestmentData) { const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], { type: 'application/json' })); const a=document.createElement('a'); a.href=url; a.download='investment-data.json'; a.click(); URL.revokeObjectURL(url) }
