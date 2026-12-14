let displayMode = localStorage.getItem("displayMode") || "text";

/* 01. IMAGE SETTINGS */

const iconFolder = "assets/icons/";
const ingredientFolder = "assets/ingredients/";
const imageFormat = ".png";


/*02. INGREDIENT DATA*/

const ingredients = {

    carbs: [
        { 
            id: "pasta", 
            name: "Pasta",
            variants: [
            { id: "spaghetti", name: "Spaghetti" },
            { id: "penne", name: "Penne" },
            { id: "fusilli", name: "Fusilli" },
            { id: "farfalle", name: "Farfalle" },
            { id: "rigatoni", name: "Rigatoni" },
        ]
        },
        { 
            id: "rice", 
            name: "Rice",
            variants: [
            { id: "white-rice", name: "White Rice" },
            { id: "multigrain-rice", name: "Multigrain Rice" }
        ]
        },
        { id: "udon", name: "Udon" },
        { id: "oats", name: "Oats" }
    ],

    protein: [
        { id: "beef", name: "Beef" },
        { id: "chicken", name: "Chicken" },
        { id: "pork", name: "Pork" },
        { id: "seafood", name: "Seafood" },
        { id: "protein-powder", name: "Protein Powder" },
        { id: "milk", name: "Milk" },
        { id: "egg", name: "Egg" },
        { id: "greek-yogurt", name: "Greek Yogurt" },
        { id: "tofu", name: "Tofu" }
    ],

    vegetables: [
        { id: "spinach", name: "Spinach" },
        { id: "broccoli", name: "Broccoli" },
        { id: "napa-cabbage", name: "Napa Cabbage" },
        { id: "kale", name: "Kale" },
        { id: "brussels-sprouts", name: "Brussels Sprouts" },
        { id: "asparagus", name: "Asparagus" },
        { id: "okra", name: "Okra" }
    ],

    pastaSauce: [
        { id: "tomato-sauce", name: "Tomato Sauce" },
        { id: "vodka-sauce", name: "Vodka Sauce" },
        { id: "pumpkin-sauce", name: "Pumpkin Sauce" },
        { id: "white-sauce", name: "White Sauce" }
    ],

    soupBase: [
        { id: "tomato-soup", name: "Tomato" },
        { id: "oden", name: "Oden" },
        { id: "curry", name: "Curry" }
    ],

    oatFlavor: [
        { id: "cocoa-powder", name: "Cocoa Powder" },
        { id: "matcha-powder", name: "Matcha Powder" },
        { id: "peanut-butter", name: "Peanut Butter" },
        { id: "jam", name: "Jam" }
    ],

    riceSauce: [
        { id: "rice-sauce", name: "Rice Sauce" }
    ],

    extraCarbs: [
        { id: "pumpkin", name: "Pumpkin" },
        { id: "potato", name: "Potato" },
        { id: "sweet-potato", name: "Sweet Potato" }
    ],

    extras: [
        { id: "crab-stick", name: "Crab Stick" },
        { id: "hemp-hearts", name: "Hemp Hearts" }
    ],

    fruits: [
        { id: "banana", name: "Banana" },
        { id: "mixed-berries", name: "Mixed Berries" },
        { id: "strawberry", name: "Strawberry" },
        { id: "mango", name: "Mango" }
    ]

};


/* =====================================
   03. LAYER ORDER
   ===================================== */

const layerOrder = {
    carbs: 10,
    soupBase: 20,
    pastaSauce: 20,
    riceSauce: 20,
    oatFlavor: 25,
    extraCarbs: 30,
    protein: 40,
    vegetables: 50,
    fruits: 50,
    extras: 60
};


/* 04. CATEGORY LABELS */

const categoryLabels = {
    carbs: "Carbs",
    protein: "Protein",
    vegetables: "Vegetables",
    pastaSauce: "Pasta Sauce",
    soupBase: "Soup Base",
    oatFlavor: "Oatmeal Flavor",
    riceSauce: "Rice Sauce",
    extraCarbs: "Extra Carbs",
    extras: "Extras",
    fruits: "Fruits"
};


