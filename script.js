/* 00. STORAGE AND DISPLAY MODE */
function readStored(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveStored(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function newId(prefix) {
    return prefix + "-" + (
        globalThis.crypto?.randomUUID?.() ||
        Date.now() + "-" + Math.random().toString(36).slice(2)
    );
}

let displayMode =
    localStorage.getItem("displayMode") === "icons"
    ? "icons"
    : "text";

let customIngredients = readStored("customIngredients", []);
let ingredientEdits = readStored("ingredientEdits", {});

/* 01. IMAGE SETTINGS */
const iconFolder = "assets/icons/";
const ingredientFolder = "assets/ingredients/";
const imageFormat = ".png";

/* 02. INGREDIENT DATA */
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
                { id: "rigatoni", name: "Rigatoni" }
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


/* 03. LAYER ORDER */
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

/* 05. WEBSITE STATE */

let selectedIngredients = [];
let currentCategory = "carbs";

const categoryBar =
    document.querySelector("#categories");

const ingredientLibrary =
    document.querySelector("#ingredient-library");

const variantLibrary =
    document.querySelector("#variant-library");

const plate =
    document.querySelector("#plate");

const selectedList =
    document.querySelector("#selected-list");


/* 06. IMAGE PATHS */

function getIcon(id) {

    const edit = ingredientEdits[id];

    const custom = customIngredients.find(
        item => item.id === id
    );

    return edit?.icon
        || custom?.icon
        || iconFolder + id + imageFormat;

}

function getPlateImage(id) {

    const edit = ingredientEdits[id];

    const custom = customIngredients.find(
        item => item.id === id
    );

    return edit?.plateImage
        || custom?.plateImage
        || edit?.icon
        || custom?.icon
        || ingredientFolder + id + imageFormat;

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

    if (
        carbType === "rice" ||
        carb.id === "multigrain-rice"
    ) {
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

            variantLibrary.innerHTML = "";

        };

        categoryBar.appendChild(button);

    });

}


/* 09. INGREDIENT BUTTONS */

function makeIngredientButton(item) {

    const button = document.createElement("button");

    button.className = "ingredient-card";


    // Only create images in Icon Mode

    if (displayMode === "icons") {

        const image = document.createElement("img");

        image.alt = "";

        image.onerror = function () {
            image.remove();
        };

        image.src = getIcon(item.id);

        button.appendChild(image);

    }


    // Always display ingredient name

    const label = document.createElement("span");

    label.textContent = item.name;

    button.appendChild(label);


    // Selected state

    const isSelected = selectedIngredients.some(
        ingredient =>
            ingredient.id === item.id ||
            ingredient.parentId === item.id
    );

    button.classList.toggle("selected", isSelected);

    return button;

}


/* 10. VARIANTS */

function visibleVariants(item) {

    return (item.variants || []).filter(
        variant => !ingredientEdits[variant.id]?.deleted
    );

}

function renderVariants(item, category, parentButton) {

    const wrapper =
        document.querySelector(".library-wrapper");

    variantLibrary.innerHTML = "";


    // Position variants below the parent ingredient

    const buttonRect =
        parentButton.getBoundingClientRect();

    const wrapperRect =
        wrapper.getBoundingClientRect();

    variantLibrary.style.left =
        (buttonRect.left - wrapperRect.left) + "px";

    variantLibrary.style.top =
        (buttonRect.bottom - wrapperRect.top + 8) + "px";


    // Generate variant buttons

    visibleVariants(item).forEach(variant => {

        const button = makeIngredientButton(variant);

        button.onclick = function () {

            toggleIngredient({

                id: variant.id,
                name: variant.name,
                parentId: item.id

            }, category);

            variantLibrary.innerHTML = "";

        };

        variantLibrary.appendChild(button);

    });

}


/* 11. RENDER INGREDIENT LIBRARY */

function renderIngredients() {

    ingredientLibrary.innerHTML = "";

    ingredients[currentCategory].forEach(item => {

        // Skip deleted ingredients

        if (ingredientEdits[item.id]?.deleted) {
            return;
        }

        const button = makeIngredientButton(item);

        button.onclick = function () {

            if (visibleVariants(item).length > 0) {

                renderVariants(
                    item,
                    currentCategory,
                    button
                );

            } else {

                variantLibrary.innerHTML = "";

                toggleIngredient(item, currentCategory);

            }

        };

        ingredientLibrary.appendChild(button);

    });

}


