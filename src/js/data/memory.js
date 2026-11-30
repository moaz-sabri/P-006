// Same interface as idb.js, for tests.
export function openMemory() {
    const stores = new Map();
    const of = name => stores.get(name) ?? stores.set(name, new Map()).get(name);
    return {
        all: async store => structuredClone([...of(store).values()]),
        commit: async ops => {
            for (const { store, put, remove, clear } of ops) {
                if (clear) of(store).clear();
                else if (put) of(store).set(put.id, structuredClone(put));
                else of(store).delete(remove);
            }
        }
    };
}
