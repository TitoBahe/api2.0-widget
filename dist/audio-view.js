"use strict";
function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
}
function renderAudioView(container, onBack, onCloseDialog) {
    let state = "idle";
    let elapsed = 0;
    let timerInterval = null;
    let mediaRecorder = null;
    let chunks = [];
    let audioBlob = null;
    let audioUrl = null;
    let audioEl = null;
    let isPlaying = false;
    let playbackTime = 0;
    function cleanup() {
        if (timerInterval)
            clearInterval(timerInterval);
        if (audioUrl)
            URL.revokeObjectURL(audioUrl);
    }
    function render() {
        container.innerHTML = "";
        // Back button
        const back = document.createElement("button");
        back.className = "fz-back";
        back.innerHTML = "&larr;";
        back.onclick = () => { cleanup(); onBack(); };
        container.appendChild(back);
        if (state === "idle") {
            const center = document.createElement("div");
            center.className = "fz-audio-center";
            const micBtn = document.createElement("button");
            micBtn.className = "fz-mic-btn";
            micBtn.textContent = "🎙️";
            micBtn.onclick = startRecording;
            const hint = document.createElement("p");
            hint.className = "fz-mic-hint";
            hint.textContent = "Tap to start recording";
            center.append(micBtn, hint);
            container.appendChild(center);
        }
        if (state === "recording") {
            const center = document.createElement("div");
            center.className = "fz-audio-center";
            const btnWrap = document.createElement("div");
            btnWrap.style.position = "relative";
            const ping = document.createElement("div");
            ping.className = "fz-rec-ping";
            const recBtn = document.createElement("button");
            recBtn.className = "fz-rec-btn";
            const stopSquare = document.createElement("div");
            stopSquare.className = "fz-rec-stop";
            recBtn.appendChild(stopSquare);
            recBtn.onclick = stopRecording;
            btnWrap.append(ping, recBtn);
            const timer = document.createElement("span");
            timer.className = "fz-rec-timer";
            timer.id = "fz-timer";
            timer.textContent = formatTime(elapsed);
            const label = document.createElement("span");
            label.className = "fz-rec-label";
            const dot = document.createElement("span");
            dot.className = "fz-rec-dot";
            label.append(dot, document.createTextNode(" Recording..."));
            center.append(btnWrap, timer, label);
            container.appendChild(center);
        }
        if (state === "recorded" && audioUrl) {
            const wrap = document.createElement("div");
            wrap.style.padding = "16px 0";
            wrap.style.display = "flex";
            wrap.style.flexDirection = "column";
            wrap.style.gap = "14px";
            // Audio element
            audioEl = document.createElement("audio");
            audioEl.src = audioUrl;
            audioEl.ontimeupdate = () => {
                if (audioEl) {
                    playbackTime = Math.floor(audioEl.currentTime);
                    updateProgress();
                }
            };
            audioEl.onended = () => {
                isPlaying = false;
                playbackTime = 0;
                updateProgress();
                updatePlayBtn();
            };
            wrap.appendChild(audioEl);
            // Playback card
            const playback = document.createElement("div");
            playback.className = "fz-playback";
            const playBtn = document.createElement("button");
            playBtn.className = "fz-play-btn";
            playBtn.id = "fz-play-btn";
            playBtn.textContent = "▶";
            playBtn.onclick = togglePlayback;
            const progressWrap = document.createElement("div");
            progressWrap.className = "fz-progress-wrap";
            const progressBar = document.createElement("div");
            progressBar.className = "fz-progress-bar";
            const progressFill = document.createElement("div");
            progressFill.className = "fz-progress-fill";
            progressFill.id = "fz-progress-fill";
            progressFill.style.width = "0%";
            progressBar.appendChild(progressFill);
            const times = document.createElement("div");
            times.className = "fz-progress-times";
            times.innerHTML = `<span id="fz-cur-time">${formatTime(0)}</span><span>${formatTime(elapsed)}</span>`;
            progressWrap.append(progressBar, times);
            playback.append(playBtn, progressWrap);
            wrap.appendChild(playback);
            // Error badge
            const errorBadge = document.createElement("span");
            errorBadge.className = "fz-badge error";
            errorBadge.id = "fz-audio-error";
            errorBadge.style.display = "none";
            wrap.appendChild(errorBadge);
            // Actions
            const actions = document.createElement("div");
            actions.className = "fz-actions";
            const discardBtn = document.createElement("button");
            discardBtn.className = "fz-btn fz-btn-discard";
            discardBtn.textContent = "Discard";
            discardBtn.onclick = () => { cleanup(); resetState(); render(); };
            const sendBtn = document.createElement("button");
            sendBtn.className = "fz-btn fz-btn-send";
            sendBtn.textContent = "Send";
            sendBtn.onclick = handleSend;
            actions.append(discardBtn, sendBtn);
            wrap.appendChild(actions);
            container.appendChild(wrap);
        }
    }
    function updateProgress() {
        const fill = document.getElementById("fz-progress-fill");
        const curTime = document.getElementById("fz-cur-time");
        if (fill)
            fill.style.width = elapsed > 0 ? `${(playbackTime / elapsed) * 100}%` : "0%";
        if (curTime)
            curTime.textContent = formatTime(playbackTime);
    }
    function updatePlayBtn() {
        const btn = document.getElementById("fz-play-btn");
        if (btn)
            btn.textContent = isPlaying ? "⏸" : "▶";
    }
    function togglePlayback() {
        if (!audioEl)
            return;
        if (isPlaying) {
            audioEl.pause();
        }
        else {
            audioEl.play();
        }
        isPlaying = !isPlaying;
        updatePlayBtn();
    }
    async function startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorder = recorder;
            chunks = [];
            recorder.ondataavailable = (e) => { if (e.data.size > 0)
                chunks.push(e.data); };
            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: "audio/webm" });
                audioBlob = blob;
                audioUrl = URL.createObjectURL(blob);
                state = "recorded";
                stream.getTracks().forEach(t => t.stop());
                render();
            };
            recorder.start();
            state = "recording";
            elapsed = 0;
            render();
            timerInterval = setInterval(() => {
                elapsed++;
                const timer = document.getElementById("fz-timer");
                if (timer)
                    timer.textContent = formatTime(elapsed);
            }, 1000);
        }
        catch {
            alert("Microphone access denied");
        }
    }
    function stopRecording() {
        if (timerInterval)
            clearInterval(timerInterval);
        mediaRecorder?.stop();
    }
    function resetState() {
        state = "idle";
        elapsed = 0;
        audioBlob = null;
        if (audioUrl)
            URL.revokeObjectURL(audioUrl);
        audioUrl = null;
        isPlaying = false;
        playbackTime = 0;
    }
    async function handleSend() {
        const errorEl = document.getElementById("fz-audio-error");
        const ids = captureGHLIds();
        if (!ids.ok) {
            if (errorEl) {
                errorEl.textContent = `Missing: ${ids.missing.join(", ")}`;
                errorEl.style.display = "inline-block";
            }
            return;
        }
        if (!audioBlob) {
            if (errorEl) {
                errorEl.textContent = "No audio recorded";
                errorEl.style.display = "inline-block";
            }
            return;
        }
        const formData = new FormData();
        formData.append("audio", audioBlob, "audio.webm");
        formData.append("locationId", ids.locationId);
        formData.append("contactId", ids.contactId);
        try {
            const res = await fetch("https://outbound.fullzapp.com/webhook/ghl/v1/external-audio", {
                method: "POST",
                body: formData,
            });
            if (!res.ok) {
                if (errorEl) {
                    errorEl.textContent = `Send failed: ${res.status}`;
                    errorEl.style.display = "inline-block";
                }
                console.error("Send failed:", res.status);
                return;
            }
            console.log("Audio sent successfully");
            cleanup();
            resetState();
            onCloseDialog();
        }
        catch (err) {
            if (errorEl) {
                errorEl.textContent = "Network error, try again";
                errorEl.style.display = "inline-block";
            }
            console.error("Network error:", err);
        }
    }
    render();
}
