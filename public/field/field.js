// Display the phone's current network status.
function updateConnectionStatus() {

    const banner = document.getElementById('connection-banner');
    const title = document.getElementById('connection-title');
    const message = document.getElementById('connection-message');
    const submitButton = document.getElementById('submit-entry');

    if (navigator.onLine) {

        // The device reports a network connection.
        banner.classList.remove('offline');

        title.textContent = 'Network connected';

        message.textContent =
            'You can attempt to submit field entries.';

        submitButton.disabled = false;

    } else {

        // Offline storage will be implemented later.
        banner.classList.add('offline');

        title.textContent = 'You are offline';

        message.textContent =
            'Offline saving is not enabled yet. Reconnect before submitting.';

        submitButton.disabled = true;

    }

}


// Highlight the selected navigation item.
const navigationItems =
    document.querySelectorAll('.nav-item');

navigationItems.forEach(item => {

    item.addEventListener('click', () => {

        navigationItems.forEach(link => {

            link.classList.remove('active');

        });

        item.classList.add('active');

    });

});


// Prevent accidental submissions while offline.
const entryForm =
    document.getElementById('field-entry-form');

entryForm.addEventListener('submit', event => {

    if (!navigator.onLine) {

        event.preventDefault();

        alert('Please reconnect before submitting your entry.');

    }

});


// Check the connection when the page opens.
updateConnectionStatus();


// Update the banner when connectivity changes.
window.addEventListener('online', updateConnectionStatus);

window.addEventListener('offline', updateConnectionStatus);