/* =====================================
   05. WEBSITE STATE
   ===================================== */

let selectedIngredients = [];
let currentCategory = "carbs";

const categoryBar = document.querySelector("#categories");
const ingredientLibrary = document.querySelector("#ingredient-library");
const plate = document.querySelector("#plate");
const selectedList = document.querySelector("#selected-list");


/* 06. IMAGE PATHS */

function getIcon(id) {
    return iconFolder + id + imageFormat;
}

function getPlateImage(id) {
    return ingredientFolder + id + imageFormat;
}


/* 07. AVAILABLE CATEGORIES */

function getAvailableCategories() {

    const carb = selectedIngredients.find(
        item => item.category === "carbs"
    );

    const categories = [
        "carbs",
        "protein",
        "vegetables",
        "extraCarbs",
        "extras"
    ];

    if (!carb) return categories;
    const carbType = carb.parentId || carb.id;

    if (carbType === "pasta") {
        categories.push("pastaSauce");
    }

    if (carbType === "udon") {
        categories.push("soupBase");
    }

    if (carbType === "rice" || carb.id === "multigrain-rice") {
        categories.push("riceSauce");
    }

    if (carbType === "oats") {
        categories.push("oatFlavor", "fruits");
    }

    return categories;
}


/* 08. RENDER CATEGORIES */

function renderCategories() {

    categoryBar.innerHTML = "";

    getAvailableCategories().forEach(category => {

        const button = document.createElement("button");

        button.textContent = categoryLabels[category];

        if (category === currentCategory) {
            button.classList.add("active");
        }

        button.onclick = function () {
            currentCategory = category;
            renderCategories();
            renderIngredients();
            document.querySelector("#variant-library").innerHTML = "";
        };

        categoryBar.appendChild(button);

    });

}

// variant//
function renderVariants(item, category, parentButton) {

    const library = document.querySelector("#variant-library");
    const wrapper = document.querySelector(".library-wrapper");

    library.innerHTML = "";

    const buttonRect = parentButton.getBoundingClientRect();
    const wrapperRect = wrapper.getBoundingClientRect();

    library.style.left =
        (buttonRect.left - wrapperRect.left) + "px";

    library.style.top =
        (buttonRect.bottom - wrapperRect.top + 8) + "px";

    item.variants.forEach(variant => {

        const button = document.createElement("button");
        button.className = "ingredient-card";

        const image = document.createElement("img");
        image.src = getIcon(variant.id);
        image.alt = variant.name;

        image.onerror = function () {
            image.style.visibility = "hidden";
        };

        const label = document.createElement("span");
        label.textContent = variant.name;

        button.append(image, label);

        button.onclick = function () {

            toggleIngredient({
                id: variant.id,
                name: variant.name,
                parentId: item.id
            }, category);

            library.innerHTML = "";

        };

        library.appendChild(button);

    });

}


/* 09. RENDER INGREDIENT LIBRARY */

function renderIngredients() {

    ingredientLibrary.innerHTML = "";

    ingredients[currentCategory].forEach(item => {

        const button = document.createElement("button");
        button.className = "ingredient-card";

        const image = document.createElement("img");
        image.src = getIcon(item.id);
        image.alt = item.name;

        // 暂时隐藏图片
        image.onerror = function () {
            image.style.visibility = "hidden";
        };

        const label = document.createElement("span");
        label.textContent = item.name;

        button.append(image, label);

        const isSelected = selectedIngredients.some(
            ingredient => ingredient.id === item.id
        );

        button.classList.toggle("selected", isSelected);

        button.onclick = function () {

    if (item.variants && item.variants.length > 0) {

        renderVariants(item, currentCategory, button);

    } else {

        document.querySelector("#variant-library").innerHTML = "";

        toggleIngredient(item, currentCategory);

    }

};

        ingredientLibrary.appendChild(button);

    });

}


/* 10. ADD OR REMOVE INGREDIENTS */

