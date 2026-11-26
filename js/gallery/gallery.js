// GET HTML ELEMENTS

const uploadInput = document.getElementById("gallery-upload");
const galleryGrid = document.getElementById("gallery-grid");
const emptyMessage = document.getElementById("gallery-empty");

// PHOTO CAPTION ELEMENTS
const photoCaption = document.getElementById("photo-caption");
const captionDisplay = document.getElementById("caption-display");
const editCaptionButton = document.getElementById("edit-caption");
const captionEditor = document.getElementById("caption-editor");
const savePhotoCaptionButton = document.getElementById("save-photo-caption");
const lightbox = document.getElementById("gallery-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const closeButton = document.getElementById("lightbox-close");

const previousButton = document.getElementById("previous-image");
const nextButton = document.getElementById("next-image");
const counter = document.getElementById("lightbox-counter");

// CATEGORY MANAGEMENT ELEMENTS
const categoryDialog = document.getElementById("category-dialog");
const manageCategoriesButton = document.getElementById("manage-categories");
const closeCategoryButton = document.getElementById("category-dialog-close");
const categoryForm = document.getElementById("category-form");
const categoryNameInput = document.getElementById("category-name");
const categoryList = document.getElementById("category-list");
const categoryFilters = document.getElementById("category-filters");

let galleryCategories = [];
let activeCategory = "all";

// PHOTO CATEGORY MANAGER ELEMENTS
const photoCategoryDialog = document.getElementById("photo-category-dialog");
const photoCategoryClose = document.getElementById("photo-category-close");
const photoCategoryOptions = document.getElementById("photo-category-options");
const savePhotoCategoriesButton = document.getElementById(
  "save-photo-categories",
);

let selectedPhoto = null;

// STORE GALLERY IMAGES

let galleryImages = [];
let currentImageIndex = 0;
// GALLERY DATABASE

const DB_NAME = "EbukaPersonalGallery";
const DB_VERSION = 3;
const STORE_NAME = "photos";
const CATEGORY_STORE_NAME = "categories";

// OPEN DATABASE
function openGalleryDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = function (event) {
      const db = event.target.result;

      // Keep the existing photo store
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }

      // Create the category store
      if (!db.objectStoreNames.contains(CATEGORY_STORE_NAME)) {
        db.createObjectStore(CATEGORY_STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = function () {
      resolve(request.result);
    };

    request.onerror = function () {
      reject(request.error);
    };
  });
}
// SAVE PHOTO TO DATABASE

async function savePhoto(photo) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");

    const store = transaction.objectStore(STORE_NAME);

    store.add(photo);

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };
  });
}

// GET ALL SAVED PHOTOS

async function getSavedPhotos() {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");

    const store = transaction.objectStore(STORE_NAME);

    const request = store.getAll();

    request.onsuccess = function () {
      resolve(request.result);
    };

    request.onerror = function () {
      reject(request.error);
    };

    transaction.oncomplete = function () {
      db.close();
    };
  });
}

// DELETE PHOTO FROM DATABASE

async function deleteSavedPhoto(id) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");

    const store = transaction.objectStore(STORE_NAME);

    store.delete(id);

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };
  });
}

// UPDATE PHOTO CATEGORIES
function updatePhotoCategories(photoId, categories) {
  return openGalleryDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(photoId);

      request.onsuccess = function () {
        const photo = request.result;

        if (!photo) {
          transaction.abort();
          return;
        }

        photo.categories = categories;
        store.put(photo);
      };

      transaction.oncomplete = function () {
        db.close();
        resolve();
      };

      transaction.onabort = function () {
        db.close();
        reject(transaction.error || new Error("Photo not found."));
      };

      transaction.onerror = function () {
        db.close();
        reject(transaction.error);
      };
    });
  });
}

// UPDATE PHOTO CAPTION
async function updatePhotoCaption(photoId, caption) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(photoId);

    request.onsuccess = function () {
      const photo = request.result;

      if (!photo) {
        transaction.abort();
        return;
      }

      photo.caption = caption;
      store.put(photo);
    };

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };

    transaction.onabort = function () {
      db.close();
      reject(transaction.error || new Error("Photo not found."));
    };
  });
}

// SAVE A NEW CATEGORY
async function saveCategory(category) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CATEGORY_STORE_NAME, "readwrite");

    const store = transaction.objectStore(CATEGORY_STORE_NAME);
    store.add(category);

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };
  });
}

