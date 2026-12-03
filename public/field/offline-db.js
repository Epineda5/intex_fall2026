// Open the local database on the user's device.
const queueDB = new Promise((resolve, reject) => {

    const request = indexedDB.open(
        'srca-field-queue',
        1
    );

    // Create the entries store when first installed.
    request.onupgradeneeded = () => {

        request.result.createObjectStore('entries', {
            keyPath: 'entry_id'
        });

    };

    request.onsuccess = () => {

        resolve(request.result);

    };

    request.onerror = () => {

        reject(request.error);

    };

});


// Perform a local database operation.
async function queueOperation(mode, operation) {

    const db = await queueDB;

    return new Promise((resolve, reject) => {

        const tx = db.transaction('entries', mode);

        const request = operation(
            tx.objectStore('entries')
        );

        tx.oncomplete = () => {

            resolve(request.result);

        };

        tx.onabort = tx.onerror = () => {

            reject(tx.error || request.error);

        };

    });

}


// Save an entry locally.
const queueSave = entry => {

    return queueOperation(
        'readwrite',
        store => store.put(entry)
    );

};


// Retrieve all locally saved entries.
const queueList = () => {

    return queueOperation(
        'readonly',
        store => store.getAll()
    );

};


// Remove an entry after successful synchronization.
const queueRemove = id => {

    return queueOperation(
        'readwrite',
        store => store.delete(id)
    );

};