function toggleIngredient(item, category) {

    const exists = selectedIngredients.some(
        ingredient => ingredient.id === item.id
    );

    if (exists) {

        selectedIngredients = selectedIngredients.filter(
            ingredient => ingredient.id !== item.id
        );

    } else {

        // choose one carb at a time
        if (category === "carbs") {

            selectedIngredients = selectedIngredients.filter(
                ingredient => ingredient.category !== "carbs"
            );

        }

        selectedIngredients.push({
            ...item,
            category: category
        });

    }

    updateWebsite();

}


/* 11. RENDER MY PLATE */


function renderPlate() {

    plate.innerHTML = "";

    selectedIngredients.forEach(item => {

        if (displayMode === "text") {

            const text = createPlateText(item);

            plate.appendChild(text);

        } else {

            const image = document.createElement("img");

            image.src = getPlateImage(item.id);
            image.alt = item.name;
            image.className = "plate-ingredient";
            image.style.zIndex = layerOrder[item.category];

            image.onerror = function () {

                const text = createPlateText(item);
                image.replaceWith(text);

            };

            plate.appendChild(image);

        }

    });

}

function createPlateText(item) {

    const text = document.createElement("span");

    text.className = "plate-placeholder";
    text.textContent = item.name;

    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * 28;

    const x = 50 + Math.cos(angle) * radius;
    const y = 50 + Math.sin(angle) * radius;

    const rotation = Math.random() * 60 - 30;
    const fontSize = Math.random() * 14 + 16;

    text.style.left = x + "%";
    text.style.top = y + "%";
    text.style.fontSize = fontSize + "px";

    text.style.transform =
        `translate(-50%, -50%) rotate(${rotation}deg)`;

    return text;

}


/* 12. RENDER SELECTED INGREDIENTS */

function renderSelectedList() {

    selectedList.innerHTML = "";

    selectedIngredients.forEach(item => {

        const button = document.createElement("button");

        button.textContent = item.name + " ×";

        button.onclick = function () {
            toggleIngredient(item, item.category);
        };

        selectedList.appendChild(button);

    });

}


/* 13. UPDATE WEBSITE */

function updateWebsite() {

    const availableCategories = getAvailableCategories();

    selectedIngredients = selectedIngredients.filter(
        item => availableCategories.includes(item.category)
    );

    if (!availableCategories.includes(currentCategory)) {
        currentCategory = "carbs";
    }

    renderCategories();
    renderIngredients();
    renderPlate();
    renderSelectedList();

    // Clear variant options
    document.querySelector("#variant-library").innerHTML = "";
}


/* 14. RESET PLATE */

document.querySelector("#reset").onclick = function () {

    selectedIngredients = [];
    currentCategory = "carbs";

    updateWebsite();

};


/*15. INITIALIZE */

updateWebsite();

/* =====================================
   MEAL LOG — SAVE DATA
   ===================================== */

let mealLogs = JSON.parse(
    localStorage.getItem("mealLogs") || "[]"
);

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

let selectedDate = getDateKey(new Date());

document.querySelector("#meal-date").value = selectedDate;

function saveMeal() {

    if (selectedIngredients.length === 0) {
        alert("Your plate is empty!");
        return;
    }

    const date = document.querySelector("#meal-date").value;
    const mealType = document.querySelector("#meal-type").value;

    if (!date) {
        alert("Please choose a date.");
        return;
    }

    const meal = {
        id: Date.now().toString(),
        date: date,
        mealType: mealType,
        ingredients: selectedIngredients.map(item => ({ ...item }))
    };

    mealLogs.push(meal);

    localStorage.setItem(
        "mealLogs",
        JSON.stringify(mealLogs)
    );

    selectedDate = date;

    const parts = date.split("-").map(Number);

    calendarDate = new Date(parts[0], parts[1] - 1, 1);

    renderCalendar();
    renderDailyMeals(selectedDate);

}

document.querySelector("#save-meal")
    .addEventListener("click", saveMeal);

