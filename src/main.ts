console.log("🚀🚀🚀 [Fullzapp Widget] Script carregado!")

injectStyles()

function initWidget(): void {
    const targetDiv: HTMLElement | null = document.getElementById("conv-composer-toolbar")

    if (!targetDiv) {
        return
    }

    // Já existe? Não duplica
    if (targetDiv.querySelector(".fz-trigger")) {
        return
    }

    console.log("✅✅✅ [Fullzapp Widget] #conv-composer-toolbar encontrado! Injetando botão...")
    createDialog(targetDiv)
}

const fzObserver = new MutationObserver(initWidget)
fzObserver.observe(document.body, { childList: true, subtree: true })
document.addEventListener("DOMContentLoaded", initWidget)
initWidget()