// RENAME AN EXISTING CATEGORY
async function renameCategory(categoryId, newName) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CATEGORY_STORE_NAME, "readwrite");

    const store = transaction.objectStore(CATEGORY_STORE_NAME);
    const request = store.get(categoryId);

    request.onsuccess = function () {
      const category = request.result;

      if (!category) {
        transaction.abort();
        return;
      }

      category.name = newName.trim();
      store.put(category);
    };

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };

    transaction.onabort = function () {
      db.close();
      reject(transaction.error || new Error("Category not found."));
    };
  });
}

// DELETE AN EXISTING CATEGORY
async function deleteCategory(categoryId) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [CATEGORY_STORE_NAME, STORE_NAME],
      "readwrite",
    );

    const categoryStore = transaction.objectStore(CATEGORY_STORE_NAME);
    const photoStore = transaction.objectStore(STORE_NAME);

    categoryStore.delete(categoryId);

    const photoRequest = photoStore.getAll();

    photoRequest.onsuccess = function () {
      photoRequest.result.forEach((photo) => {
        photo.categories = (photo.categories || []).filter(
          (id) => id !== categoryId,
        );

        photoStore.put(photo);
      });
    };

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };
  });
}

// GET ALL CATEGORIES
async function getSavedCategories() {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CATEGORY_STORE_NAME, "readonly");

    const store = transaction.objectStore(CATEGORY_STORE_NAME);
    const request = store.getAll();

    request.onsuccess = function () {
      resolve(request.result);
    };

    request.onerror = function () {
      reject(request.error);
    };

    transaction.oncomplete = function () {
      db.close();
    };
  });
}

// DELETE A CATEGORY
async function deleteSavedCategory(id) {
  const db = await openGalleryDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CATEGORY_STORE_NAME, "readwrite");

    const store = transaction.objectStore(CATEGORY_STORE_NAME);
    store.delete(id);

    transaction.oncomplete = function () {
      db.close();
      resolve();
    };

    transaction.onerror = function () {
      db.close();
      reject(transaction.error);
    };
  });
}
// LOAD SAVED PHOTOS INTO GALLERY

async function loadGallery() {
  try {
    // Release old temporary image URLs
    galleryImages.forEach((image) => {
      URL.revokeObjectURL(image.url);
    });

    const savedPhotos = await getSavedPhotos();

    galleryImages = savedPhotos.map((photo) => ({
      ...photo,
      url: URL.createObjectURL(photo.image),
    }));

    displayGallery();
  } catch (error) {
    console.error("Could not load gallery:", error);
  }
}

// DISPLAY GALLERY

function displayGallery() {
  galleryGrid.querySelectorAll(".gallery-item").forEach((item) => {
    item.remove();
  });

  const filteredImages =
    activeCategory === "all"
      ? galleryImages
      : galleryImages.filter((image) =>
          (image.categories || []).includes(activeCategory),
        );

  if (filteredImages.length === 0) {
    emptyMessage.style.display = "flex";

    if (galleryImages.length === 0) {
      emptyMessage.querySelector("h3").textContent =
        "Your visual world starts here.";

      emptyMessage.querySelector("p").textContent =
        "Upload your favourite photographs and let people see life beyond your work.";
    } else {
      emptyMessage.querySelector("h3").textContent = "Nothing here just yet.";

      emptyMessage.querySelector("p").textContent =
        "This category doesn't have any photos. Organize some photos into it to see them here.";
    }

    return;
  }

  emptyMessage.style.display = "none";

  filteredImages.forEach((image) => {
    const galleryItem = document.createElement("div");
    galleryItem.classList.add("gallery-item");

    const photo = document.createElement("img");
    photo.src = image.url;
    photo.alt = image.name;

    // PHOTO CAPTION OVERLAY
    const captionOverlay = document.createElement("div");
    captionOverlay.classList.add("gallery-caption");

    captionOverlay.textContent = image.caption || "";

    if (image.caption) {
      captionOverlay.classList.add("has-caption");
    }

    // DELETE BUTTON
    const deleteButton = document.createElement("button");
    deleteButton.classList.add("delete-photo");
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", "Delete photo");

    deleteButton.addEventListener("click", async function (event) {
      event.stopPropagation();

      const confirmDelete = confirm(
        "Are you sure you want to delete this photo?",
      );

      if (!confirmDelete) return;

      try {
        await deleteSavedPhoto(image.id);
        await loadGallery();
      } catch (error) {
        console.error("Could not delete photo:", error);
        alert("Could not delete this photo. Please try again.");
      }
    });

    // ORGANIZE BUTTON
    const organizeButton = document.createElement("button");
    organizeButton.classList.add("organize-photo");
    organizeButton.textContent = "Organize";

    organizeButton.addEventListener("click", function (event) {
      event.stopPropagation();
      openPhotoCategoryManager(image);
    });

    galleryItem.appendChild(photo);
    galleryItem.appendChild(captionOverlay);
    galleryItem.appendChild(organizeButton);
    galleryItem.appendChild(deleteButton);

    galleryItem.addEventListener("click", function () {
      const originalIndex = galleryImages.indexOf(image);
      openLightbox(originalIndex);
    });

    galleryGrid.appendChild(galleryItem);
  });
}

