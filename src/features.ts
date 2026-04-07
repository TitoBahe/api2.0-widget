type LangCode = "us" | "br" | "mx"
type FeatureKey = "contact" | "location" | "poll"

interface FeatureTexts { contact: string; location: string; poll: string }
interface FeatureMeta { label: string; description: string }

const brFeatures: FeatureTexts = {
    contact: `@Contato📬:\nNome do Contato: []\nOrganização: []\nNumero: []`,
    location: `@Localização🌎:\nTítulo: []\nlatitude: []\nlongitude: []`,
    poll: `@Enquete📊:\nNome: []\nOpções: []\nMultiplas Respostas(1): [0]`,
}

const usFeatures: FeatureTexts = {
    contact: `@Contact📬:\nContact Name: []\nOrganization: []\nNumber: []`,
    location: `@Location🌎:\nTitle: []\nlatitude: []\nlongitude: []`,
    poll: `@Poll📊:\nName: []\nOptions: []\nMultiple Answers(1): [0]`,
}

const mxFeatures: FeatureTexts = {
    contact: `@Contacto📬:\nNombre del Contacto: []\nOrganización: []\nNúmero: []`,
    location: `@Ubicación🌎:\nTítulo: []\nlatitude: []\nlongitude: []`,
    poll: `@Encuesta📊:\nNombre: []\nOpciones: []\nRespuestas Múltiples(1): [0]`,
}

const allFeatures: Record<LangCode, FeatureTexts> = { us: usFeatures, br: brFeatures, mx: mxFeatures }

const featuresMeta: Record<LangCode, Record<FeatureKey, FeatureMeta>> = {
    us: {
        contact: { label: "Contact", description: "Share contact information" },
        location: { label: "Location", description: "Send a location pin" },
        poll: { label: "Poll", description: "Create a poll" },
    },
    br: {
        contact: { label: "Contato", description: "Compartilhar informações de contato" },
        location: { label: "Localização", description: "Enviar uma localização" },
        poll: { label: "Enquete", description: "Criar uma enquete" },
    },
    mx: {
        contact: { label: "Contacto", description: "Compartir información de contacto" },
        location: { label: "Ubicación", description: "Enviar una ubicación" },
        poll: { label: "Encuesta", description: "Crear una encuesta" },
    },
}

const featureKeys: { key: FeatureKey; emoji: string }[] = [
    { key: "contact", emoji: "📬" },
    { key: "location", emoji: "🌎" },
    { key: "poll", emoji: "📊" },
]

const languages: { code: LangCode; flag: string }[] = [
    { code: "us", flag: "🇺🇸" },
    { code: "br", flag: "🇧🇷" },
    { code: "mx", flag: "🇲🇽" },
]

const uiStrings: Record<LangCode, { title: string; description: string; badge: string; copied: string }> = {
    us: { title: "Message Templates", description: "Click on a template below to copy it, then paste it into the GHL text area.", badge: "Click to copy to your clipboard", copied: "Copied!" },
    br: { title: "Modelos de Mensagem", description: "Clique em um modelo abaixo para copiá-lo, depois cole na área de texto do GHL.", badge: "Clique para copiar", copied: "Copiado!" },
    mx: { title: "Plantillas de Mensaje", description: "Haz clic en una plantilla para copiarla, luego pégala en el área de texto del GHL.", badge: "Haz clic para copiar", copied: "Copiado!" },
}
