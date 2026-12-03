
// Get the two dropdowns.
const pillarSelect = document.getElementById('pillar');
const projectSelect = document.getElementById('project_id');

if (pillarSelect && projectSelect) {

    // Keep a copy of all original project options.
    const allProjects = Array.from(projectSelect.options)
        .filter(option => option.value !== '');

    // Restore all project options when preparing offline access.
    window.restoreOfflineProjects = function(offlineForm) {

        const select = offlineForm.querySelector('#project_id');

        if (!select) return;

        select.replaceChildren(new Option('Select project', ''));

        allProjects.forEach(option => {
            select.appendChild(option.cloneNode(true));
        });

        select.disabled = false;
        select.value = '';
    };

    // Match frontend values to database pillar names.
    const pillarNames = {
        education: 'education',
        basic_needs: 'clean water & shelter',
        job_creation: 'job creation'
    };

    function filterProjects() {

        const selectedPillar = pillarNames[pillarSelect.value];
        const previousProject = projectSelect.value;

        projectSelect.replaceChildren(
            new Option('Select project', '')
        );

        // Show only projects belonging to the selected pillar.
        allProjects.forEach(option => {

            const projectPillar =
                (option.dataset.pillar || '').trim().toLowerCase();

            if (projectPillar === selectedPillar) {
                projectSelect.appendChild(option.cloneNode(true));
            }

        });

        projectSelect.value = previousProject;

        if (projectSelect.selectedIndex === -1) {
            projectSelect.selectedIndex = 0;
        }

        projectSelect.disabled = !selectedPillar;
    }

    pillarSelect.addEventListener('change', filterProjects);

    pillarSelect.form.addEventListener('reset', () => {
        setTimeout(filterProjects, 0);
    });

    filterProjects();
}