/* 12. ADD OR REMOVE INGREDIENTS */

function toggleIngredient(item, category) {

    const exists = selectedIngredients.some(
        ingredient => ingredient.id === item.id
    );

    if (exists) {

        selectedIngredients = selectedIngredients.filter(
            ingredient => ingredient.id !== item.id
        );

    } else {


        // Only one main carb at a time

        if (category === "carbs") {

            selectedIngredients = selectedIngredients.filter(
                ingredient => ingredient.category !== "carbs"
            );

        }


        // Store ingredient data

        const selected = {
            id: item.id,
            name: item.name,
            category: category
        };

        if (item.parentId) {
            selected.parentId = item.parentId;
        }

        selectedIngredients.push(selected);

    }

    updateWebsite();

}


/* 13. CREATE SCATTERED TEXT */

function createPlateText(item, isMini = false) {

    const text = document.createElement("span");

    text.className = "plate-placeholder";
    text.textContent = item.name;


    // Random position inside the plate

    const angle = Math.random() * Math.PI * 2;

    const radius = Math.sqrt(Math.random()) * 28;

    const x = 50 + Math.cos(angle) * radius;

    const y = 50 + Math.sin(angle) * radius;


    // Random rotation

    const rotation = Math.random() * 60 - 30;


    // Random font size

    const fontSize = isMini
        ? 10
        : Math.random() * 14 + 16;


    text.style.left = x + "%";

    text.style.top = y + "%";

    text.style.fontSize = fontSize + "px";

    text.style.transform =
        `translate(-50%, -50%) rotate(${rotation}deg)`;

    return text;

}


/* 14. RENDER PLATE INGREDIENT */

function renderPlateIngredient(item, container, isMini = false) {


    // TEXT MODE

    if (displayMode === "text") {

        const text = createPlateText(item, isMini);

        container.appendChild(text);

        return;

    }


    // ICON MODE

    const image = document.createElement("img");

    image.alt = item.name;

    image.className = isMini
        ? "mini-ingredient"
        : "plate-ingredient";

    image.style.zIndex =
        layerOrder[item.category] || 40;


    // Use text if image is unavailable

    image.onerror = function () {

        const text = createPlateText(item, isMini);

        image.replaceWith(text);

    };

    image.src = getPlateImage(item.id);

    container.appendChild(image);

}


/* 15. RENDER MY PLATE */

function renderPlate() {

    plate.innerHTML = "";

    selectedIngredients.forEach(item => {

        renderPlateIngredient(item, plate);

    });

}


/* 16. RENDER SELECTED INGREDIENTS */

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


/* 17. UPDATE WEBSITE */

function updateWebsite() {

    const availableCategories =
        getAvailableCategories();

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

    variantLibrary.innerHTML = "";

}


/* 18. RESET PLATE */

document.querySelector("#reset").onclick = function () {

    selectedIngredients = [];

    currentCategory = "carbs";

    updateWebsite();

};


/* 19. MEAL LOG — STORAGE */

let mealLogs = readStored("mealLogs", []);


function getDateKey(date) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


let selectedDate = getDateKey(new Date());

let calendarDate = new Date();

document.querySelector("#meal-date").value = selectedDate;


/* 20. SAVE MEAL */

function saveMeal() {

    if (selectedIngredients.length === 0) {

        alert("Your plate is empty!");

        return;

    }

    const date =
        document.querySelector("#meal-date").value;

    const mealType =
        document.querySelector("#meal-type").value;

    if (!date) {

        alert("Please choose a date.");

        return;

    }

    const meal = {

        id: newId("meal"),

        date: date,

        mealType: mealType,

        ingredients: selectedIngredients.map(
            item => ({ ...item })
        )

    };

    const next = [...mealLogs, meal];

    try {

        saveStored("mealLogs", next);

    } catch (error) {

        alert("Could not save meal: " + error.message);

        return;

    }

    mealLogs = next;

    selectedDate = date;

    const parts = date.split("-").map(Number);

    calendarDate = new Date(
        parts[0],
        parts[1] - 1,
        1
    );

    renderCalendar();

    renderDailyMeals(selectedDate);

}

document.querySelector("#save-meal")
    .addEventListener("click", saveMeal);


/* 21. RENDER CALENDAR */

