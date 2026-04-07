"use strict";
function createDialog(triggerParent) {
    const LOGO_URL = "https://titobahe.github.io/Z_do_Fullzapp.svg";
    // Container identificador (pra checagem de duplicata)
    const container = document.createElement("div");
    container.className = "fz-trigger-wrap";
    container.style.position = "relative";
    // Trigger button
    const trigger = document.createElement("button");
    trigger.className = "fz-trigger";
    const img = document.createElement("img");
    img.src = LOGO_URL;
    trigger.appendChild(img);
    container.appendChild(trigger);
    triggerParent.prepend(container);
    // Overlay
    const overlay = document.createElement("div");
    overlay.className = "fz-overlay";
    document.body.appendChild(overlay);
    // Dialog
    const dialog = document.createElement("div");
    dialog.className = "fz-dialog fz-widget";
    const closeBtn = document.createElement("button");
    closeBtn.className = "fz-close";
    closeBtn.textContent = "✕";
    dialog.appendChild(closeBtn);
    const content = document.createElement("div");
    dialog.appendChild(content);
    document.body.appendChild(dialog);
    let currentView = "menu";
    function open() {
        overlay.classList.add("open");
        dialog.classList.add("open");
        currentView = "menu";
        renderCurrent();
    }
    function close() {
        overlay.classList.remove("open");
        dialog.classList.remove("open");
    }
    function renderCurrent() {
        if (currentView === "menu") {
            renderMenuView(content, (view) => { currentView = view; renderCurrent(); });
        }
        else if (currentView === "features") {
            renderFeaturesView(content, () => { currentView = "menu"; renderCurrent(); }, close);
        }
        else if (currentView === "audio") {
            renderAudioView(content, () => { currentView = "menu"; renderCurrent(); }, close);
        }
    }
    trigger.onclick = open;
    closeBtn.onclick = close;
    overlay.onclick = close;
}
