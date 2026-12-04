
document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('contactForm');

    if (!form) return;

    // Connect JavaScript to the inquiry form.


    const steps = form.querySelectorAll('.contact-step');

    const progress = document.getElementById('contactProgress');

    const progressBars =
        document.querySelectorAll('.progress-segment');

    const progressLabels =
        document.querySelectorAll('.contact-progress-labels span');

    const stepCount = document.getElementById('stepCount');

    const nextButton = document.getElementById('nextStep');

    const previousButton =
        document.getElementById('previousStep');

    const submitButton =
        document.getElementById('submitInquiry');

    const partner = document.getElementById('partner');

    const representOrganization =
        document.getElementById('representOrganization');

    const organizationFields =
        document.getElementById('organizationFields');

    const donorFields =
        document.getElementById('donorFields');

    const universityFields =
        document.getElementById('universityFields');

    let currentStep = 0;

    // The form starts on its first step.


    // 1. Preserve the referring page.

    const sourcePage = document.getElementById('sourcePage');

    if (!sourcePage.value && document.referrer) {

        try {

            const referrer = new URL(document.referrer);

            if (referrer.origin === window.location.origin) {

                sourcePage.value = referrer.pathname;

            }

        } catch (error) {

            console.warn('Unable to read referring page.');

        }

    }


    // 2. Show or hide conditional fields.

    function toggleFields(container, visible, requiredNames = []) {

        container.hidden = !visible;

        container.querySelectorAll('input, select, textarea')
            .forEach(field => {

                field.disabled = !visible;

                field.required =
                    visible && requiredNames.includes(field.name);

            });

    }

    // Disabled fields are not submitted to the server.
    // Their values remain available if the visitor changes back.


    function updateConditionalFields() {

        toggleFields(
            organizationFields,
            representOrganization.checked,
            ['organization', 'role']
        );

        toggleFields(
            donorFields,
            partner.value === 'donor'
        );

        toggleFields(
            universityFields,
            partner.value === 'university',
            ['university', 'academicProgram']
        );

    }


    // 3. Generate the final inquiry summary.

    function updateSummary() {

        const firstName =
            document.getElementById('firstName').value.trim();

        const lastName =
            document.getElementById('lastName').value.trim();

        const selectedType =
            partner.options[partner.selectedIndex].text;

        const selectedPillars = Array.from(
            form.querySelectorAll('input[name="pillars"]:checked')
        ).map(input => {

            const names = {
                education: 'Education',
                'water-shelter': 'Clean Water & Shelter',
                'job-creation': 'Job Creation'
            };

            return names[input.value];

        });

        document.getElementById('summaryType').textContent =
            selectedType;

        document.getElementById('summaryName').textContent =
            `${firstName} ${lastName}`.trim();

        document.getElementById('summaryPillars').textContent =
            selectedPillars.length
                ? selectedPillars.join(' · ')
                : 'No specific pillar selected';

        document.getElementById('contactSummary').hidden = false;

    }

    // Uses textContent to display user input safely.


    // 4. Display the selected step.

    function showStep(index, moveFocus = true) {

        currentStep = index;

        steps.forEach((step, i) => {

            step.hidden = i !== currentStep;

        });

        progressBars.forEach((bar, i) => {

            bar.classList.toggle(
                'active',
                i <= currentStep
            );

        });

        progressLabels.forEach((label, i) => {

            label.classList.toggle(
                'active',
                i === currentStep
            );

            if (i === currentStep) {

                label.setAttribute('aria-current', 'step');

            } else {

                label.removeAttribute('aria-current');

            }

        });

        stepCount.textContent =
            `Step ${currentStep + 1} of ${steps.length}`;

        previousButton.hidden = currentStep === 0;

        nextButton.hidden = currentStep === steps.length - 1;

        submitButton.hidden = currentStep !== steps.length - 1;

        if (currentStep === 2) {

            updateSummary();

        }

        if (moveFocus) {

            steps[currentStep].querySelector('h2').focus();

        }

    }

    // Only one step is visible at a time.
    // Inputs are not deleted when changing steps.


    // 5. Validate a step before continuing.

    function validateStep(index) {

        const fields = steps[index].querySelectorAll(
            'input, select, textarea'
        );

        for (const field of fields) {

            if (field.disabled) continue;

            if (
                field.required &&
                (field.type === 'text' ||
                    field.tagName === 'TEXTAREA') &&
                !field.value.trim()
            ) {

                field.setCustomValidity(
                    'Please complete this field.'
                );

            } else {

                field.setCustomValidity('');

            }

            if (!field.checkValidity()) {

                showStep(index, false);

                field.reportValidity();

                return false;

            }

        }

        return true;

    }

    // Prevents users from continuing with missing
    // required information or an invalid email.


    // 6. Listen for form changes.

    partner.addEventListener(
        'change',
        updateConditionalFields
    );

    representOrganization.addEventListener(
        'change',
        updateConditionalFields
    );

    form.addEventListener('input', event => {

        if (typeof event.target.setCustomValidity === 'function') {

            event.target.setCustomValidity('');

        }

    });


    // 7. Continue to the next step.

    nextButton.addEventListener('click', () => {

        if (validateStep(currentStep)) {

            showStep(currentStep + 1);

        }

    });


    // 8. Return to the previous step.

    previousButton.addEventListener('click', () => {

        if (currentStep > 0) {

            showStep(currentStep - 1);

        }

    });


    document.getElementById('editInquiry')
        .addEventListener('click', () => {

            showStep(0);

        });


    // 9. Validate all steps before submission.

    form.addEventListener('submit', event => {

        if (currentStep < steps.length - 1) {

            event.preventDefault();

            if (validateStep(currentStep)) {

                showStep(currentStep + 1);

            }

            return;

        }

        for (let i = 0; i < steps.length; i++) {

            if (!validateStep(i)) {

                event.preventDefault();

                return;

            }

        }

        submitButton.disabled = true;

        submitButton.textContent = 'Submitting...';

    });

    // The browser sends the completed form to POST /contact.
    // The backend must still validate and save the information.


    // 10. Initialize the multi-step form.

    form.noValidate = true;

    // JavaScript validates each step separately so
    // hidden required fields do not block navigation.

    updateConditionalFields();

    progress.hidden = false;

    showStep(0, false);

});
