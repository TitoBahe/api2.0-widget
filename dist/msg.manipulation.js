"use strict";
let intersectionObserver = null;
console.log('[Fullzapp ReplyButton] 🟢 Script carregado e injetado. V2.8');
var Messageoption;
(function (Messageoption) {
    Messageoption["REPLY"] = "reply";
    Messageoption["DELETE"] = "delete";
    Messageoption["EDIT"] = "edit";
})(Messageoption || (Messageoption = {}));
var MessageType;
(function (MessageType) {
    MessageType["TEXT"] = "text";
    MessageType["TEXT_ATTACHMENT"] = "text_attachment";
    MessageType["DELETE"] = "delete";
    MessageType["DELETE_ATTACHMENT"] = "delete_attachment";
    MessageType["EDIT"] = "edit";
    MessageType["EDIT_ATTACHMENT"] = "edit_attachment";
})(MessageType || (MessageType = {}));
function getMessageContent(messageId, messageOption, tiptapEditor) {
    const msgItem = document.querySelector(`[data-message-id="${messageId}"]`);
    if (!msgItem)
        return null;
    const chatItem = msgItem.querySelector('.chat-message');
    if (!chatItem)
        return null;
    // Texto da mensagem (última linha não vazia costuma ser o corpo)
    const messageText = chatItem.innerText.trim();
    // Mídias
    const hasImage = !!chatItem.querySelector('img');
    const hasVideo = !!chatItem.querySelector('video');
    const hasAudio = !!chatItem.querySelector('.audio-player');
    const hasAttachment = !!chatItem.querySelector('.attachments-item');
    let messageType = MessageType.TEXT;
    if (hasImage || hasVideo || hasAudio || hasAttachment) {
        switch (messageOption) {
            case Messageoption.REPLY:
                messageType = MessageType.TEXT_ATTACHMENT;
                break;
            case Messageoption.DELETE:
                messageType = MessageType.DELETE_ATTACHMENT;
                break;
            case Messageoption.EDIT:
                messageType = MessageType.EDIT_ATTACHMENT;
                break;
        }
    }
    else {
        switch (messageOption) {
            case Messageoption.REPLY:
                messageType = MessageType.TEXT;
                break;
            case Messageoption.DELETE:
                messageType = MessageType.DELETE;
                break;
            case Messageoption.EDIT:
                messageType = MessageType.EDIT;
                break;
        }
    }
    switch (messageType) {
        case MessageType.TEXT:
            return tiptapEditor.value + "\n---------------------------------\n" + `${messageText}` + "\n---------------------------------\n" + `@🗣️: [${messageId}]`;
        case MessageType.TEXT_ATTACHMENT:
            return tiptapEditor.value + "\n---------------------------------\n" + "Original message: Attachment file..." + "\n---------------------------------\n" + `@🗣️: [${messageId}]`;
        case MessageType.DELETE:
            return `${messageText}` + "\n---------------------------------\n" + `@🗑️: [${messageId}]`;
        case MessageType.DELETE_ATTACHMENT:
            return "Original message: Attachment file..." + "\n---------------------------------\n" + `@🗑️: [${messageId}]`;
        case MessageType.EDIT:
            return messageText + "\n---------------------------------\n" + `@🖊️: [${messageId}]`;
        case MessageType.EDIT_ATTACHMENT:
            return messageText + "\n---------------------------------\n" + `@🖊️: [${messageId}]`;
    }
}
async function writeTextInTextarea(messageId, type) {
    console.log(`[Fullzapp ${type}Button] ✏️ Inserindo texto para ID: ${messageId}`);
    // 🧩 1️⃣ Localiza o painel principal
    const mainPanel = document.querySelector('#conversations-central-panel-viewer');
    if (!mainPanel) {
        console.warn(`[Fullzapp ${type}Button] ⚠️ Painel principal não encontrado.`);
        return;
    }
    // 🧩 2️⃣ Busca o input inicial (antes de abrir o textarea)
    const composerInput = mainPanel.querySelector('input[id^="composer-input-"]');
    // 🧩 3️⃣ Busca o textarea (caso já esteja aberto)
    let tiptapEditor = document.querySelector('textarea.mt-1.rounded-md.w-full.border-none.flex.items-center.justify-center.text-md.resize-none.outline-none.overflow-y-auto');
    // 🔥 Se o textarea ainda não existir, clica no input para forçar abrir
    if (!tiptapEditor && composerInput) {
        console.log(`[Fullzapp ${type}Button] 🖱️ Clicando no composer input para abrir editor...`);
        composerInput.click();
        // Espera o textarea aparecer (até 1 segundo)
        await new Promise(resolve => {
            const checkInterval = setInterval(() => {
                tiptapEditor = document.querySelector('textarea.mt-1.rounded-md.w-full.border-none.flex.items-center.justify-center.text-md.resize-none.outline-none.overflow-y-auto');
                if (tiptapEditor) {
                    clearInterval(checkInterval);
                    resolve(true);
                }
            }, 100);
            setTimeout(() => {
                clearInterval(checkInterval);
                resolve(false);
            }, 1000);
        });
    }
    // 🧩 4️⃣ Verifica se o textarea foi encontrado após o clique
    if (!tiptapEditor) {
        console.warn('[Fullzapp ReplyButton] ⚠️ Nenhum campo de texto disponível (nem textarea, nem input funcional).');
        return;
    }
    console.log('[Fullzapp ReplyButton] 🧠 Campo de texto final detectado, inserindo mensagem...');
    // 🔥 Clica e foca no textarea para ativar
    tiptapEditor.click();
    tiptapEditor.focus();
    // 🔥 Prepara o texto
    let textoInserir = null;
    switch (type) {
        case 'reply':
            textoInserir = getMessageContent(messageId, Messageoption.REPLY, tiptapEditor);
            break;
        case 'delete':
            textoInserir = getMessageContent(messageId, Messageoption.DELETE, tiptapEditor);
            break;
        case 'edit':
            textoInserir = getMessageContent(messageId, Messageoption.EDIT, tiptapEditor);
            break;
    }
    if (!textoInserir) {
        console.error(`[Fullzapp ReplyButton] ❌ Texto não encontrado para o ID: ${messageId}`);
        return;
    }
    tiptapEditor.value = textoInserir;
    tiptapEditor.setSelectionRange(0, 0);
    // 🔥 Dispara o evento input
    const inputEvent = new InputEvent('input', { bubbles: true, cancelable: true });
    tiptapEditor.dispatchEvent(inputEvent);
    console.log('[Fullzapp ReplyButton] ✅ Texto inserido com sucesso.');
}
function createEditButton(el, messageId) {
    if (el.nextSibling && el.nextSibling.id === `editMessageButton-fullzapp-${messageId}`) {
        console.log(`[Fullzapp EditMessageButton] ⏭️ Botão já existe para ${messageId}, ignorando.`);
        return;
    }
    console.log(`[Fullzapp EditMessageButton] 🧩 Criando botão de edit message para ID: ${messageId}`);
    const newBtn = document.createElement('button');
    newBtn.id = `editMessageButton-fullzapp-${messageId}`;
    newBtn.title = 'Editar Mensagem';
    newBtn.dataset.messageId = messageId;
    Object.assign(newBtn.style, {
        width: '20px',
        height: '10px',
        border: 'none',
        background: 'transparent',
        padding: '0',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    });
    newBtn.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const messageId = btn.dataset.messageId;
        console.log(`[Fullzapp EditMessageButton] 🖱️ Clique detectado no botão (${messageId})`);
        e.stopPropagation();
        if (messageId)
            writeTextInTextarea(messageId, 'edit');
    });
    const img = document.createElement('img');
    img.src = 'https://bucket.fullzapp.com/msg_features/public/edit-3-svgrepo-com.svg';
    img.alt = 'Edit';
    Object.assign(img.style, {
        width: '120%',
        height: '120%',
        objectFit: 'contain',
        display: 'block',
    });
    newBtn.appendChild(img);
    // el.insertAdjacentElement('afterend', newBtn);
    console.log(`[Fullzapp EditMessageButton] ✅ Botão criado e adicionado ao DOM (${messageId})`);
    return newBtn;
}
function createDeleteMessageButton(el, messageId) {
    if (el.nextSibling && el.nextSibling.id === `deleteMessageButton-fullzapp-${messageId}`) {
        console.log(`[Fullzapp DeleteMessageButton] ⏭️ Botão já existe para ${messageId}, ignorando.`);
        return;
    }
    console.log(`[Fullzapp DeleteMessageButton] 🧩 Criando botão de delete message para ID: ${messageId}`);
    const newBtn = document.createElement('button');
    newBtn.id = `deleteMessageButton-fullzapp-${messageId}`;
    newBtn.title = 'Deletar Mensagem';
    newBtn.dataset.messageId = messageId;
    Object.assign(newBtn.style, {
        width: '20px',
        height: '10px',
        border: 'none',
        background: 'transparent',
        padding: '0',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    });
    newBtn.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const messageId = btn.dataset.messageId;
        console.log(`[Fullzapp DeleteMessageButton] 🖱️ Clique detectado no botão (${messageId})`);
        e.stopPropagation();
        if (messageId)
            writeTextInTextarea(messageId, 'delete');
    });
    const img = document.createElement('img');
    img.src = 'https://bucket.fullzapp.com/msg_features/public/delete.svg';
    img.alt = 'Delete';
    Object.assign(img.style, {
        width: '120%',
        height: '120%',
        objectFit: 'contain',
        display: 'block',
    });
    newBtn.appendChild(img);
    // el.insertAdjacentElement('afterend', newBtn);
    console.log(`[Fullzapp DeleteMessageButton] ✅ Botão criado e adicionado ao DOM (${messageId})`);
    return newBtn;
}
function createReplyButton(el, messageId) {
    if (el.nextSibling && el.nextSibling.id === `replyButton-fullzapp-${messageId}`) {
        console.log(`[Fullzapp ReplyButton] ⏭️ Botão já existe para ${messageId}, ignorando.`);
        return;
    }
    console.log(`[Fullzapp ReplyButton] 🧩 Criando botão de reply para ID: ${messageId}`);
    const newBtn = document.createElement('button');
    newBtn.id = `replyButton-fullzapp-${messageId}`;
    newBtn.title = 'Responder';
    newBtn.dataset.messageId = messageId;
    Object.assign(newBtn.style, {
        width: '20px',
        height: '10px',
        border: 'none',
        background: 'transparent',
        padding: '0',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    });
    newBtn.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const messageId = btn.dataset.messageId;
        console.log(`[Fullzapp ReplyButton] 🖱️ Clique detectado no botão (${messageId})`);
        e.stopPropagation();
        if (messageId)
            writeTextInTextarea(messageId, 'reply');
    });
    const img = document.createElement('img');
    img.src = 'https://bucket.fullzapp.com/msg_features/public/reply-svgrepo-com.svg';
    img.alt = 'Reply';
    Object.assign(img.style, {
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        display: 'block',
    });
    newBtn.appendChild(img);
    // el.insertAdjacentElement('afterend', newBtn);
    console.log(`[Fullzapp ReplyButton] ✅ Botão criado e adicionado ao DOM (${messageId})`);
    return newBtn;
}
function isInboundMessage(el) {
    const item = el.closest('.message-item');
    if (item?.querySelector('.chat-bubble-inbound'))
        return true;
    if (item?.querySelector('.chat-bubble-outbound'))
        return false;
    // fallback: layout class on the message-container ancestor
    return el.closest('.message-container')?.classList.contains('mr-auto') ?? false;
}
function createButtonsContainer(el, messageId) {
    if (el.nextSibling && el.nextSibling.id === `buttonsContainer-fullzapp-${messageId}`) {
        console.log(`[Fullzapp ReplyButton] ⏭️ Container já existe para ${messageId}, ignorando.`);
        return;
    }
    console.log(`[Fullzapp ReplyButton] 🧩 Criando container para ID: ${messageId}`);
    const newContainer = document.createElement('div');
    newContainer.id = `buttonsContainer-fullzapp-${messageId}`;
    newContainer.style.display = 'flex';
    newContainer.style.alignItems = 'center';
    newContainer.style.justifyContent = 'center';
    newContainer.style.marginLeft = '2px';
    newContainer.style.gap = '2px';
    const inbound = isInboundMessage(el);
    newContainer.appendChild(createReplyButton(el, messageId));
    if (!inbound) {
        newContainer.appendChild(createDeleteMessageButton(el, messageId));
        newContainer.appendChild(createEditButton(el, messageId));
    }
    el.insertAdjacentElement('afterend', newContainer);
    console.log(`[Fullzapp ReplyButton] ✅ Container criado e adicionado ao DOM (${messageId})`);
}
function replyButton() {
    // 🔥 Verifica se o painel já existe
    const panel = document.querySelector('#conversation-panel');
    if (!panel) {
        console.warn('[Fullzapp ReplyButton] ❌ Painel de conversa não encontrado. Tentando novamente em 500ms...');
        setTimeout(replyButton, 500); // tenta novamente
        return;
    }
    console.log('[Fullzapp ReplyButton] 🚀 Executando função replyButton()');
    const elements = panel.querySelectorAll('[id^="message-menu-btn-"]');
    console.log(`[Fullzapp ReplyButton] 🔍 Encontrados ${elements.length} elementos no painel.`);
    if (!elements.length)
        return;
    if (intersectionObserver) {
        console.log('[Fullzapp ReplyButton] 🔄 Desconectando IntersectionObserver anterior...');
        intersectionObserver.disconnect();
    }
    console.log('[Fullzapp ReplyButton] 🧠 Criando novo IntersectionObserver...');
    intersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                const el = entry.target;
                const parts = el.id.split('-');
                const messageId = parts[parts.length - 1] || '';
                console.log(`[Fullzapp ReplyButton] 👀 Elemento visível: ${messageId}`);
                createButtonsContainer(el, messageId);
                intersectionObserver?.unobserve(el);
            }
        }
    }, { root: panel, threshold: 0.1 });
    elements.forEach(el => {
        console.log(`[Fullzapp ReplyButton] 👁️ Observando elemento: ${el.id}`);
        intersectionObserver.observe(el);
    });
    console.log('[Fullzapp ReplyButton] 🟢 Observação iniciada com sucesso.');
}
// ✅ Observa o DOM inteiro até o painel existir
const observer_replyButton = new MutationObserver(replyButton);
observer_replyButton.observe(document.body, { childList: true, subtree: true });
// ✅ Executa assim que o DOM terminar de carregar
document.addEventListener('DOMContentLoaded', replyButton);