/* =====================================
   MEAL LOG — CALENDAR
   ===================================== */

let calendarDate = new Date();

function renderCalendar() {

    const calendar = document.querySelector("#calendar");

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    calendar.innerHTML = "";

    document.querySelector("#calendar-month").textContent =
        calendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    // Weekday labels

    const weekdays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    weekdays.forEach(day => {

        const label = document.createElement("div");

        label.className = "weekday";
        label.textContent = day;

        calendar.appendChild(label);

    });

    // Empty cells before the first day

    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");
        calendar.appendChild(empty);

    }

    // Calendar days

    for (let day = 1; day <= totalDays; day++) {

        const date = getDateKey(new Date(year, month, day));

        const cell = document.createElement("button");

        cell.className = "calendar-day";

        const number = document.createElement("span");
        number.textContent = day;

        cell.appendChild(number);

        if (date === selectedDate) {
            cell.classList.add("selected");
        }

        // Find meals recorded on this date

        const meals = mealLogs.filter(
            meal => meal.date === date
        );

        meals.forEach(meal => {

            const dot = document.createElement("span");

            dot.className =
                "meal-dot " + meal.mealType.toLowerCase();

            cell.appendChild(dot);

        });

        cell.onclick = function () {

            selectedDate = date;

            renderCalendar();
            renderDailyMeals(date);

        };

        calendar.appendChild(cell);

    }

}

document.querySelector("#prev-month").onclick = function () {

    calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() - 1,
        1
    );

    renderCalendar();

};

document.querySelector("#next-month").onclick = function () {

    calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + 1,
        1
    );

    renderCalendar();

};

/* =====================================
   MEAL LOG — DAILY MEALS
   ===================================== */

function renderDailyMeals(date) {

    const container = document.querySelector("#daily-meals");

    container.innerHTML = "";

    document.querySelector("#log-date").textContent = date;

    const meals = mealLogs.filter(
        meal => meal.date === date
    );

    if (meals.length === 0) {

        container.textContent = "No meals recorded.";
        return;

    }

    meals.forEach(meal => {

        const card = document.createElement("div");
        card.className = "meal-card";

        const title = document.createElement("h3");
        title.textContent = meal.mealType;

        const miniPlate = document.createElement("div");
        miniPlate.className = "mini-plate";

       
        meal.ingredients.forEach(item => {

    if (displayMode === "text") {

        const text = createPlateText(item);

        text.style.fontSize = "10px";

        miniPlate.appendChild(text);

    } else {

        const image = document.createElement("img");

        image.src = getPlateImage(item.id);
        image.alt = item.name;
        image.className = "mini-ingredient";
        image.style.zIndex = layerOrder[item.category];

        image.onerror = function () {

            const text = createPlateText(item);
            text.style.fontSize = "10px";

            image.replaceWith(text);

        };

        miniPlate.appendChild(image);

    }

});

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function () {

            mealLogs = mealLogs.filter(
                entry => entry.id !== meal.id
            );

            localStorage.setItem(
                "mealLogs",
                JSON.stringify(mealLogs)
            );

            renderCalendar();
            renderDailyMeals(date);

        };

        card.append(title, miniPlate, deleteButton);

        container.appendChild(card);

    });

}


/* INITIALIZE MEAL LOG */

renderCalendar();
renderDailyMeals(selectedDate);

/* DISPLAY MODE SWITCH */

function setDisplayMode(mode) {

    displayMode = mode;

    localStorage.setItem("displayMode", mode);

    document.body.dataset.mode = mode;

    document.querySelector("#text-mode")
        .classList.toggle("active", mode === "text");

    document.querySelector("#icon-mode")
        .classList.toggle("active", mode === "icons");

    renderPlate();
    renderDailyMeals(selectedDate);

}

document.querySelector("#text-mode").onclick = function () {
    setDisplayMode("text");
};

document.querySelector("#icon-mode").onclick = function () {
    setDisplayMode("icons");
};

setDisplayMode(displayMode);
