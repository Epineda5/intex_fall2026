
// 1. Connect to the HTML elements.

const mapContainer = document.getElementById('impactMap');

const mapFallback = document.getElementById('mapFallback');

const projectList = document.getElementById('projectList');

const projectCount = document.getElementById('projectCount');

const filterButtons = document.querySelectorAll('.map-filter');


// 2. Store project and map information.

let projects = [];

let selectedProgram = 'all';

let map = null;

let markerGroup = null;


// 3. Define program names and colors.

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


// 4. Show a fallback if the map cannot load.

function showMapFallback() {

    if (map) {
        map.remove();
    }

    map = null;

    markerGroup = null;

    mapContainer.hidden = true;

    mapFallback.hidden = false;

    document.querySelectorAll('.view-map-button')
        .forEach(button => button.remove());

}

// Keeps the project list available without the map.


// 5. Initialize Leaflet.

function initializeMap() {

    if (typeof L === 'undefined') {

        showMapFallback();

        return;

    }

    try {

        map = L.map('impactMap', {
            scrollWheelZoom: false
        }).setView([-9.2, 160.2], 7);

        // Centers the map on the Solomon Islands.
        // Prevents accidental zooming while scrolling.

        const tiles = L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }
        );

        let tileLoaded = false;

        tiles.on('tileload', () => {

            tileLoaded = true;

        });

        tiles.on('load', () => {

            if (!tileLoaded) {

                showMapFallback();

            }

        });

        // Shows the fallback if the initial tiles all fail.

        tiles.addTo(map);

        markerGroup = L.layerGroup().addTo(map);

    } catch (error) {

        console.error('Map initialization failed:', error);

        showMapFallback();

    }

}


// 6. Validate geographic coordinates.

