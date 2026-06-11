import Dexie, { type EntityTable } from 'dexie'

export interface User {
  id: number
  username: string
  passwordHash: string
  createdAt: string
}

export interface CycleRecord {
  id: string
  userId: number
  startDate: string
  endDate?: string
  days: string
  createdAt: string
  updatedAt?: string
}

export class CritDaysDB extends Dexie {
  users!: EntityTable<User, 'id'>
  cycles!: EntityTable<CycleRecord, 'id'>

  constructor() {
    super('critdays')
    this.version(1).stores({
      users: '++id, &username',
      cycles: 'id, userId, startDate',
    })
  }
}

export const db = new CritDaysDB()
