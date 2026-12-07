document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     SAVE EDITABLE TEXT
  ========================= */

  const editableElements = document.querySelectorAll("[data-save]");

  editableElements.forEach((element) => {
    const key = `deardays-text-${element.dataset.save}`;

    const savedText = localStorage.getItem(key);

    if (savedText !== null) {
      element.innerHTML = savedText;
    }

    element.addEventListener("input", () => {
      localStorage.setItem(key, element.innerHTML);
    });
  });

  /* =========================
     UPLOAD AND SAVE PHOTOS
  ========================= */

  const photoBoxes = document.querySelectorAll(".photo-upload");

  photoBoxes.forEach((box) => {
    const input = box.querySelector('input[type="file"]');
    const image = box.querySelector(".memory-image");

    const photoKey = `deardays-photo-${box.dataset.photo}`;

    // Restore the photo when the page loads
    const savedPhoto = localStorage.getItem(photoKey);

    if (savedPhoto) {
      image.src = savedPhoto;
      box.classList.add("has-photo");
    }

    // Open the file picker
    box.addEventListener("click", () => {
      input.click();
    });

    // Handle selected image
    input.addEventListener("change", () => {
      const file = input.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        const uploadedImage = new Image();

        uploadedImage.onload = () => {
          const canvas = document.createElement("canvas");

          const maxSize = 1200;

          let width = uploadedImage.width;
          let height = uploadedImage.height;

          // Resize large images
          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(maxSize / width, maxSize / height);

            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext("2d");

          context.drawImage(uploadedImage, 0, 0, width, height);

          // Compress photo to save browser storage
          const compressedPhoto = canvas.toDataURL("image/jpeg", 0.82);

          try {
            localStorage.setItem(photoKey, compressedPhoto);

            image.src = compressedPhoto;
            box.classList.add("has-photo");
          } catch (error) {
            alert("Your browser storage is full. Try a smaller photo.");
          }
        };

        uploadedImage.src = reader.result;
      };

      reader.readAsDataURL(file);
    });
  });

  /* =========================
     JOURNAL NAVIGATION
  ========================= */

  const spreadInputs = document.querySelectorAll('input[name="spread"]');

  const spreadLabels = document.querySelectorAll(".nav-label");

  // Show all navigation labels
  spreadLabels.forEach((label) => {
    label.style.display = "inline-block";
  });

  spreadInputs.forEach((input) => {
    input.addEventListener("change", () => {
      spreadLabels.forEach((label) => {
        label.classList.remove("active");
      });

      const activeLabel = document.querySelector(`label[for="${input.id}"]`);

      if (activeLabel) {
        activeLabel.classList.add("active");
      }
    });
  });

  // Highlight the first spread
  const firstLabel = document.querySelector(".nav-one");

  if (firstLabel) {
    firstLabel.classList.add("active");
  }

  /* =========================
     CLEAR SAVED MEMORIES
  ========================= */

  const clearButton = document.querySelector("#clear-memories");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      const confirmed = confirm(
        "Are you sure you want to clear your saved writing and photos?",
      );

      if (!confirmed) return;

      // Remove only Dear Days data
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("deardays-")) {
          localStorage.removeItem(key);
        }
      });

      location.reload();
    });
  }

  /* =========================
     CURRENT YEAR
  ========================= */

  const year = document.querySelector("#footer-year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }
});