function renderCalendar() {

    const calendar =
        document.querySelector("#calendar");

    const year = calendarDate.getFullYear();

    const month = calendarDate.getMonth();

    const firstDay =
        new Date(year, month, 1).getDay();

    const totalDays =
        new Date(year, month + 1, 0).getDate();

    calendar.innerHTML = "";


    // Month title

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


    // Empty cells

    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");

        calendar.appendChild(empty);

    }


    // Calendar dates

    for (let day = 1; day <= totalDays; day++) {

        const date = getDateKey(
            new Date(year, month, day)
        );

        const cell = document.createElement("button");

        cell.className = "calendar-day";

        const number = document.createElement("span");

        number.textContent = day;

        cell.appendChild(number);

        if (date === selectedDate) {

            cell.classList.add("selected");

        }


        // Find meals on this date

        const meals = mealLogs.filter(
            meal => meal.date === date
        );


        // Meal dots

        meals.forEach(meal => {

            const dot = document.createElement("span");

            dot.className =
                "meal-dot " + meal.mealType.toLowerCase();

            cell.appendChild(dot);

        });


        // Select date

        cell.onclick = function () {

            selectedDate = date;

            renderCalendar();

            renderDailyMeals(date);

        };

        calendar.appendChild(cell);

    }

}


/* 22. SWITCH CALENDAR MONTH */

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


/* 23. RENDER DAILY MEALS */

function renderDailyMeals(date) {

    const container =
        document.querySelector("#daily-meals");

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


        // Meal type

        const title = document.createElement("h3");

        title.textContent = meal.mealType;


        // Mini plate

        const miniPlate = document.createElement("div");

        miniPlate.className = "mini-plate";


        // Render text or icons

        meal.ingredients.forEach(item => {

            renderPlateIngredient(
                item,
                miniPlate,
                true
            );

        });


        // Delete meal

        const deleteButton =
            document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function () {

            const next = mealLogs.filter(
                entry => entry.id !== meal.id
            );

            try {

                saveStored("mealLogs", next);

            } catch (error) {

                alert(error.message);

                return;

            }

            mealLogs = next;

            renderCalendar();

            renderDailyMeals(date);

        };

        card.append(
            title,
            miniPlate,
            deleteButton
        );

        container.appendChild(card);

    });

}


/* 24. DISPLAY MODE SWITCH */

function setDisplayMode(mode) {

    displayMode = mode;

    localStorage.setItem("displayMode", mode);

    document.body.dataset.mode = mode;

    document.querySelector("#text-mode")
        .classList.toggle("active", mode === "text");

    document.querySelector("#icon-mode")
        .classList.toggle("active", mode === "icons");


    // Update all food displays

    renderIngredients();

    variantLibrary.innerHTML = "";

    renderPlate();

    renderDailyMeals(selectedDate);

}


document.querySelector("#text-mode").onclick = function () {

    setDisplayMode("text");

};


document.querySelector("#icon-mode").onclick = function () {

    setDisplayMode("icons");

};


/* 25. CUSTOM INGREDIENTS — RESTORE DATA */

function applyIngredientEdits(items) {

    items.forEach(item => {

        const edit = ingredientEdits[item.id];

        if (edit?.name !== undefined) {

            item.name = edit.name;

        }

        if (edit?.variants !== undefined) {

            item.variants = edit.variants.map(
                variant => ({ ...variant })
            );

        }

        if (item.variants) {

            applyIngredientEdits(item.variants);

        }

    });

}


function loadCustomIngredients() {

    customIngredients.forEach(item => {

        if (ingredients[item.category]) {

            const exists = ingredients[item.category].some(
                ingredient => ingredient.id === item.id
            );

            if (!exists) {

                ingredients[item.category].push({
                    ...item
                });

            }

        }

    });

}


loadCustomIngredients();

Object.values(ingredients).forEach(items => {

    applyIngredientEdits(items);

});


/* 26. UPLOAD IMAGE */

function readImage(file) {

    return new Promise((resolve, reject) => {

        if (!file) {

            resolve(null);

            return;

        }

        if (!file.type.startsWith("image/")) {

            reject(
                new Error("Please upload an image.")
            );

            return;

        }


        // Maximum 500 KB per image

        if (file.size > 500 * 1024) {

            reject(
                new Error(
                    "Please use an image smaller than 500 KB."
                )
            );

            return;

        }

        const reader = new FileReader();

        reader.onload = function () {

            resolve(reader.result);

        };

        reader.onerror = function () {

            reject(
                new Error("Could not read image.")
            );

        };

        reader.readAsDataURL(file);

    });

}


