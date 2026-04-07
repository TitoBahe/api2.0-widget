function renderFeaturesView(container: HTMLElement, onBack: () => void, onCloseDialog: () => void): void {
    let lang: LangCode = "us"
    let copied = false

    function render() {
        container.innerHTML = ""
        const ui = uiStrings[lang]
        const meta = featuresMeta[lang]
        const texts = allFeatures[lang]

        // Header row: back + lang toggle + title
        const header = document.createElement("div")
        header.className = "fz-header-row"

        const back = document.createElement("button")
        back.className = "fz-back"
        back.innerHTML = "&larr;"
        back.onclick = onBack

        const toggle = document.createElement("div")
        toggle.className = "fz-lang-toggle"
        languages.forEach(l => {
            const btn = document.createElement("button")
            btn.className = `fz-lang-btn${l.code === lang ? " active" : ""}`
            btn.textContent = l.flag
            btn.onclick = () => { lang = l.code; render() }
            toggle.appendChild(btn)
        })

        const title = document.createElement("h3")
        title.className = "fz-title"
        title.style.marginBottom = "0"
        title.textContent = ui.title

        header.append(back, toggle, title)
        container.appendChild(header)

        // Description
        const desc = document.createElement("p")
        desc.className = "fz-desc"
        desc.textContent = ui.description
        container.appendChild(desc)

        // Badge
        const badge = document.createElement("span")
        badge.className = `fz-badge${copied ? " success" : ""}`
        badge.textContent = copied ? `✓ ${ui.copied}` : ui.badge
        container.appendChild(badge)

        // Scroll area with cards
        const scroll = document.createElement("div")
        scroll.className = "fz-scroll"

        featureKeys.forEach(f => {
            const card = document.createElement("div")
            card.className = "fz-card"

            const icon = document.createElement("div")
            icon.className = "fz-card-icon"
            icon.textContent = f.emoji

            const info = document.createElement("div")
            info.className = "fz-card-info"
            info.style.flex = "1"
            info.innerHTML = `<h3>${meta[f.key].label}</h3><p>${meta[f.key].description}</p>`

            const hint = document.createElement("span")
            hint.className = "fz-copy-hint"
            hint.textContent = "copy"

            card.append(icon, info, hint)
            card.onclick = () => handleCopy(f.key, texts)
            scroll.appendChild(card)
        })

        container.appendChild(scroll)
    }

    async function handleCopy(key: FeatureKey, texts: FeatureTexts) {
        await navigator.clipboard.writeText(texts[key].trim())
        copied = true
        render()
        setTimeout(() => {
            copied = false
            onCloseDialog()
        }, 600)
    }

    render()
}
