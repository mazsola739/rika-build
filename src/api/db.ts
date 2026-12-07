import { readStored, removeStored, writeStored } from '../utils/storage'
import { createSeed, DB_VERSION } from './seed'
import type { Database } from './types'

/**
 * Demo backend: the whole database lives in memory and is mirrored to
 * localStorage, so changes survive a page reload in the same browser.
 */

// Every project page on mazsola739.github.io shares one localStorage, so the keys carry the app name.
const DB_KEY = 'rika-build:db.v4'
const PHOTO_KEY = 'rika-build:photos.v1'

let db: Database | null = null
let photos: Record<string, string> | null = null

export function getDb(): Database {
  if (!db) {
    const stored = readStored<Database | null>(DB_KEY, null)
    db = stored && stored.version === DB_VERSION ? stored : createSeed()
  }
  return db
}

export function saveDb(): void {
  if (db) writeStored(DB_KEY, db)
}

export function resetDb(): void {
  db = createSeed()
  photos = {}
  removeStored(PHOTO_KEY)
  saveDb()
}

function getPhotos(): Record<string, string> {
  if (!photos) photos = readStored<Record<string, string>>(PHOTO_KEY, {})
  return photos
}

export function putPhoto(id: string, dataUrl: string): void {
  getPhotos()[id] = dataUrl
  writeStored(PHOTO_KEY, photos)
}

export function readPhoto(id: string): string | undefined {
  return getPhotos()[id]
}

/** Test helper: start from a fresh seed without touching storage. */
export function resetDbForTests(): void {
  db = createSeed()
  photos = {}
}
