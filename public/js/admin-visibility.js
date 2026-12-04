// Remember records hidden from the admin presentation.
document.addEventListener('DOMContentLoaded', () => {

    const storageKey = 'srca-hidden-admin-records';

    let hidden = new Set();

    try {
        hidden = new Set(
            JSON.parse(localStorage.getItem(storageKey) || '[]')
        );
    } catch {
        hidden = new Set();
    }

    let showHidden = false;

    const buttons = document.querySelectorAll(
        '[data-hide-record]'
    );

    if (!buttons.length) return;

    function refresh() {

        buttons.forEach(button => {

            const key = button.dataset.hideRecord;

            const record = button.closest(
                '[data-managed-record]'
            );

            if (!record) return;

            record.hidden = hidden.has(key) && !showHidden;

            record.style.display =
                record.hidden ? 'none' : '';

            button.textContent =
                hidden.has(key) ? 'Restore' : 'Hide';
        });
    }

    buttons.forEach(button => {

        button.addEventListener('click', () => {

            const key = button.dataset.hideRecord;

            if (hidden.has(key)) {
                hidden.delete(key);
            } else {
                hidden.add(key);
            }

            localStorage.setItem(
                storageKey,
                JSON.stringify([...hidden])
            );

            refresh();
        });
    });

    const toggle = document.createElement('button');

    toggle.type = 'button';
    toggle.textContent = 'Show Hidden Records';
    toggle.className = 'admin-button';

    toggle.style.cssText =
        'position:fixed;bottom:20px;right:20px;' +
        'z-index:1000;background:#285b49;color:white;' +
        'padding:12px;border-radius:8px;';

    toggle.addEventListener('click', () => {

        showHidden = !showHidden;

        toggle.textContent = showHidden
            ? 'Hide Archived Records'
            : 'Show Hidden Records';

        refresh();
    });

    document.body.appendChild(toggle);

    refresh();
});