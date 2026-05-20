export const setStorage = (key, value) => {
    localStorage.setItem(key, value);
};
export const getStorage = (key) => {
    return localStorage.getItem(key) ?? '';
};
export const removeStorage = (key) => {
    localStorage.removeItem(key);
};
export const setJSON = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};
export const getJSON = (key) => {
    const rawValue = localStorage.getItem(key);
    if (!rawValue) {
        return null;
    }
    try {
        return JSON.parse(rawValue);
    }
    catch (_error) {
        return null;
    }
};