function openPhotoCategoryManager(image) {
  selectedPhoto = image;

  photoCategoryOptions.innerHTML = "";

  if (galleryCategories.length === 0) {
    photoCategoryOptions.innerHTML = `
            <p class="category-empty">
                Create a category first before organizing photos.
            </p>
        `;

    savePhotoCategoriesButton.disabled = true;
    photoCategoryDialog.showModal();
    return;
  }

  savePhotoCategoriesButton.disabled = false;

  galleryCategories.forEach((category) => {
    const label = document.createElement("label");
    label.classList.add("photo-category-option");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = category.id;

    checkbox.checked = (image.categories || []).includes(category.id);

    const categoryName = document.createElement("span");
    categoryName.textContent = category.name;

    label.appendChild(checkbox);
    label.appendChild(categoryName);

    photoCategoryOptions.appendChild(label);
  });

  photoCategoryDialog.showModal();
}

// UPLOAD PHOTOS

uploadInput.addEventListener("change", async function () {
  const files = Array.from(uploadInput.files);

  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      continue;
    }

    const photo = {
      id: crypto.randomUUID(),
      name: file.name,
      image: file,
      caption: "",
      categories: [],
      dateAdded: new Date().toISOString(),
    };

    try {
      await savePhoto(photo);
    } catch (error) {
      console.error("Could not save photo:", error);

      alert("One of your photos could not be saved.");
    }
  }

  await loadGallery();

  uploadInput.value = "";
});

// OPEN LIGHTBOX

function openLightbox(index) {
  currentImageIndex = index;

  updateLightbox();

  lightbox.showModal();
}

// UPDATE LIGHTBOX

function updateLightbox() {
  const image = galleryImages[currentImageIndex];

  if (!image) return;

  lightboxImage.src = image.url;
  lightboxImage.alt = image.name;
  counter.textContent = `${currentImageIndex + 1} / ${galleryImages.length}`;

  photoCaption.value = image.caption || "";
  captionDisplay.textContent = image.caption || "";
  captionEditor.hidden = true;
}

// NEXT IMAGE

nextButton.addEventListener("click", function () {
  currentImageIndex = (currentImageIndex + 1) % galleryImages.length;

  updateLightbox();
});

// PREVIOUS IMAGE

