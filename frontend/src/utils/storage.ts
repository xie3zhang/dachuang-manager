export const setStorage = (key: string, value: string): void => {
  localStorage.setItem(key, value);
};

export const getStorage = (key: string): string => {
  return localStorage.getItem(key) ?? '';
};

export const removeStorage = (key: string): void => {
  localStorage.removeItem(key);
};

export const setJSON = (key: string, value: unknown): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const getJSON = <T>(key: string): T | null => {
  const rawValue = localStorage.getItem(key);
  if (!rawValue) {
    return null;
  }
  try {
    return JSON.parse(rawValue) as T;
  } catch (_error) {
    return null;
  }
};
