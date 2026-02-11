const drinkContainer = document.getElementById('drinkContainer');
const selectedContainer = document.getElementById('selectedContainer');
const drinkCount = document.getElementById('drinkCount');
const notFoundMsg = document.getElementById('notFoundMsg');
const searchField = document.getElementById('searchField');
const searchBtn = document.getElementById('searchBtn');

let selectedDrinks = [];
let currentDrinks = [];

function searchCocktail(term) {
    return fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${term}`)
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            return data.drinks || [];
        });
}

function loadDrinks() {
    return searchCocktail('margarita')
        .then(function (drinks) {
            return drinks || [];
        });
}

function displayDrinks(drinks) {
    drinkContainer.innerHTML = '';
    currentDrinks = drinks;

    if (!drinks || drinks.length === 0) {
        notFoundMsg.classList.remove('d-none');
        return;
    }
    notFoundMsg.classList.add('d-none');

    drinks.forEach(function (drink, index) {
        const col = document.createElement('div');
        col.className = 'col-4 mb-3';

        const shortText = (drink.strInstructions || '').substring(0, 15);
        const img = drink.strDrinkThumb || 'https://via.placeholder.com/300x180?text=No+Image';

        const isSelected = selectedDrinks.some(function (selected) {
            return selected.idDrink === drink.idDrink;
        });

        col.innerHTML = `
      <div class="card drink-card h-100">
        <img src="${img}" class="card-img-top" alt="${drink.strDrink}" />
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${drink.strDrink}</h5>
          <p class="card-text text-muted mb-1"><small>${drink.strCategory || 'Drink'}</small></p>
          <p class="card-text flex-grow-1"><small>${shortText}...</small></p>
          <div class="mt-auto">
            <button class="btn btn-sm ${isSelected ? 'btn-secondary' : 'btn-success'} me-2" 
                    onclick="addToGroup(${index})"
                    ${isSelected || selectedDrinks.length >= 7 ? 'disabled' : ''}>
              ${isSelected ? ' Added' : 'Add to Group'}
            </button>
            <button class="btn btn-sm btn-info text-white" onclick="showDetails(${index})">Details</button>
          </div>
        </div>
      </div>`;
        drinkContainer.appendChild(col);
    });
}

function addToGroup(index) {
    if (selectedDrinks.length >= 7) {
        alert('You cannot add more than 7 drinks');
        return;
    }
    const drink = currentDrinks[index];
    if (!selectedDrinks.some(function (selected) {
        return selected.idDrink === drink.idDrink;
    })) 
    {
        selectedDrinks.push(drink);
        updateSelected();
        updateButtons();
    }
}

function updateSelected() {
    selectedContainer.innerHTML = '';

    selectedDrinks.forEach(function (drink, idx) {
        const div = document.createElement('div');
        div.className = 'selected-item';
        div.innerHTML = `<span>${idx + 1}. ${drink.strDrink}</span>`;
        selectedContainer.appendChild(div);
    });

    drinkCount.textContent = selectedDrinks.length;
}

function updateButtons() {
    const buttons = document.querySelectorAll('.btn-success, .btn-secondary');
    buttons.forEach(function (btn, idx) {
        const drink = currentDrinks[idx];
        if (drink && selectedDrinks.some(function (selected) {
            return selected.idDrink === drink.idDrink;
        })) 
        {
            btn.className = 'btn btn-sm btn-secondary me-2';
            btn.disabled = true;
            btn.textContent = ' Added';
        } 
        else if (selectedDrinks.length >= 7) {
            btn.className = 'btn btn-sm btn-secondary me-2';
            btn.disabled = true;
            btn.textContent = 'Add to Group';
        } 
        else {
            btn.className = 'btn btn-sm btn-success me-2';
            btn.disabled = false;
            btn.textContent = 'Add to Group';
        }
    });
}

function showDetails(index) {
    const drink = currentDrinks[index];
    document.getElementById('modalTitle').textContent = drink.strDrink;

    document.getElementById('modalBody').innerHTML = `
    <img src="${drink.strDrinkThumb}" class="img-fluid rounded mb-3" style="max-height:200px;" />
    <p><strong>Category:</strong> ${drink.strCategory || ''}</p>
    <p><strong>Alcoholic:</strong> ${drink.strAlcoholic || ''}</p>
    <p><strong>Glass:</strong> ${drink.strGlass || ''}</p>
    <p><strong>Instructions:</strong> ${drink.strInstructions || ''}</p>
  `;

    const modal = new bootstrap.Modal(document.getElementById('detailModal'));
    modal.show();
}

function search() {
    const term = searchField.value.trim();
    if (!term) {
        loadDrinks()
            .then(function (drinks) {
                displayDrinks(drinks);
            });
        return;
    }
    searchCocktail(term)
        .then(function (results) {
            displayDrinks(results);
        });
}

searchBtn.addEventListener('click', search);
searchField.addEventListener('keyup', function (e) {
    if (e.key === 'Enter') search();
});


loadDrinks()
    .then(function (drinks) {
        displayDrinks(drinks);
    });