function validCoordinates(project) {

    if (project.latitude == null ||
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
           longitude <= 180;

}

// Prevents invalid coordinates from breaking Leaflet.


// 7. Retrieve projects from the backend.

async function loadProjects() {

    projectCount.textContent = 'Loading projects...';

    projectList.replaceChildren();

    filterButtons.forEach(button => {

        button.disabled = true;

    });

    try {

        const response = await fetch('/api/impact-projects', {
            cache: 'no-store'
        });

        // Requests current project information from Express.

        if (!response.ok) {

            throw new Error('Unable to load project records.');

        }

        const data = await response.json();

        if (!Array.isArray(data)) {

            throw new Error('Invalid project data.');

        }

        projects = data.filter(project => {

            return project &&
                   typeof project.title === 'string' &&
                   Object.hasOwn(programs, project.program);

        });

        // Keeps valid project records.
        // Projects without GPS coordinates can still appear
        // in the project list.

        displayProjects();

        filterButtons.forEach(button => {

            button.disabled = false;

        });

    } catch (error) {

        console.error('Error loading projects:', error);

        projects = [];

        if (markerGroup) {

            markerGroup.clearLayers();

        }

        projectList.replaceChildren();

        projectCount.textContent =
            'Project information is currently unavailable.';

        const notice = document.createElement('div');

        notice.className = 'map-list-notice';

        const heading = document.createElement('h3');

        heading.textContent =
            'Unable to load project information.';

        const message = document.createElement('p');

        message.textContent =
            'Please try again later or contact our team.';

        const retryButton = document.createElement('button');

        retryButton.className = 'button';

        retryButton.type = 'button';

        retryButton.textContent = 'Try again';

        retryButton.addEventListener('click', loadProjects);

        notice.append(heading, message, retryButton);

        projectList.appendChild(notice);

    }

}


// 8. Create safe text elements.

function createText(tag, value, className) {

    const element = document.createElement(tag);

    element.textContent = value || '';

    if (className) {

        element.className = className;

    }

    return element;

}

// Uses textContent instead of innerHTML to prevent
// project descriptions from being interpreted as code.


// 9. Display projects matching the selected program.

function displayProjects() {

    if (markerGroup) {

        markerGroup.clearLayers();

    }

    projectList.replaceChildren();

    const filteredProjects = projects.filter(project => {

        return selectedProgram === 'all' ||
               project.program === selectedProgram;

    });

    projectCount.textContent =
        filteredProjects.length +
        (filteredProjects.length === 1
            ? ' project displayed'
            : ' projects displayed');


    // Display the empty state.

    if (filteredProjects.length === 0) {

        const notice = document.createElement('div');

        notice.className = 'map-list-notice';

        notice.append(

            createText('h3', 'No published projects yet.'),

            createText(
                'p',
                'New project information will appear here when available.'
            )

        );

        projectList.appendChild(notice);

        if (map) {

            map.setView([-9.2, 160.2], 7);

        }

        return;

    }


    const locations = [];


    // Create a card and marker for each project.

    filteredProjects.forEach(project => {

        const program = programs[project.program];

        let marker = null;


        // 10. Create the map marker.

        if (map && markerGroup && validCoordinates(project)) {

            const latitude = Number(project.latitude);

            const longitude = Number(project.longitude);

            locations.push([latitude, longitude]);

            marker = L.circleMarker(
                [latitude, longitude],
                {
                    radius: 10,
                    color: '#ffffff',
                    fillColor: program.color,
                    fillOpacity: 1,
                    weight: 2
                }
            ).addTo(markerGroup);


            // Create the marker popup.

            const popup = document.createElement('div');

            popup.className = 'impact-popup';

            popup.append(

                createText('div', program.name, 'label'),

                createText('strong', project.title),

                createText('p', project.location),

                createText('p', project.description)

            );

            marker.bindPopup(popup);

        }


        // 11. Create the project card.

        const card = document.createElement('article');

        card.className = 'card impact-project-card';


        // Only display a photo explicitly supplied by
        // the public API as approved for publication.

        if (project.photoApproved === true &&
            typeof project.photoUrl === 'string') {

            try {

                const photoUrl = new URL(
                    project.photoUrl,
                    window.location.origin
                );

                if (photoUrl.origin === window.location.origin ||
                    photoUrl.protocol === 'https:') {

                    const image = document.createElement('img');

                    image.src = photoUrl.href;

                    image.alt =
                        project.photoAlt || project.title;

                    image.loading = 'lazy';

                    image.addEventListener('error', () => {

                        image.remove();

                    });

                    card.appendChild(image);

                }

            } catch (error) {

                console.warn('Invalid project photo URL.');

            }

        }


        // Create the card content.

        const content = document.createElement('div');

        content.className = 'pad';

        const category = createText(
            'div',
            program.name,
            'label'
        );

        category.style.color = program.color;

        content.append(

            category,

            createText('h3', project.title),

            createText(
                'p',
                project.location || 'Solomon Islands',
                'project-location'
            ),

            createText('p', project.description)

        );


        // 12. Connect the card to its map marker.

        if (marker) {

            const button = document.createElement('button');

            button.className = 'button view-map-button';

            button.type = 'button';

            button.textContent = 'View on map ↑';

            button.addEventListener('click', () => {

                if (!map) {

                    return;

                }

                map.setView(
                    [
                        Number(project.latitude),
                        Number(project.longitude)
                    ],
                    12
                );

                marker.openPopup();

                mapContainer.scrollIntoView({

                    behavior: window.matchMedia(
                        '(prefers-reduced-motion: reduce)'
                    ).matches ? 'auto' : 'smooth',

                    block: 'center'

                });

            });

            content.appendChild(button);

        }

        card.appendChild(content);

        projectList.appendChild(card);

    });


    // 13. Adjust the map to show matching projects.

    if (map && locations.length > 0) {

        map.fitBounds(locations, {
            padding: [40, 40],
            maxZoom: 12
        });

    } else if (map) {

        map.setView([-9.2, 160.2], 7);

    }

}


// 14. Handle program filter buttons.

filterButtons.forEach(button => {

    button.addEventListener('click', () => {

        selectedProgram = button.dataset.program;

        filterButtons.forEach(item => {

            const isActive =
                item.dataset.program === selectedProgram;

            item.classList.toggle('active', isActive);

            item.setAttribute(
                'aria-pressed',
                String(isActive)
            );

        });

        displayProjects();

    });

});

// Updates the cards and markers using the selected pillar.


// 15. Start the page.

initializeMap();

loadProjects();

// Project information loads even if Leaflet is unavailable.
