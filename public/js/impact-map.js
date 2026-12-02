
// 1. Initialize the map.

const map = L.map('impactMap').setView([-9.2, 160.2], 7);
// Centers the map on the Solomon Islands.


// 2. Load OpenStreetMap.

L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
).addTo(map);

// Loads the geographic map images.


// 3. Store project data.

let projects = [];

// This array will hold records returned by our backend API.


// 4. Create a marker group.

const markerGroup = L.layerGroup().addTo(map);

// Stores all project markers so we can update them.


// 5. Connect to HTML elements.

const programFilter = document.getElementById('programFilter');

const projectList = document.getElementById('projectList');

const projectCount = document.getElementById('projectCount');

// These IDs come from impact-map.ejs.


// 6. Set program names and marker colors.

const programs = {

    education: {
        name: 'Education',
        color: '#9b462e'
    },

    'water-shelter': {
        name: 'Clean Water & Shelter',
        color: '#2878a0'
    },

    'job-creation': {
        name: 'Job Creation',
        color: '#263c36'
    }

};

// Each program has a different marker color.


// 7. Retrieve approved projects from our backend.

async function loadProjects() {

    projectCount.textContent = 'Loading projects...';

    programFilter.disabled = true;

    try {

        const response = await fetch('/api/impact-projects', {
            cache: 'no-store'
        });

        // Requests the latest project records from Express.

        if (!response.ok) {

            throw new Error('Unable to load project records');

        }

        const data = await response.json();

        // Converts the server response into JavaScript data.

        if (!Array.isArray(data)) {

            throw new Error('Invalid project data');

        }

        projects = data.filter(project => {

            if (!project ||
                project.latitude == null ||
                project.longitude == null ||
                String(project.latitude).trim() === '' ||
                String(project.longitude).trim() === '') {

                return false;

            }

            const latitude = Number(project.latitude);

            const longitude = Number(project.longitude);

            return Number.isFinite(latitude) &&
                   Number.isFinite(longitude) &&
                   latitude >= -90 &&
                   latitude <= 90 &&
                   longitude >= -180 &&
                   longitude <= 180 &&
                   Object.hasOwn(programs, project.program);

        });

        // Prevents invalid coordinates or programs
        // from breaking the map.

        displayProjects(programFilter.value);

        programFilter.disabled = false;

    } catch (error) {

        console.error('Error loading projects:', error);

        projects = [];

        markerGroup.clearLayers();

        projectList.replaceChildren();

        projectCount.textContent =
            'Project information is currently unavailable.';

        const retryButton = document.createElement('button');

        retryButton.className = 'button';

        retryButton.type = 'button';

        retryButton.textContent = 'Try again';

        retryButton.addEventListener('click', loadProjects);

        projectList.appendChild(retryButton);

        // Shows an error and allows the visitor to retry.

    }

}


// 8. Display projects and map markers.

function displayProjects(selectedProgram) {

    markerGroup.clearLayers();

    projectList.replaceChildren();

    // Removes previous markers and project cards.


    const filteredProjects = projects.filter(project => {

        return selectedProgram === 'all' ||
               project.program === selectedProgram;

    });

    // Only keeps projects matching the selected program.


    projectCount.textContent =
        filteredProjects.length + ' project(s) displayed';


    if (filteredProjects.length === 0) {

        const message = document.createElement('p');

        message.textContent =
            'No published projects are available for this program yet.';

        projectList.appendChild(message);

        map.setView([-9.2, 160.2], 7);

        return;

    }

    // Displays a proper empty state instead of fake records.


    const locations = [];

    // Stores coordinates for adjusting the map view.


    filteredProjects.forEach(project => {

        const latitude = Number(project.latitude);

        const longitude = Number(project.longitude);

        const program = programs[project.program];

        locations.push([latitude, longitude]);


        // 9. Create a map marker.

        const marker = L.circleMarker(
            [latitude, longitude],
            {
                radius: 10,
                color: program.color,
                fillColor: program.color,
                fillOpacity: 0.9,
                weight: 2
            }
        ).addTo(markerGroup);


        // 10. Create marker popup information.

        const popup = document.createElement('div');

        const popupTitle = document.createElement('strong');

        popupTitle.textContent = project.title;


        const popupLocation = document.createElement('p');

        popupLocation.textContent = project.location || '';


        const popupDescription = document.createElement('p');

        popupDescription.textContent = project.description || '';


        popup.append(
            popupTitle,
            popupLocation,
            popupDescription
        );

        marker.bindPopup(popup);

        // Displays project information when clicked.
        // textContent prevents submitted text from being
        // interpreted as HTML code.


        // 11. Create a project card.

        const card = document.createElement('article');

        card.className = 'card';


        const content = document.createElement('div');

        content.className = 'pad';


        const category = document.createElement('div');

        category.className = 'label';

        category.textContent = program.name;


        const title = document.createElement('h3');

        title.textContent = project.title;


        const location = document.createElement('p');

        location.textContent = project.location || '';


        const description = document.createElement('p');

        description.textContent = project.description || '';


        const button = document.createElement('button');

        button.className = 'button';

        button.type = 'button';

        button.textContent = 'View on map';


        // 12. Connect the card button to the map.

        button.addEventListener('click', function () {

            map.setView([latitude, longitude], 12);

            marker.openPopup();

            document.getElementById('impactMap')
                .scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });

        });

        // Zooms to the selected project and opens its popup.


        content.append(
            category,
            title,
            location,
            description,
            button
        );

        card.appendChild(content);

        projectList.appendChild(card);

        // Adds the completed card to the website.

    });


    // 13. Adjust the map to show matching projects.

    map.fitBounds(locations, {
        padding: [40, 40],
        maxZoom: 12
    });

}


// 14. Listen for filter changes.

programFilter.addEventListener('change', function () {

    displayProjects(this.value);

});

// Updates the map whenever a visitor selects a program.


// 15. Load projects when the page opens.

loadProjects();
