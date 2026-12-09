import { LastbiteDatabase } from '../types/entities';
import { createSeedDatabase, DB_SCHEMA_VERSION } from '../data/seedData';

const STORAGE_KEY = 'lastbite_prototype_db_v1';
const SESSION_KEY = 'lastbite_active_user_id_v1';

export const storageRepository = {
  loadDatabase(): LastbiteDatabase {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedDatabase();
        this.saveDatabase(seed);
        return seed;
      }
      const parsed = JSON.parse(raw) as LastbiteDatabase;
      if (!parsed || parsed.schemaVersion !== DB_SCHEMA_VERSION || !Array.isArray(parsed.products)) {
        const seed = createSeedDatabase();
        this.saveDatabase(seed);
        return seed;
      }
      return parsed;
    } catch {
      const seed = createSeedDatabase();
      this.saveDatabase(seed);
      return seed;
    }
  },

  saveDatabase(db: LastbiteDatabase): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  },

  resetDatabase(): LastbiteDatabase {
    const seed = createSeedDatabase();
    this.saveDatabase(seed);
    return seed;
  },

  loadSessionUserId(): string | null {
    return localStorage.getItem(SESSION_KEY);
  },

  saveSessionUserId(userId: string | null): void {
    if (!userId) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, userId);
    }
  },
};