/* 27. INGREDIENT DIALOG ELEMENTS */

const ingredientDialog =
    document.querySelector("#ingredient-dialog");

const newCategory =
    document.querySelector("#new-category");

const manageDialog =
    document.querySelector("#manage-dialog");

const manageCategory =
    document.querySelector("#manage-category");

const manageList =
    document.querySelector("#manage-list");


/* 28. CREATE CATEGORY OPTIONS */

function fillCategoryOptions(select) {

    select.innerHTML = "";

    Object.entries(categoryLabels).forEach(
        ([id, name]) => {

            const option =
                document.createElement("option");

            option.value = id;

            option.textContent = name;

            select.appendChild(option);

        }
    );

}


/* 29. ADD INGREDIENT */

if (ingredientDialog && newCategory) {

    fillCategoryOptions(newCategory);


    // Open dialog

    document.querySelector("#add-ingredient").onclick =
        function () {

            newCategory.value = currentCategory;

            ingredientDialog.showModal();

        };


    // Cancel

    document.querySelector("#cancel-ingredient").onclick =
        function () {

            ingredientDialog.close();

        };


    // Save new ingredient

    document.querySelector("#save-ingredient").onclick =
        async function () {

            const nameInput =
                document.querySelector("#new-name");

            const iconInput =
                document.querySelector("#new-icon");

            const plateInput =
                document.querySelector("#new-plate-image");

            const name = nameInput.value.trim();

            const category = newCategory.value;

            if (!name) {

                alert("Please enter an ingredient name.");

                return;

            }

            this.disabled = true;

            try {

                const icon = await readImage(
                    iconInput.files[0]
                );

                const plateImage = await readImage(
                    plateInput.files[0]
                );

                const item = {

                    id: newId("custom"),

                    name: name,

                    category: category,

                    icon: icon,

                    plateImage: plateImage

                };


                // Save data

                const next = [
                    ...customIngredients,
                    item
                ];

                saveStored(
                    "customIngredients",
                    next
                );

                customIngredients = next;


                // Add to ingredient library

                ingredients[category].push({
                    ...item
                });


                // Reset inputs

                nameInput.value = "";

                iconInput.value = "";

                plateInput.value = "";


                // Close dialog

                ingredientDialog.close();


                // Switch to ingredient category

                if (
                    getAvailableCategories().includes(category)
                ) {

                    currentCategory = category;

                } else {

                    alert(
                        "Ingredient saved. Choose its matching carb to see this category."
                    );

                }

                updateWebsite();

            } catch (error) {

                alert(
                    "Could not save ingredient: " +
                    error.message
                );

            } finally {

                this.disabled = false;

            }

        };

}


/* 30. SAVE INGREDIENT EDITS */

function saveIngredientEdit(id, changes) {

    const next = {

        ...ingredientEdits,

        [id]: {

            ...ingredientEdits[id],

            ...changes

        }

    };

    saveStored("ingredientEdits", next);

    ingredientEdits = next;

}


/* 31. INGREDIENT MANAGER HELPERS */

function makeInput(type, value = "") {

    const input = document.createElement("input");

    input.type = type;

    if (type === "file") {

        input.accept = "image/*";

    } else {

        input.value = value;

    }

    return input;

}


function makeButton(label, handler) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = label;

    button.onclick = handler;

    return button;

}


function labeledInput(label, input) {

    const element = document.createElement("label");

    element.textContent = label;

    element.appendChild(input);

    return element;

}


function refreshAfterEdit() {

    updateWebsite();

    renderDailyMeals(selectedDate);

    renderManager();

}


/* 32. CREATE INGREDIENT EDITOR */

