document.getElementById("visualizeBtn").addEventListener("click", () => {
  const dsType = document.getElementById("dsSelect").value;
  const code = document.getElementById("codeInput").value;

  const vizContainer = document.getElementById("visualization");
  vizContainer.innerHTML = "";

  if (dsType === "array") {
    // Example: visualize array from code (for now, hardcoded demo)
    const elements = [10, 20, 30, 40];
    const arrayContainer = document.createElement("div");
    arrayContainer.className = "array-container";

    const leftBracket = document.createElement("span");
    leftBracket.textContent = "[";
    arrayContainer.appendChild(leftBracket);

    elements.forEach((el, index) => {
      const box = document.createElement("div");
      box.className = "array-box";
      box.textContent = el;
      arrayContainer.appendChild(box);

      setTimeout(() => {
        box.style.background = "#ff9800"; // highlight iteration
      }, index * 1000);
    });

    const rightBracket = document.createElement("span");
    rightBracket.textContent = "]";
    arrayContainer.appendChild(rightBracket);

    vizContainer.appendChild(arrayContainer);
  }

  // Later: add linked list, stack, queue, etc.
});
