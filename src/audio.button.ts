// ============================================================================
// Fullzapp — Standalone Audio Button
// A dedicated microphone button injected into conv-composer-toolbar, next to
// the widget. Clicking it opens the recorder directly (record → listen →
// send/discard), reusing the widget's exact send logic. Wrapped in an IIFE so
// it never collides with widget.ts global identifiers (a non-module script).
// ============================================================================

(() => {
    const API_URL = 'https://ghl-outbound.fullzapp.com/v1/external-audio'

    // ====== GHL IDS ======

    // The composer input carries the conversation id (id="composer-input-<conversationId>").
    // It is swapped for the editor when the composer expands, so cache the last one seen.
    let lastConversationId: string | null = null

    function trackConversationId(): void {
        const inputs = document.querySelectorAll<HTMLInputElement>('input[id^="composer-input-"]')
        const input = Array.from(inputs).reverse().find(el => el.offsetParent !== null) ?? inputs[inputs.length - 1]
        const id = input?.id.replace("composer-input-", "")
        if (id) lastConversationId = id
    }

    function captureGHLIds(): { ok: true; locationId: string; contactId: string | null; conversationId: string | null } | { ok: false; missing: string[] } {
        const url = window.location.href
        const locationMatch = url.match(/location\/([a-zA-Z0-9]+)/)
        const contactMatch = url.match(/contacts\/detail\/([a-zA-Z0-9]+)/)

        let contactId = contactMatch?.[1] ?? null
        const locationId = locationMatch?.[1] ?? null

        const conversationListTab = document.getElementById("conversations-list")
        if (conversationListTab) {
            const activeTab = conversationListTab.querySelector('[data-is-active="true"]')
            contactId = activeTab?.getAttribute("contactid") || contactId
        }

        // Opportunities drawer has no contactId in the DOM — fall back to the conversationId
        trackConversationId()
        const conversationId = lastConversationId

        const missing: string[] = []
        if (!locationId) missing.push("locationId")
        if (!contactId && !conversationId) missing.push("contactId/conversationId")

        if (missing.length > 0 || !locationId) {
            console.error(`Missing IDs: ${missing.join(", ")} ❌`)
            return { ok: false, missing }
        }
        return { ok: true, locationId, contactId, conversationId }
    }

    // ====== STYLES (namespace fza-) ======

    function injectStyles(): void {
        if (document.getElementById("fz-audio-btn-styles")) return
        const style = document.createElement("style")
        style.id = "fz-audio-btn-styles"
        style.textContent = `
.fza-dropdown { display:none; position:absolute; bottom:110%; left:0; background:#fff; border:1px solid #e5e7eb; border-radius:10px; box-shadow:0 8px 32px rgba(0,0,0,0.15); z-index:9999; padding:14px; width:280px; }
.fza-dropdown.open { display:block; }
.fza-badge { display:inline-block; font-size:10px; padding:2px 8px; border-radius:999px; margin-bottom:8px; }
.fza-badge.error { border:1px solid rgba(239,68,68,0.3); background:rgba(239,68,68,0.1); color:#b91c1c; }
.fza-audio-center { display:flex; flex-direction:column; align-items:center; gap:14px; padding:20px 0; }
.fza-mic-btn { width:64px; height:64px; border-radius:50%; border:2px solid rgba(139,92,246,0.3); background:rgba(139,92,246,0.12); display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:28px; transition:all 0.15s; }
.fza-mic-btn:hover { background:rgba(139,92,246,0.2); transform:scale(1.05); }
.fza-mic-btn:active { transform:scale(0.95); }
.fza-rec-wrap { position:relative; }
.fza-rec-ping { position:absolute; inset:0; border-radius:50%; background:rgba(239,68,68,0.2); animation:fzaPing 1.5s cubic-bezier(0,0,0.2,1) infinite; }
@keyframes fzaPing { 0%{transform:scale(1);opacity:1} 75%,100%{transform:scale(1.4);opacity:0} }
.fza-rec-btn { width:64px; height:64px; border-radius:50%; border:2px solid rgba(239,68,68,0.4); background:rgba(239,68,68,0.12); display:flex; align-items:center; justify-content:center; cursor:pointer; position:relative; transition:all 0.15s; }
.fza-rec-btn:active { transform:scale(0.95); }
.fza-rec-stop { width:24px; height:24px; border-radius:4px; background:#ef4444; }
.fza-rec-timer { font-size:20px; font-family:monospace; font-weight:600; color:#ef4444; }
.fza-rec-label { font-size:11px; color:#f87171; display:flex; align-items:center; gap:5px; }
.fza-rec-dot { width:7px; height:7px; border-radius:50%; background:#ef4444; animation:fzaPulse 1s ease-in-out infinite; }
@keyframes fzaPulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
.fza-playback { border:1px solid rgba(139,92,246,0.2); border-radius:8px; padding:12px; display:flex; align-items:center; gap:12px; margin-bottom:10px; }
.fza-play-btn { width:40px; height:40px; border-radius:50%; border:1px solid rgba(139,92,246,0.3); background:rgba(139,92,246,0.12); display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; font-size:14px; color:#7c3aed; transition:all 0.15s; }
.fza-play-btn:active { transform:scale(0.95); }
.fza-progress-bar { height:5px; background:rgba(139,92,246,0.1); border-radius:999px; overflow:hidden; }
.fza-progress-fill { height:100%; background:#8b5cf6; border-radius:999px; transition:width 0.3s; }
.fza-progress-times { display:flex; justify-content:space-between; margin-top:3px; font-size:10px; color:#6b7280; font-family:monospace; }
.fza-actions { display:flex; gap:8px; }
.fza-btn { flex:1; padding:8px; border-radius:6px; font-size:12px; font-weight:500; cursor:pointer; text-align:center; border:none; transition:all 0.15s; }
.fza-btn:active { transform:scale(0.98); }
.fza-btn-discard { background:#fff; border:1px solid rgba(139,92,246,0.2); color:#6b7280; }
.fza-btn-discard:hover { background:#f9fafb; }
.fza-btn-send { background:#7c3aed; color:#fff; }
.fza-btn-send:hover { background:#6d28d9; }
`
        document.head.appendChild(style)
    }

    // ====== FORMAT TIME ======

    function formatTime(sec: number): string {
        const m = Math.floor(sec / 60)
        const s = sec % 60
        return `${m}:${s.toString().padStart(2, "0")}`
    }

    // ====== MAIN ======

    function initAudioButton(): void {
        trackConversationId()

        const targetDiv: HTMLElement | null = document.getElementById("conv-composer-toolbar")

        if (!targetDiv) return

        if (targetDiv.querySelector(".fullzappAudioContainer")) return

        console.log("✅ [Fullzapp Audio] Injecting audio button...")

        const container = document.createElement("div")
        container.className = "fullzappAudioContainer"
        container.style.position = "relative"

        // Trigger button (microphone)
        const button = document.createElement("button")
        button.title = "Record audio"
        button.style.padding = "8px"
        button.style.backgroundColor = "#ffffff"
        button.style.border = "none"
        button.style.borderRadius = "5px"
        button.style.cursor = "pointer"
        button.style.display = "flex"
        button.style.alignItems = "center"
        button.style.justifyContent = "center"

        button.addEventListener("mouseover", () => { button.style.backgroundColor = "#f0f0f0" })
        button.addEventListener("mouseout", () => { button.style.backgroundColor = "#ffffff" })

        const icon = document.createElement("span")
        icon.textContent = "🎙️"
        icon.style.fontSize = "18px"
        icon.style.lineHeight = "20px"
        button.appendChild(icon)

        // Popover (goes straight to the recorder)
        const dropdown = document.createElement("div")
        dropdown.className = "fza-dropdown"

        const contentArea = document.createElement("div")
        dropdown.appendChild(contentArea)

        // Toggle popover
        button.addEventListener("click", (e) => {
            e.stopPropagation()
            if (dropdown.classList.contains("open")) {
                dropdown.classList.remove("open")
            } else {
                dropdown.classList.add("open")
                renderAudio()
            }
        })

        // Close on outside click
        document.addEventListener("click", () => {
            dropdown.classList.remove("open")
        })
        dropdown.addEventListener("click", (e) => { e.stopPropagation() })

        container.appendChild(button)
        container.appendChild(dropdown)
        targetDiv.prepend(container)

        // ====== RECORDER ======

        function renderAudio(): void {
            contentArea.innerHTML = ""
            let state: "idle" | "recording" | "recorded" = "idle"
            let elapsed = 0
            let timerInterval: ReturnType<typeof setInterval> | null = null
            let mediaRecorder: MediaRecorder | null = null
            let chunks: Blob[] = []
            let audioBlob: Blob | null = null
            let audioUrl: string | null = null
            let audioEl: HTMLAudioElement | null = null
            let isPlaying = false
            let playbackTime = 0

            draw()

            function draw(): void {
                contentArea.innerHTML = ""

                if (state === "idle") {
                    const center = document.createElement("div")
                    center.className = "fza-audio-center"
                    const micBtn = document.createElement("button")
                    micBtn.className = "fza-mic-btn"
                    micBtn.textContent = "🎙️"
                    micBtn.addEventListener("click", startRec)
                    const hint = document.createElement("div")
                    hint.style.cssText = "font-size:12px;color:#6b7280"
                    hint.textContent = "Tap to start recording"
                    center.append(micBtn, hint)
                    contentArea.appendChild(center)
                }

                if (state === "recording") {
                    const center = document.createElement("div")
                    center.className = "fza-audio-center"
                    const wrap = document.createElement("div")
                    wrap.className = "fza-rec-wrap"
                    const ping = document.createElement("div")
                    ping.className = "fza-rec-ping"
                    const recBtn = document.createElement("button")
                    recBtn.className = "fza-rec-btn"
                    const sq = document.createElement("div")
                    sq.className = "fza-rec-stop"
                    recBtn.appendChild(sq)
                    recBtn.addEventListener("click", stopRec)
                    wrap.append(ping, recBtn)
                    const timer = document.createElement("div")
                    timer.className = "fza-rec-timer"
                    timer.id = "fza-rec-timer"
                    timer.textContent = formatTime(elapsed)
                    const label = document.createElement("div")
                    label.className = "fza-rec-label"
                    label.innerHTML = `<span class="fza-rec-dot"></span> Recording...`
                    center.append(wrap, timer, label)
                    contentArea.appendChild(center)
                }

                if (state === "recorded" && audioUrl) {
                    audioEl = document.createElement("audio")
                    audioEl.src = audioUrl
                    audioEl.ontimeupdate = () => {
                        if (audioEl) { playbackTime = Math.floor(audioEl.currentTime); updateProgress() }
                    }
                    audioEl.onended = () => { isPlaying = false; playbackTime = 0; updateProgress(); updatePlayBtn() }
                    contentArea.appendChild(audioEl)

                    const pb = document.createElement("div")
                    pb.className = "fza-playback"
                    const playBtn = document.createElement("button")
                    playBtn.className = "fza-play-btn"
                    playBtn.id = "fza-play-btn"
                    playBtn.textContent = "▶"
                    playBtn.addEventListener("click", togglePlay)
                    const pw = document.createElement("div")
                    pw.style.flex = "1"
                    pw.innerHTML = `<div class="fza-progress-bar"><div class="fza-progress-fill" id="fza-progress-fill" style="width:0%"></div></div><div class="fza-progress-times"><span id="fza-cur-time">${formatTime(0)}</span><span>${formatTime(elapsed)}</span></div>`
                    pb.append(playBtn, pw)
                    contentArea.appendChild(pb)

                    const errorEl = document.createElement("span")
                    errorEl.className = "fza-badge error"
                    errorEl.id = "fza-audio-error"
                    errorEl.style.display = "none"
                    contentArea.appendChild(errorEl)

                    const actions = document.createElement("div")
                    actions.className = "fza-actions"
                    const discardBtn = document.createElement("button")
                    discardBtn.className = "fza-btn fza-btn-discard"
                    discardBtn.textContent = "Discard"
                    discardBtn.addEventListener("click", () => {
                        if (audioUrl) URL.revokeObjectURL(audioUrl)
                        state = "idle"; elapsed = 0; audioBlob = null; audioUrl = null; isPlaying = false; playbackTime = 0
                        draw()
                    })
                    const sendBtn = document.createElement("button")
                    sendBtn.className = "fza-btn fza-btn-send"
                    sendBtn.textContent = "Send"
                    sendBtn.addEventListener("click", handleSend)
                    actions.append(discardBtn, sendBtn)
                    contentArea.appendChild(actions)
                }
            }

            function updateProgress(): void {
                const fill = document.getElementById("fza-progress-fill") as HTMLElement | null
                const cur = document.getElementById("fza-cur-time") as HTMLElement | null
                if (fill) fill.style.width = elapsed > 0 ? `${(playbackTime / elapsed) * 100}%` : "0%"
                if (cur) cur.textContent = formatTime(playbackTime)
            }

            function updatePlayBtn(): void {
                const btn = document.getElementById("fza-play-btn") as HTMLElement | null
                if (btn) btn.textContent = isPlaying ? "⏸" : "▶"
            }

            function togglePlay(): void {
                if (!audioEl) return
                if (isPlaying) audioEl.pause(); else audioEl.play()
                isPlaying = !isPlaying
                updatePlayBtn()
            }

            async function startRec(): Promise<void> {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
                    const recorder = new MediaRecorder(stream)
                    mediaRecorder = recorder
                    chunks = []
                    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
                    recorder.onstop = () => {
                        const blob = new Blob(chunks, { type: "audio/webm" })
                        audioBlob = blob
                        audioUrl = URL.createObjectURL(blob)
                        state = "recorded"
                        stream.getTracks().forEach(t => t.stop())
                        draw()
                    }
                    recorder.start()
                    state = "recording"
                    elapsed = 0
                    draw()
                    timerInterval = setInterval(() => {
                        elapsed++
                        const t = document.getElementById("fza-rec-timer")
                        if (t) t.textContent = formatTime(elapsed)
                    }, 1000)
                } catch { alert("Microphone access denied") }
            }

            function stopRec(): void {
                if (timerInterval) clearInterval(timerInterval)
                mediaRecorder?.stop()
            }

            async function handleSend(): Promise<void> {
                const errEl = document.getElementById("fza-audio-error") as HTMLElement | null
                const ids = captureGHLIds()
                if (!ids.ok) {
                    if (errEl) { errEl.textContent = `Missing: ${ids.missing.join(", ")}`; errEl.style.display = "inline-block" }
                    return
                }
                if (!audioBlob) {
                    if (errEl) { errEl.textContent = "No audio recorded"; errEl.style.display = "inline-block" }
                    return
                }
                const formData = new FormData()
                formData.append("audio", audioBlob, "audio.webm")
                formData.append("locationId", ids.locationId)
                if (ids.contactId) formData.append("contactId", ids.contactId)
                if (ids.conversationId) formData.append("conversationId", ids.conversationId)

                try {
                    const res = await fetch(API_URL, { method: "POST", body: formData })
                    if (!res.ok) {
                        if (errEl) { errEl.textContent = `Send failed: ${res.status}`; errEl.style.display = "inline-block" }
                        return
                    }
                    console.log("Audio sent successfully ✅")
                    if (audioUrl) URL.revokeObjectURL(audioUrl)
                    dropdown.classList.remove("open")
                } catch (err) {
                    if (errEl) { errEl.textContent = "Network error"; errEl.style.display = "inline-block" }
                    console.error("Network error:", err)
                }
            }
        }
    }

    // ====== INIT ======

    injectStyles()

    const fzAudioObserver = new MutationObserver(initAudioButton)
    fzAudioObserver.observe(document.body, { childList: true, subtree: true })
    document.addEventListener("DOMContentLoaded", initAudioButton)
    initAudioButton()
})()
