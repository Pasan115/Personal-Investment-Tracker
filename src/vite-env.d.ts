/// <reference types="vite/client" />
interface Window { showOpenFilePicker?: (options?: unknown) => Promise<FileSystemFileHandle[]>; showSaveFilePicker?: (options?: unknown) => Promise<FileSystemFileHandle> }
interface FileSystemWritableFileStream { write(data: string): Promise<void>; close(): Promise<void> }
interface FileSystemFileHandle { name: string; getFile(): Promise<File>; createWritable(): Promise<FileSystemWritableFileStream>; queryPermission(options?: { mode?: 'read' | 'readwrite' }): Promise<PermissionState>; requestPermission(options?: { mode?: 'read' | 'readwrite' }): Promise<PermissionState> }
