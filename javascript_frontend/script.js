const displej = document.getElementById("displej");

document.querySelectorAll("button").forEach((tlacitko) => {
    tlacitko.addEventListener("click", () => {
        if (/^\d$/.test(tlacitko.textContent)) {
            displej.textContent =
                displej.textContent === "0"
                    ? tlacitko.textContent
                    : displej.textContent + tlacitko.textContent;
        }
    });
});