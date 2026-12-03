document.addEventListener('DOMContentLoaded', async () => {

    const countryInput = document.getElementById('country');

    if (!countryInput) return;

    // Load the local country list.
    const response = await fetch('/js/countries.json');
    const countries = await response.json();

    // Configure the searchable dropdown.
    new TomSelect(countryInput, {
        options: countries,
        valueField: 'name',
        labelField: 'name',
        searchField: ['name', 'code', 'alpha3'],
        sortField: {
            field: 'name',
            direction: 'asc'
        },
        maxItems: 1,
        maxOptions: 250,
        create: false,
        openOnFocus: true,
        placeholder: 'Search or select a country',
        items: countryInput.dataset.selected
            ? [countryInput.dataset.selected]
            : []
    });

});