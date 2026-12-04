// Helper: configure entry types.
function configureEntryTypes() {

    const type = document.getElementById('entry_type');
    const metric = document.getElementById('metric_type_id');
    const value = document.querySelector('[name="value"]');
    const notes = document.querySelector('[name="notes"]');

    if (!type || !metric || !value || !notes) {
        return;
    }

    // Remove previously generated fields from offline copies.
    document.getElementById('entry-type-hint')?.remove();
    document.getElementById('story-consent-section')?.remove();

    const hint = document.createElement('p');

    hint.id = 'entry-type-hint';
    hint.className = 'form-hint';

    type.insertAdjacentElement('afterend', hint);

    // Create the story consent section.
    const consent = document.createElement('div');

    consent.id = 'story-consent-section';
    consent.className = 'gps-box';
    consent.hidden = true;

    consent.innerHTML = `
        <h3>Story Consent</h3>

        <p class="form-hint">
            Record permission before collecting
            someone's personal story.
        </p>

        <div class="form-group">
            <label for="story-person">
                Name of person giving consent *
            </label>

            <input type="text"
                   id="story-person"
                   name="story_person"
                   maxlength="150">
        </div>

        <label class="consent-check">
            <input type="checkbox"
                   id="story-permission"
                   name="story_permission"
                   value="true">

            Permission to record and share this story
            has been granted.
        </label>

        <label class="consent-check">
            <input type="checkbox"
                   id="story-child"
                   name="story_child"
                   value="true">

            This story involves a child.
        </label>

        <div id="story-guardian-section" hidden>

            <div class="form-group">
                <label for="story-guardian">
                    Guardian name *
                </label>

                <input type="text"
                       id="story-guardian"
                       name="story_guardian"
                       maxlength="150">
            </div>

            <label class="consent-check">
                <input type="checkbox"
                       id="story-guardian-permission"
                       name="story_guardian_permission"
                       value="true">

                The guardian has given permission.
            </label>

        </div>

        <input type="hidden"
               id="story-consent-date"
               name="story_consent_date">
    `;

    notes.closest('.form-group')
        .insertAdjacentElement('afterend', consent);

    const person =
        document.getElementById('story-person');

    const permission =
        document.getElementById('story-permission');

    const child =
        document.getElementById('story-child');

    const guardianSection =
        document.getElementById('story-guardian-section');

    const guardian =
        document.getElementById('story-guardian');

    const guardianPermission =
        document.getElementById('story-guardian-permission');

    const consentDate =
        document.getElementById('story-consent-date');


    // Show guardian fields when necessary.
    function updateGuardian() {

        const required =
            type.value === 'story' && child.checked;

        guardianSection.hidden = !required;

        guardian.disabled = !required;
        guardianPermission.disabled = !required;

        guardian.required = required;
        guardianPermission.required = required;

        if (!required) {
            guardian.value = '';
            guardianPermission.checked = false;
        }

    }


    // Record when consent was granted.
    function updateConsentDate() {

        consentDate.value = permission.checked
            ? new Date().toISOString()
            : '';

    }


    // Update the form based on the selected activity.
    function updateEntryType() {

        const selected = type.value;
        const isStory = selected === 'story';

        metric.required = true;
        value.required = true;
        notes.required = false;

        consent.hidden = !isStory;

        consent.querySelectorAll('input')
            .forEach(input => {
                input.disabled = !isStory;
            });

        person.required = isStory;
        permission.required = isStory;

        if (!isStory) {

            person.value = '';
            permission.checked = false;
            child.checked = false;
            consentDate.value = '';

        }

        switch (selected) {

            case 'visit':

                hint.textContent =
                    'Record a project visit and its progress.';

                notes.placeholder =
                    'Describe the visit and project progress...';

                notes.required = true;

                break;

            case 'people_served':

                hint.textContent =
                    'Record how many people received support.';

                notes.placeholder =
                    'Describe the support provided...';

                break;

            case 'business_metrics':

                hint.textContent =
                    'Record employees, working hours or revenue.';

                notes.placeholder =
                    'Describe the business performance...';

                break;

            case 'story':

                hint.textContent =
                    'Record an impact story with permission.';

                notes.placeholder =
                    'Write the impact story here...';

                notes.required = true;

                break;

            default:

                hint.textContent =
                    'Select the type of activity you are recording.';

                notes.placeholder =
                    'Enter your field notes...';

        }

        updateGuardian();

    }


    type.addEventListener('change', updateEntryType);

    child.addEventListener('change', updateGuardian);

    permission.addEventListener(
        'change',
        updateConsentDate
    );

    type.form.addEventListener('reset', () => {

        setTimeout(updateEntryType, 0);

    });

    updateEntryType();

}

configureEntryTypes();