interface GHLIdsSuccess { ok: true; locationId: string; contactId: string }
interface GHLIdsFail { ok: false; missing: string[] }
type GHLIdsResult = GHLIdsSuccess | GHLIdsFail

function captureGHLIds(): GHLIdsResult {
    const url = window.location.href
    const locationMatch = url.match(/location\/([a-zA-Z0-9]+)/)
    const contactMatch = url.match(/contacts\/detail\/([a-zA-Z0-9]+)/)

    let contactId = contactMatch?.[1] ?? "not found"
    const locationId = locationMatch?.[1] ?? "not found"

    const conversationListTab = document.getElementById("conversations-list")
    if (conversationListTab) {
        const activeTab = conversationListTab.querySelector('[data-is-active="true"]')
        contactId = activeTab?.getAttribute("contactid") || contactId
    }

    const missing: string[] = []
    if (locationId === "not found") missing.push("locationId")
    if (contactId === "not found") missing.push("contactId")

    if (missing.length > 0) {
        console.error(`Missing IDs: ${missing.join(", ")} ❌`)
        return { ok: false, missing }
    }

    console.log("Captured locationId:", locationId)
    console.log("Captured contactId:", contactId)

    return { ok: true, locationId, contactId }
}
