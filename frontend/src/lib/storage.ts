function createStorage(getStore: () => Storage) {
  return {
    read(key: string): string | null {
      try {
        return getStore().getItem(key);
      } catch {
        return null;
      }
    },

    write(key: string, value: string): boolean {
      try {
        getStore().setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },

    remove(key: string): void {
      try {
        getStore().removeItem(key);
      } catch {
        return;
      }
    },
  };
}

export const storage = createStorage(() => window.localStorage);

export const tabStorage = createStorage(() => window.sessionStorage);
