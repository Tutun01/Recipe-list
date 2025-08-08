
    const coctailDBAPI = "https://www.thecocktaildb.com/api/json/v1/1/";
    const mealDbAPI = "https://www.themealdb.com/api/json/v1/1/";
    const data = await getMealDBData("categories.php")


    const categorySelect = document.getElementById("foodCategories");
    for (let category of data.categories) {
      appendCategory(category);
    }

    const mealHolder = document.getElementById("mealsHolder");

    categorySelect.addEventListener("change", async () => {

        mealHolder.innerHTML = "";

        const mealsJson = await getMealDBData("filter.php?c="+categorySelect.value)

        for (let meal of mealsJson.meals) {

            let mealDiv = showMeal(meal);

            mealDiv.addEventListener("click", async () => {
                const recipe = await getMealDBData(`lookup.php?i=${meal.idMeal}`);
                recipeText.textContent = recipe.meals[0].strInstructions;

                coctailHolder.innerHTML = "";
                (await getDrinksForMeal(meal.idMeal, 2)).forEach(displayCoctailDetails);

                popup.style.display = "flex";
            });
        }
    });

    document.getElementById("closePopup").addEventListener("click", () => {
        document.getElementById("popup").style.display = "none";
    })


    function appendCategory(category) {
        if (categorySelect.options.length === 0) {
            let defaultOption = document.createElement("option");
            defaultOption.value = "";
            defaultOption.innerText = "Food category";
            defaultOption.disabled = true;
            defaultOption.selected = true;
            categorySelect.append(defaultOption);
        }

        let categoryElement = document.createElement("option");
        categoryElement.value = category.strCategory
        categoryElement.innerText = category.strCategory;
        categorySelect.append(categoryElement);
    }

    function showMeal (meal) {
        let mealDiv = document.createElement("div");
        mealDiv.classList.add("singleMeal");

        let mealImage = document.createElement("img");
        mealImage.setAttribute("src", meal.strMealThumb);
        mealImage.classList.add("mealImg");

        let mealName = document.createElement("h5");
        mealName.innerText = meal.strMeal;

        mealDiv.append(mealImage, mealName);
        mealHolder.append(mealDiv);

        return mealDiv;
    }

    async function getCoctailDBAPI() {
        let reponse = await fetch(coctailDBAPI + "random.php")
        return await reponse.json();
    }

    async function getMealDBData (endpoint) {
        let response = await fetch(mealDbAPI+endpoint);
        return await response.json();
    }


    function displayCoctailDetails (drink) {
        const coctailImg = document.createElement("img");
        coctailImg.classList.add("coctailImg");
        coctailImg.src = drink.strDrinkThumb;
        const coctailName = document.createElement("h5");
        coctailName.innerText = drink.strDrink;
        coctailHolder.append(coctailName,coctailImg);
    }

    async function getDrinksForMeal(mealId, n = 2) {
        const key = `cocktails_${mealId}`;
        const cached = localStorage.getItem(key);
        if (cached) return JSON.parse(cached);

        const map = new Map();
        while (map.size < n) {
            const res = await getCoctailDBAPI();
            const response = res?.drinks?.[0];
            if (response?.strDrinkThumb) {
                map.set(response.idDrink, {
                    idDrink: response.idDrink,
                    strDrink: response.strDrink,
                    strDrinkThumb: response.strDrinkThumb
                });
            }
        }
        const drinks = [...map.values()];
        localStorage.setItem(key, JSON.stringify(drinks));
        return drinks;
    }
