function renderMenuView(container: HTMLElement, onNavigate: (view: string) => void): void {
    container.innerHTML = ""

    const title = document.createElement("h3")
    title.className = "fz-title"
    title.textContent = "Fullzapp Tools"
    container.appendChild(title)

    const items = [
        { id: "audio", emoji: "🎙️", label: "Record Audio", desc: "Record and send a voice message" },
        { id: "features", emoji: "📬", label: "Message Templates", desc: "Copy message templates to clipboard" },
    ]

    items.forEach(item => {
        const card = document.createElement("div")
        card.className = "fz-card"

        const icon = document.createElement("div")
        icon.className = "fz-card-icon"
        icon.textContent = item.emoji

        const info = document.createElement("div")
        info.className = "fz-card-info"
        info.innerHTML = `<h3>${item.label}</h3><p>${item.desc}</p>`

        card.append(icon, info)
        card.onclick = () => onNavigate(item.id)
        container.appendChild(card)
    })
}