previousButton.addEventListener("click", function () {
  currentImageIndex =
    (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;

  updateLightbox();
});

// DELETE BUTTON CSS IS ADDED SEPARATELY

// CLOSE LIGHTBOX

closeButton.addEventListener("click", function () {
  lightbox.close();
});

// CLOSE WHEN CLICKING OUTSIDE

lightbox.addEventListener("click", function (event) {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

savePhotoCaptionButton.addEventListener("click", async function () {
  const image = galleryImages[currentImageIndex];

  if (!image) {
    return;
  }

  const caption = photoCaption.value.trim();

  try {
    await updatePhotoCaption(image.id, caption);

    image.caption = caption;

    captionDisplay.textContent = caption;
    captionEditor.hidden = true;

    savePhotoCaptionButton.textContent = "Saved!";

    setTimeout(() => {
      savePhotoCaptionButton.textContent = "Save Caption";
    }, 1500);
  } catch (error) {
    console.error("Error saving caption:", error);
    alert("Could not save caption. Please try again.");
  }
});

// KEYBOARD NAVIGATION

document.addEventListener("keydown", function (event) {
  if (!lightbox.open) {
    return;
  }

  if (event.key === "ArrowRight" && galleryImages.length > 0) {
    currentImageIndex = (currentImageIndex + 1) % galleryImages.length;

    updateLightbox();
  }

  if (event.key === "ArrowLeft" && galleryImages.length > 0) {
    currentImageIndex =
      (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;

    updateLightbox();
  }
});

// OPEN CATEGORY MANAGER
manageCategoriesButton.addEventListener("click", function () {
  categoryDialog.showModal();
});

// CLOSE CATEGORY MANAGER
closeCategoryButton.addEventListener("click", function () {
  categoryDialog.close();
});

// DISPLAY SAVED CATEGORIES
async function loadCategories() {
  try {
    galleryCategories = await getSavedCategories();

    categoryList.innerHTML = "";

    if (galleryCategories.length === 0) {
      categoryList.innerHTML = `
                <p class="category-empty">
                    You haven't created any categories yet.
                </p>
            `;

      displayCategoryFilters();
      return;
    }

    galleryCategories.forEach((category) => {
      const item = document.createElement("div");
      item.classList.add("category-list-item");

      const name = document.createElement("span");
      name.textContent = category.name;

      const actions = document.createElement("div");
      actions.classList.add("category-actions");

      const renameButton = document.createElement("button");
      renameButton.textContent = "Rename";
      renameButton.classList.add("rename-category");

      renameButton.addEventListener("click", async function () {
        const newName = prompt("Enter the new category name:", category.name);

        if (!newName || !newName.trim()) return;

        try {
          await renameCategory(category.id, newName);
          await loadCategories();
        } catch (error) {
          console.error("Could not rename category:", error);
          alert("Could not rename this category.");
        }
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.classList.add("delete-category");

      deleteButton.addEventListener("click", async function () {
        const confirmed = confirm(
          `Delete "${category.name}"? Photos will not be deleted.`,
        );

        if (!confirmed) return;

        try {
          await deleteCategory(category.id);

          if (activeCategory === category.id) {
            activeCategory = "all";
          }

          await loadCategories();
          await loadGallery();
        } catch (error) {
          console.error("Could not delete category:", error);
          alert("Could not delete this category.");
        }
      });

      actions.appendChild(renameButton);
      actions.appendChild(deleteButton);

      item.appendChild(name);
      item.appendChild(actions);

      categoryList.appendChild(item);
    });

    displayCategoryFilters();
  } catch (error) {
    console.error("Could not load categories:", error);
  }
}

// DISPLAY CATEGORY FILTERS
function displayCategoryFilters() {
  categoryFilters.innerHTML = "";

  // EVERYTHING BUTTON
  const everythingButton = document.createElement("button");

  everythingButton.classList.add("category-filter");

  if (activeCategory === "all") {
    everythingButton.classList.add("active");
  }

  everythingButton.textContent = "Everything";
  everythingButton.dataset.category = "all";

  everythingButton.addEventListener("click", function () {
    activeCategory = "all";
    displayCategoryFilters();
    displayGallery();
  });

  categoryFilters.appendChild(everythingButton);

  // CREATE A FILTER BUTTON FOR EACH CATEGORY
  galleryCategories.forEach((category) => {
    const button = document.createElement("button");

    button.classList.add("category-filter");

    if (activeCategory === category.id) {
      button.classList.add("active");
    }

    button.textContent = category.name;
    button.dataset.category = category.id;

    button.addEventListener("click", function () {
      activeCategory = category.id;
      displayCategoryFilters();
      displayGallery();
    });

    categoryFilters.appendChild(button);
  });
}

// CREATE A NEW CATEGORY
categoryForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = categoryNameInput.value.trim();

  if (!name) return;

  const alreadyExists = galleryCategories.some(
    (category) => category.name.toLowerCase() === name.toLowerCase(),
  );

  if (alreadyExists) {
    alert("This category already exists.");
    return;
  }

  const category = {
    id: crypto.randomUUID(),
    name: name,
    dateCreated: new Date().toISOString(),
  };

  try {
    await saveCategory(category);

    categoryForm.reset();

    await loadCategories();
  } catch (error) {
    console.error("Could not create category:", error);
    alert("Could not save this category. Please try again.");
  }
});

// CLOSE WHEN CLICKING OUTSIDE
categoryDialog.addEventListener("click", function (event) {
  if (event.target === categoryDialog) {
    categoryDialog.close();
  }
});

// CLOSE PHOTO CATEGORY MANAGER
photoCategoryClose.addEventListener("click", function () {
  photoCategoryDialog.close();
});

// SAVE PHOTO CATEGORIES
savePhotoCategoriesButton.addEventListener("click", async function () {
  if (!selectedPhoto) return;

  const selectedCategories = Array.from(
    photoCategoryOptions.querySelectorAll('input[type="checkbox"]:checked'),
  ).map((checkbox) => checkbox.value);

  try {
    await updatePhotoCategories(selectedPhoto.id, selectedCategories);

    photoCategoryDialog.close();
    selectedPhoto = null;

    await loadGallery();
  } catch (error) {
    console.error("Error updating photo categories:", error);
    alert("Could not save photo categories. Please try again.");
  }
});

editCaptionButton.addEventListener("click", function () {
  captionEditor.hidden = false;
  photoCaption.focus();
});

// INITIAL DISPLAY
loadGallery();
loadCategories();