function createIngredientEditor(item, isVariant = false) {

    const card = document.createElement("div");

    card.className = "manage-item";


    // Preview — Icon Mode only

    if (displayMode === "icons") {

        const image = document.createElement("img");

        image.className = "manage-preview";

        image.alt = "";

        image.onerror = function () {

            image.remove();

        };

        image.src = getIcon(item.id);

        card.appendChild(image);

    }


    // Edit ingredient name

    const nameInput = makeInput(
        "text",
        item.name
    );


    // Upload replacement images

    const iconInput = makeInput("file");

    const plateInput = makeInput("file");


    // Save changes

    const saveButton = makeButton(
        "Save Changes",

        async function () {

            const name = nameInput.value.trim();

            if (!name) {

                alert("Please enter a name.");

                return;

            }

            this.disabled = true;

            try {

                const changes = {
                    name: name
                };

                if (iconInput.files[0]) {

                    changes.icon = await readImage(
                        iconInput.files[0]
                    );

                }

                if (plateInput.files[0]) {

                    changes.plateImage = await readImage(
                        plateInput.files[0]
                    );

                }


                // Store changes

                saveIngredientEdit(
                    item.id,
                    changes
                );

                item.name = name;


                // Update current plate

                selectedIngredients.forEach(selected => {

                    if (selected.id === item.id) {

                        selected.name = name;

                    }

                });

                refreshAfterEdit();

            } catch (error) {

                alert(error.message);

            } finally {

                this.disabled = false;

            }

        }
    );


    // Delete ingredient

    const deleteButton = makeButton(

        "Delete",

        function () {

            if (!confirm("Delete " + item.name + "?")) {

                return;

            }

            try {

                saveIngredientEdit(item.id, {

                    deleted: true

                });


                // Remove from current plate

                selectedIngredients =
                    selectedIngredients.filter(
                        selected =>
                            selected.id !== item.id &&
                            selected.parentId !== item.id
                    );

                refreshAfterEdit();

            } catch (error) {

                alert(error.message);

            }

        }

    );

    deleteButton.className = "delete-ingredient";


    // Add editor controls

    card.append(

        labeledInput(
            "Ingredient Name",
            nameInput
        ),

        labeledInput(
            "Replace Icon",
            iconInput
        ),

        labeledInput(
            "Replace Plate Image",
            plateInput
        ),

        saveButton,

        deleteButton

    );


    /* VARIANT EDITOR */

    if (!isVariant) {

        const variants =
            document.createElement("div");

        variants.className = "manage-variants";


        const title = document.createElement("h4");

        title.textContent = "Variants";

        variants.appendChild(title);


        // Existing variants

        visibleVariants(item).forEach(variant => {

            variants.appendChild(

                createIngredientEditor(
                    variant,
                    true
                )

            );

        });


        // New variant input

        const variantInput = makeInput("text");

        variantInput.placeholder = "New variant name";


        // Add variant

        const addVariantButton = makeButton(

            "+ Add Variant",

            function () {

                const name = variantInput.value.trim();

                if (!name) {

                    alert("Please enter a variant name.");

                    return;

                }

                const newVariant = {

                    id: newId("variant"),

                    name: name

                };

                const next = [

                    ...(item.variants || []),

                    newVariant

                ];

                try {

                    saveIngredientEdit(item.id, {

                        variants: next.map(variant => ({

                            id: variant.id,

                            name: variant.name

                        }))

                    });

                    item.variants = next;


                    // Remove parent from current plate

                    selectedIngredients =
                        selectedIngredients.filter(
                            selected =>
                                selected.id !== item.id
                        );

                    refreshAfterEdit();

                } catch (error) {

                    alert(error.message);

                }

            }

        );

        variants.append(

            variantInput,

            addVariantButton

        );

        card.appendChild(variants);

    }

    return card;

}


/* 33. RENDER INGREDIENT MANAGER */

function renderManager() {

    if (!manageList || !manageCategory) {

        return;

    }

    manageList.innerHTML = "";

    const category = manageCategory.value;

    (ingredients[category] || []).forEach(item => {

        if (!ingredientEdits[item.id]?.deleted) {

            manageList.appendChild(

                createIngredientEditor(item)

            );

        }

    });

}


/* 34. MANAGE INGREDIENTS DIALOG */

if (manageDialog && manageCategory) {

    fillCategoryOptions(manageCategory);


    // Open manager

    document.querySelector("#manage-ingredients").onclick =
        function () {

            manageCategory.value = currentCategory;

            renderManager();

            manageDialog.showModal();

        };


    // Change category

    manageCategory.onchange = renderManager;


    // Close manager

    document.querySelector("#close-manager").onclick =
        function () {

            manageDialog.close();

        };

}


/* 35. INITIALIZE WEBSITE */

updateWebsite();

renderCalendar();

setDisplayMode(displayMode);
