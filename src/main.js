import "./style.css";
import { CONTENT } from "./content.js";

/* Lazy loaders: heavy PDF/QR libraries load only when a tool needs them */
let _pdfLib = null, _pdfjs = null, _qrcode = null;
async function getPdfLib() { if (!_pdfLib) _pdfLib = await import("pdf-lib"); return _pdfLib; }
async function getPdfJs() {
  if (!_pdfjs) {
    _pdfjs = await import("pdfjs-dist");
    _pdfjs.GlobalWorkerOptions.workerSrc = location.origin + "/pdf.worker.min.mjs";
  }
  return _pdfjs;
}
async function getQrcode() { if (!_qrcode) { const m = await import("qrcode-generator"); _qrcode = m.default || m; } return _qrcode; }
let _zip = null;
async function getZip() { if (!_zip) { const m = await import("jszip"); _zip = m.default || m; } return _zip; }

/* ---------------- data ---------------- */
const ICONS = {
  merge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/><path d="M12 8v8M8.5 12.5 12 16l3.5-3.5"/></svg>',
  split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7 20 19M8 17 20 5"/></svg>',
  compressPdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8v13H3V8"/><path d="m3 8 9-5 9 5-9 5-9-5Z"/><path d="M12 13v8M9.5 18.5 12 21l2.5-2.5"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m5 19 5-5 3 3 3-3 3 3"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/></svg>',
  conv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m5 19 5-5 3 3 3-3 3 3"/><path d="M14 9h7M14 13h7"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14M5 12h14M5 18h8"/></svg>',
  words: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 12 4l8 16"/><path d="M7 14h10"/></svg>',
  vat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h13a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M4 8h16M8 21h8"/><path d="M8.5 11.5h7"/></svg>',
  pass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.6" fill="currentColor" stroke="none"/></svg>',
  bmi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M5 8a7 7 0 0 1 14 0v13H5V8Z"/><path d="M12 10v4M9.5 12h5"/></svg>',
  salary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="13" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg>',
  mortgage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v4h4"/><path d="M7 13h10M7 17h7"/></svg>',
  ppt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v3M12 19H8m4 0h4"/></svg>',
  xls: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 10v10M15 10v10"/></svg>',
  imgc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m5 19 5-5 3 3 3-3 3 3"/><path d="M14 9h7M14 13h7"/></svg>',
  md: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l3 3-3 3M12 17l3-3-3-3"/><path d="M17 17h3"/></svg>',
  html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4M16 8l4 4-4 4"/></svg>',
  audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>',
  zip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 20V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13"/><path d="M10 2h4M12 5v3m0 3v3m0 3v2"/></svg>',
  epub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  fontcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 10 4l6 16M6.5 14h7M14 20l4-8 4 8M15.8 17h4.4"/></svg>',
  textw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14M5 12h14M5 18h8"/><path d="M18 15l2 2-2 2"/></svg>',
};

const CATS = [
  { id: "documenti", label: "PDF e documenti" },
  { id: "immagini", label: "Immagini" },
  { id: "audio", label: "Audio" },
  { id: "video", label: "Video" },
  { id: "archivi", label: "Archivi" },
  { id: "utilita", label: "Testo e calcoli" },
];
const TOOLS = [
  { id: "merge-pdf", cat: "documenti", name: "Unisci PDF", desc: "Metti più PDF in un solo file, nell'ordine che scegli tu.", icon: "merge", kind: "files", accept: ".pdf,application/pdf", multiple: true, drop: "Trascina qui i PDF da unire", run: "Unisci i PDF", out: "PDF-unito", reorder: true, action: "merge" },
  { id: "split-pdf", cat: "documenti", name: "Dividi PDF", desc: "Estrai pagine o intervalli e scarica un file per parte.", icon: "split", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF da dividere", run: "Dividi il PDF", out: "PDF-diviso", action: "split" },
  { id: "compress-pdf", cat: "documenti", name: "Comprimi PDF", desc: "Riduci il peso del PDF. Puoi scegliere quanto comprimere.", icon: "compressPdf", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF da comprimere", run: "Comprimi il PDF", out: "PDF-compresso", action: "compressPdf" },
  { id: "compress-image", cat: "immagini", name: "Comprimi immagine", desc: "Riduci il peso di foto e immagini. Scegli qualità e formato.", icon: "img", kind: "files", accept: "image/png,image/jpeg,image/webp", multiple: true, drop: "Trascina qui le immagini", run: "Comprimi le immagini", out: "immagine", action: "compressImg" },
  { id: "convert-image-pdf", cat: "immagini", name: "Immagine in PDF", desc: "Trasforma foto e immagini in un PDF, una pagina per immagine.", icon: "conv", kind: "conv" },
  { id: "pdf-to-word", cat: "documenti", name: "PDF in Word", desc: "Estrai il testo dal PDF e crea un documento Word modificabile.", icon: "doc", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF", run: "Crea documento Word", out: "documento-word", action: "pdfToWord" },
  { id: "pdf-to-ppt", cat: "documenti", name: "PDF in presentazione", desc: "Ogni pagina del PDF diventa una diapositiva con immagine e testo.", icon: "ppt", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF", run: "Crea presentazione", out: "presentazione", action: "pdfToPpt" },
  { id: "pdf-to-excel", cat: "documenti", name: "PDF in Excel", desc: "Tabelle e righe di testo dal PDF in un foglio Excel.", icon: "xls", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF", run: "Crea foglio Excel", out: "foglio-excel", action: "pdfToExcel" },
  { id: "convert-image", cat: "immagini", name: "Converti immagine", desc: "JPG, PNG, WebP, AVIF e SVG in ingresso; scegli JPG, PNG, WebP o SVG in uscita.", icon: "imgc", kind: "files", accept: "image/png,image/jpeg,image/webp,image/avif,image/svg+xml,.avif,.svg", multiple: true, drop: "Trascina qui le immagini", run: "Converti le immagini", out: "immagine-convertita", action: "convertImg" },
  { id: "markdown-html", cat: "documenti", name: "Markdown in HTML", desc: "Scrivi in Markdown e scarica la pagina HTML pronta.", icon: "md", kind: "calc", calc: "markdown" },
  { id: "html-pdf", cat: "documenti", name: "HTML in PDF", desc: "Incolla il codice HTML e stampalo come PDF dal browser.", icon: "html", kind: "html" },
  { id: "text-word", cat: "documenti", name: "Testo in Word", desc: "Scrivi il testo qui e scaricalo come documento Word.", icon: "textw", kind: "textword" },
  { id: "pdf-to-text", cat: "documenti", name: "PDF in testo", desc: "Estrai il testo da un PDF e scaricalo come file .txt.", icon: "text", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF", run: "Estrai il testo", out: "testo-estratto", action: "pdfToText" },
  { id: "qr", cat: "utilita", name: "Generatore QR", desc: "Crea un codice QR da un link o un testo e scaricalo in PNG.", icon: "qr", kind: "qr" },
  { id: "password", cat: "utilita", name: "Generatore password", desc: "Password lunghe e sicure, create sul tuo dispositivo.", icon: "pass", kind: "password" },
  { id: "bmi", cat: "utilita", name: "Calcolatore IMC", desc: "Indice di massa corporea: peso e altezza, con categoria.", icon: "bmi", kind: "calc", calc: "bmi" },
  { id: "salary", cat: "utilita", name: "Stipendio orario", desc: "Da stipendio annuo o mensile a paga oraria (e viceversa).", icon: "salary", kind: "calc", calc: "salary" },
  { id: "mortgage", cat: "utilita", name: "Calcolatore mutuo", desc: "Importo, tasso e anni: scopri la rata mensile.", icon: "mortgage", kind: "calc", calc: "mortgage" },
  { id: "vat", cat: "utilita", name: "Calcolatore IVA", desc: "Da netto a lordo e da lordo a netto, con aliquota a scelta.", icon: "vat", kind: "calc", calc: "vat" },
  { id: "word-counter", cat: "utilita", name: "Conta parole", desc: "Parole, caratteri, frasi e tempo di lettura del tuo testo.", icon: "words", kind: "calc", calc: "words" },
  { id: "percentage", cat: "utilita", name: "Calcolatore percentuali", desc: "Percentuale di un numero, variazioni e sconti.", icon: "percent", kind: "calc", calc: "percentage" },
  { id: "convert-audio", cat: "audio", name: "Converti audio", desc: "M4A, WAV, MP3, OGG, OPUS, FLAC e AAC in MP3, WAV o OGG. Nel browser.", icon: "audio", kind: "files", accept: "audio/*,.m4a,.wav,.mp3,.ogg,.opus,.flac,.aac", acceptKind: "audio", multiple: true, drop: "Trascina qui i file audio", run: "Converti l'audio", out: "audio-convertito", action: "convertAudio" },
  { id: "convert-video", cat: "video", name: "Converti video", desc: "MP4, MOV, WebM, MKV e AVI in MP3, WAV, GIF o MP4. Nel browser, senza server.", icon: "video", kind: "files", accept: "video/*,.mp4,.mov,.webm,.mkv,.avi", acceptKind: "video", multiple: false, drop: "Trascina qui il video", run: "Converti il video", out: "video-convertito", action: "convertVideo" },
  { id: "zip-tool", cat: "archivi", name: "Comprimi ed estrai ZIP", desc: "Crea un archivio ZIP dai tuoi file, oppure estrai un ZIP già pronto.", icon: "zip", kind: "files", accept: "", acceptKind: "any", multiple: true, drop: "Trascina qui i file", run: "Comprimi in ZIP", out: "archivio", action: "zipTool" },
  { id: "epub-to-pdf", cat: "documenti", name: "EPUB in PDF", desc: "Il testo di un ebook EPUB diventa un PDF leggibile. Nel browser.", icon: "epub", kind: "files", accept: ".epub", acceptKind: "epub", multiple: false, drop: "Trascina qui il file EPUB", run: "Crea PDF dall'EPUB", out: "ebook-pdf", action: "epubToPdf" },
  { id: "pdf-to-epub", cat: "documenti", name: "PDF in EPUB (ebook)", desc: "Il testo del PDF diventa un ebook EPUB per lettori ed app.", icon: "epub", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF", run: "Crea ebook EPUB", out: "ebook", action: "pdfToEpub" },
  { id: "pdf-to-jpg", cat: "immagini", name: "PDF in JPG", desc: "Ogni pagina del PDF diventa un’immagine JPG o PNG ad alta qualità.", icon: "imgc", kind: "files", accept: ".pdf,application/pdf", multiple: false, drop: "Trascina qui il PDF", run: "Converti in JPG", out: "pagina", action: "pdfToJpg" },
  { id: "font-case", cat: "utilita", name: "Converti caratteri", desc: "Maiuscolo, minuscolo, Titolo, camelCase e altro. Con download.", icon: "fontcase", kind: "calc", calc: "case" },
];


/* Dedicated conversion pages (SEO): same tool, preset format. Not shown as home tiles. */
const VARIANTS = [
  { slug: "wav-in-mp3", parent: "convert-audio", from: "WAV", to: "MP3", exts: [".wav"], select: "#auFormat", value: "mp3" },
  { slug: "m4a-in-mp3", parent: "convert-audio", from: "M4A", to: "MP3", exts: [".m4a"], select: "#auFormat", value: "mp3" },
  { slug: "ogg-in-mp3", parent: "convert-audio", from: "OGG", to: "MP3", exts: [".ogg"], select: "#auFormat", value: "mp3" },
  { slug: "opus-in-mp3", parent: "convert-audio", from: "OPUS", to: "MP3", exts: [".opus"], select: "#auFormat", value: "mp3" },
  { slug: "mp3-in-wav", parent: "convert-audio", from: "MP3", to: "WAV", exts: [".mp3"], select: "#auFormat", value: "wav" },
  { slug: "mp3-in-ogg", parent: "convert-audio", from: "MP3", to: "OGG", exts: [".mp3"], select: "#auFormat", value: "ogg" },
  { slug: "mp4-in-mp3", parent: "convert-video", from: "MP4", to: "MP3", exts: [".mp4"], select: "#viFormat", value: "mp3" },
  { slug: "mp4-in-wav", parent: "convert-video", from: "MP4", to: "WAV", exts: [".mp4"], select: "#viFormat", value: "wav" },
  { slug: "mov-in-mp3", parent: "convert-video", from: "MOV", to: "MP3", exts: [".mov"], select: "#viFormat", value: "mp3" },
  { slug: "mp4-in-gif", parent: "convert-video", from: "MP4", to: "GIF", exts: [".mp4"], select: "#viFormat", value: "gif" },
  { slug: "mov-in-mp4", parent: "convert-video", from: "MOV", to: "MP4", exts: [".mov"], select: "#viFormat", value: "mp4" },
  { slug: "webp-in-png", parent: "convert-image", from: "WEBP", to: "PNG", exts: [".webp"], select: "#cvFormat", value: "image/png" },
  { slug: "webp-in-jpg", parent: "convert-image", from: "WEBP", to: "JPG", exts: [".webp"], select: "#cvFormat", value: "image/jpeg" },
  { slug: "avif-in-jpg", parent: "convert-image", from: "AVIF", to: "JPG", exts: [".avif"], select: "#cvFormat", value: "image/jpeg" },
  { slug: "avif-in-png", parent: "convert-image", from: "AVIF", to: "PNG", exts: [".avif"], select: "#cvFormat", value: "image/png" },
  { slug: "svg-in-png", parent: "convert-image", from: "SVG", to: "PNG", exts: [".svg"], select: "#cvFormat", value: "image/png" },
  { slug: "png-in-jpg", parent: "convert-image", from: "PNG", to: "JPG", exts: [".png"], select: "#cvFormat", value: "image/jpeg" },
  { slug: "jpg-in-png", parent: "convert-image", from: "JPG", to: "PNG", exts: [".jpg", ".jpeg"], select: "#cvFormat", value: "image/png" },
  { slug: "png-in-webp", parent: "convert-image", from: "PNG", to: "WebP", exts: [".png"], select: "#cvFormat", value: "image/webp" },
  { slug: "jpg-in-webp", parent: "convert-image", from: "JPG", to: "WebP", exts: [".jpg", ".jpeg"], select: "#cvFormat", value: "image/webp" },
  { slug: "png-in-svg", parent: "convert-image", from: "PNG", to: "SVG", exts: [".png"], select: "#cvFormat", value: "image/svg+xml" },
  { slug: "jpg-in-svg", parent: "convert-image", from: "JPG", to: "SVG", exts: [".jpg", ".jpeg"], select: "#cvFormat", value: "image/svg+xml" },
  { slug: "pdf-in-png", parent: "pdf-to-jpg", from: "PDF", to: "PNG", exts: [".pdf"], select: "#pdfImgFormat", value: "image/png" },
  { slug: "comprimi-jpg", parent: "compress-image", name: "Comprimi immagini in JPG", to: "JPG", select: "#imgFormat", value: "image/jpeg" },
  { slug: "comprimi-png", parent: "compress-image", name: "Comprimi immagini in PNG", to: "PNG", select: "#imgFormat", value: "image/png" },
  { slug: "comprimi-webp", parent: "compress-image", name: "Comprimi immagini in WebP", to: "WebP", select: "#imgFormat", value: "image/webp" },
  { slug: "crea-zip", parent: "zip-tool", name: "Crea file ZIP", zipMode: "create", to: "ZIP" },
  { slug: "estrai-zip", parent: "zip-tool", name: "Estrai file ZIP", zipMode: "extract", to: "file estratti" },
  { slug: "testo-in-maiuscolo", parent: "font-case", name: "Testo in MAIUSCOLO", presetCalc: "upper" },
  { slug: "testo-in-minuscolo", parent: "font-case", name: "Testo in minuscolo", presetCalc: "lower" },
  { slug: "testo-titolo", parent: "font-case", name: "Testo Titolo (prima lettera maiuscola)", presetCalc: "title" },
  { slug: "testo-camelcase", parent: "font-case", name: "Testo in camelCase", presetCalc: "camel" },
  { slug: "testo-snake-case", parent: "font-case", name: "Testo in snake_case", presetCalc: "snake" },
  { slug: "testo-kebab-case", parent: "font-case", name: "Testo in kebab-case", presetCalc: "kebab" },
];
function variantName(v) { return v.name || (v.from && v.to ? `${v.from} in ${v.to}` : v.slug); }
function variantDesc(v) {
  if (v.desc) return v.desc;
  if (v.from && v.to) return `Converti ${v.from} in ${v.to} gratis nel browser. Formato già impostato su ${v.to}: aggiungi il file e scarica il risultato. Nessun server, nessuna registrazione: i file restano sul tuo dispositivo.`;
  return `${variantName(v)} gratis nel browser. I file restano sul tuo computer, senza registrazione.`;
}
function variantTitle(v) { return v.title || `${variantName(v)} gratis online — LestoFatto`; }

const BASE_META = {
  title: "LestoFatto — Strumenti gratis nel browser",
  desc: "Strumenti gratis nel browser: unisci PDF, dividi PDF, comprimi PDF, converti immagini, audio, video e documenti, crea ZIP, codice QR, password e calcolatori. I file restano sul tuo computer.",
};
const TOOL_META = {
  "merge-pdf": { title: "Unisci PDF gratis online — LestoFatto", desc: "Unisci più PDF in un unico file gratis, nel browser. Ordina le pagine come vuoi, senza registrazione. I file restano sul tuo computer." },
  "split-pdf": { title: "Dividi PDF gratis online — LestoFatto", desc: "Dividi un PDF per intervalli di pagine o una pagina per file, gratis nel browser. Nessun invio a server, nessuna registrazione." },
  "compress-pdf": { title: "Comprimi PDF gratis online — LestoFatto", desc: "Riduci il peso di un PDF gratis nel browser. Tre livelli di compressione. I documenti restano sul tuo dispositivo." },
  "compress-image": { title: "Comprimi immagini gratis online — LestoFatto", desc: "Comprimi foto e immagini JPG, PNG e WebP gratis nel browser. Qualità regolabile, nessuna registrazione." },
  "convert-image-pdf": { title: "Converti immagini in PDF gratis — LestoFatto", desc: "Trasforma JPG, PNG e WebP in PDF, una pagina per immagine. Gratis nel browser, i file non lasciano il tuo computer." },
  "pdf-to-text": { title: "Estrai testo da PDF gratis — LestoFatto", desc: "Estrai il testo da un PDF e scaricalo come file .txt, gratis nel browser. Nessun invio a server." },
  "qr": { title: "Generatore QR gratis online — LestoFatto", desc: "Crea un codice QR da link o testo e scaricalo in PNG, gratis nel browser. Dimensioni e colore personalizzabili." },
  "password": { title: "Generatore password sicure gratis — LestoFatto", desc: "Genera password lunghe e sicure sul tuo dispositivo. Lunghezza e caratteri a scelta, con indicatore di forza." },
  "bmi": { title: "Calcolatore IMC online gratis — LestoFatto", desc: "Calcola l'indice di massa corporea da peso e altezza, con categoria e peso ideale indicativo. Gratis, in tempo reale." },
  "salary": { title: "Calcolatore stipendio orario — LestoFatto", desc: "Converti stipendio annuo e mensile in paga oraria (e viceversa) con ore e settimane personalizzabili." },
  "mortgage": { title: "Calcolatore mutuo: rata mensile — LestoFatto", desc: "Simula la rata del mutuo da importo, tasso e durata. Interessi totali e costo complessivo in tempo reale." },
  "percentage": { title: "Calcolatore percentuali gratis — LestoFatto", desc: "Percentuale di un numero, variazione percentuale e calcolo sconto. Risultati in tempo reale, gratis." },
  "vat": { title: "Calcolatore IVA gratis online — LestoFatto", desc: "Calcola IVA, netto e lordo con aliquote 4%, 5%, 10% e 22%. Da netto a lordo e da lordo a netto." },
  "word-counter": { title: "Conta parole online gratis — LestoFatto", desc: "Conta parole, caratteri, frasi e paragrafi del tuo testo. Stima del tempo di lettura inclusa." },
  "pdf-to-word": { title: "PDF in Word gratis online — LestoFatto", desc: "Converti un PDF in documento Word modificabile: il testo viene estratto e impaginato nel browser. Gratis, senza server." },
  "pdf-to-ppt": { title: "PDF in PowerPoint gratis — LestoFatto", desc: "Ogni pagina del PDF diventa una diapositiva con immagine e testo. Presentazione .pptx creata nel browser, gratis." },
  "pdf-to-excel": { title: "PDF in Excel gratis online — LestoFatto", desc: "Righe di testo e tabelle dal PDF in un foglio Excel .xlsx, gratis nel browser. I file restano sul tuo computer." },
  "convert-image": { title: "Converti immagine JPG PNG WebP SVG gratis — LestoFatto", desc: "Converti JPG, PNG, WebP, AVIF e SVG in JPG, PNG, WebP o SVG, gratis nel browser. Le foto HEIC vanno prima salvate come JPG." },
  "markdown-html": { title: "Markdown in HTML gratis — LestoFatto", desc: "Scrivi in Markdown e scarica la pagina HTML pronta, con anteprima in tempo reale. Gratis nel browser." },
  "html-pdf": { title: "HTML in PDF gratis online — LestoFatto", desc: "Incolla il codice HTML e salvalo come PDF dal browser con Ctrl+P. Gratis, senza server." },
  "text-word": { title: "Testo in Word gratis online — LestoFatto", desc: "Scrivi o incolla il testo e scaricalo come documento Word .docx, gratis nel browser." },
  "convert-audio": { title: "Converti audio MP3 WAV OGG gratis — LestoFatto", desc: "M4A, WAV, MP3, OGG, OPUS, FLAC e AAC in MP3, WAV o OGG, gratis nel browser con FFmpeg. Nessun invio a server." },
  "convert-video": { title: "Converti video MP4 MOV WebM in MP3 GIF gratis — LestoFatto", desc: "Estrai audio MP3/WAV da MP4, MOV, WebM, MKV e AVI, crea GIF o converti in MP4, gratis nel browser senza server." },
  "zip-tool": { title: "Crea ed estrai file ZIP gratis — LestoFatto", desc: "Comprimi più file in un archivio ZIP o estrai un ZIP esistente, gratis nel browser. Privacy totale." },
  "epub-to-pdf": { title: "EPUB in PDF gratis online — LestoFatto", desc: "Converti il testo di un ebook EPUB in PDF leggibile, gratis nel browser. Senza server ne registrazione." },
  "pdf-to-epub": { title: "PDF in EPUB ebook gratis — LestoFatto", desc: "Trasforma il testo di un PDF in ebook EPUB per lettori ed app di lettura, gratis nel browser." },
  "pdf-to-jpg": { title: "PDF in JPG o PNG gratis online — LestoFatto", desc: "Ogni pagina del PDF diventa un’immagine JPG o PNG ad alta qualità, gratis nel browser senza server." },
  "font-case": { title: "Converti maiuscolo minuscolo gratis — LestoFatto", desc: "Trasforma il testo in MAIUSCOLO, minuscolo, Titolo, camelCase, snake_case e scarica il risultato." },
};
function setMeta(title, desc, path) {
  document.title = title;
  const set = (sel, attr, val) => { const e = document.querySelector(sel); if (e) e.setAttribute(attr, val); };
  set('meta[name="description"]', "content", desc);
  set('meta[property="og:title"]', "content", title);
  set('meta[property="og:description"]', "content", desc);
  set('meta[name="twitter:title"]', "content", title);
  set('meta[name="twitter:description"]', "content", desc);
  const url = "https://lestofatto.it" + path;
  set('meta[property="og:url"]', "content", url);
  set('link[rel="canonical"]', "href", url);
  let ld = document.querySelector('#tool-schema');
  if (ld) ld.remove();
  ld = document.createElement("script");
  ld.type = "application/ld+json"; ld.id = "tool-schema";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "WebApplication",
    name: title.replace(/ — LestoFatto$/, ""), url,
    applicationCategory: "UtilitiesApplication", operatingSystem: "Web",
    inLanguage: "it-IT", isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    description: desc,
  });
  document.head.appendChild(ld);
}

const FAQS = [
  ["I miei file sono sicuri?", "Sì. Tutti gli strumenti lavorano solo sul tuo computer, nel browser. Nessun file viene inviato a un server. Chiudi la scheda e tutto sparisce."],
  ["Devo registrarmi o pagare?", "No. Nessun account, nessuna email, nessun costo e nessun limite di utilizzo."],
  ["Come creo un codice QR?", "Apri «Generatore QR», scrivi il link o il testo, scegli dimensione e colore, poi scarica il PNG. Il codice si aggiorna mentre scrivi."],
  ["Quanto è sicura la password generata?", "Molto. Viene creata sul tuo dispositivo con un generatore casuale sicuro del browser. Non viene mai salvata né inviata a nessuno. Copiala e conservala in un luogo sicuro."],
  ["Funziona da telefono?", "Sì. Tutti gli strumenti si adattano allo schermo del telefono e puoi trascinare o scegliere i file con il dito."],
  ["I PDF perdono qualità?", "No per unione e divisione: le pagine sono copiate senza modifiche. La compressione invece riduce il peso e può abbassare leggermente la qualità delle immagini: scegli tu il livello."],
];

/* ---------------- state ---------------- */
const state = { tool: null, files: [], urls: [] };
let currentTool = null;
let currentVariant = null;

/* ---------------- dom ---------------- */
const $ = (s) => document.querySelector(s);
const tilesEl = $("#tiles"), toolSec = $("#tool"), tilesWrap = $(".tiles-wrap");
const fileTool = $("#fileTool"), qrTool = $("#qrTool"), passTool = $("#passTool"), calcTool = $("#calcTool");
const htmlTool = $("#htmlTool"), textWordTool = $("#textWordTool");
const drop = $("#drop"), input = $("#input"), panel = $("#panel"), list = $("#list");
const convTool = $("#convTool"), convDrop = $("#convDrop"), convPanel = $("#convPanel");
const convFiles = []; const convUrls = []; 

/* ---------------- helpers ---------------- */
const fmtSize = (b) => b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`;
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => parseFloat(String(v).replace(/\s/g, "").replace(",", "."));
const eur = (v) => v.toLocaleString("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
const sanitize = (s) => (s || "").replace(/[\\/:*?"<>|]/g, "").trim();
const okNum = (x) => typeof x === "number" && isFinite(x);
/* Nome unico: se esiste gia aggiunge -2, -3... senza mai sovrascrivere un file. */
function uniqueName(name, used) {
  if (!used.has(name)) return name;
  const dot = name.lastIndexOf(".");
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  let k = 2;
  while (used.has(`${stem}-${k}${ext}`)) k++;
  return `${stem}-${k}${ext}`;
}

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 320); }, 2600);
}
function setStatus(msg, kind = "") { const s = $("#status"); s.textContent = msg; s.className = "status " + kind; }
function setBar(p) { const b = $(".bar"), f = $("#barFill"); b.classList.toggle("show", p > 0); f.style.width = p + "%"; if (p >= 100) setTimeout(() => setBar(0), 700); }
function trackUrl(u) { state.urls.push(u); return u; }
function clearResults() {
  state.urls.forEach((u) => URL.revokeObjectURL(u)); state.urls = [];
  $("#results").innerHTML = "";
}
/* Le anteprime sono Blob URL: vanno liberate quando il file esce dall'elenco. */
function releaseThumbs(items = state.files) {
  items.forEach((f) => { if (f.thumb && f.thumb.startsWith("blob:")) URL.revokeObjectURL(f.thumb); f.thumb = null; });
}
function addResult(url, name, sub) {
  const a = document.createElement("a");
  a.className = "result"; a.href = url; a.download = name;
  a.innerHTML = `<span class="res-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v4h4"/></svg></span><span class="res-txt"><b>${esc(name)}</b><small>${esc(sub)}</small></span><span class="res-dl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"/></svg> Scarica</span>`;
  $("#results").appendChild(a);
}

/* ---------------- reveal ---------------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

$("#faqList").innerHTML = FAQS.map(([q, a]) =>
  `<details class="reveal"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
document.querySelectorAll("#faqList .reveal").forEach((el) => io.observe(el));

/* ---------------- tiles ---------------- */
let activeCat = "all";
const tileHtml = (t, i) => `
    <a class="tile reveal in" href="/${t.id}" style="--d:${i * 50}ms">
      <span class="tile-ico">${ICONS[t.icon]}</span>
      <span class="tile-name">${esc(t.name)}</span>
      <span class="tile-desc">${esc(t.desc)}</span>
      <span class="tile-go">Apri →</span>
    </a>`;
function renderCatBar() {
  const bar = $("#catBar"); if (!bar) return;
  bar.innerHTML = `<button type="button" data-cat="all" class="${activeCat === "all" ? "on" : ""}">Tutti</button>` +
    CATS.map((c) => `<button type="button" data-cat="${c.id}" class="${activeCat === c.id ? "on" : ""}">${esc(c.label)}</button>`).join("");
  bar.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => { activeCat = b.dataset.cat; renderCatBar(); renderTiles($("#search")?.value || ""); }));
}
function renderTiles(filter = "") {
  const q = filter.trim().toLowerCase();
  const base = activeCat === "all" ? TOOLS : TOOLS.filter((t) => t.cat === activeCat);
  const items = base.filter((t) => !q || (t.name + " " + t.desc).toLowerCase().includes(q));
  if (!items.length) { tilesEl.innerHTML = `<p class="empty">Nessuno strumento trovato per «${esc(filter)}». Prova con “PDF” o “QR”.</p>`; return; }
  if (q || activeCat !== "all") { tilesEl.innerHTML = `<div class="tiles">${items.map((t, i) => tileHtml(t, i)).join("")}</div>`; return; }
  let idx = 0;
  tilesEl.innerHTML = CATS.map((c) => {
    const ts = TOOLS.filter((t) => t.cat === c.id);
    if (!ts.length) return "";
    return `<section class="cat-sec reveal in"><div class="cat-head"><h2>${esc(c.label)}</h2></div><div class="tiles">${ts.map((t) => tileHtml(t, idx++)).join("")}</div></section>`;
  }).join("");
}
renderCatBar();
renderTiles();
$("#search").addEventListener("input", (e) => renderTiles(e.target.value));

/* ---------------- open / close tools ---------------- */
function openTool(id, variantSlug = null) {
  currentVariant = variantSlug ? (VARIANTS.find((v) => v.slug === variantSlug) || null) : null;
  currentTool = TOOLS.find((t) => t.id === id);
  releaseThumbs(); state.files = []; clearResults(); input.value = "";
  $("#status").textContent = ""; setBar(0);
  $("#toolTitle").textContent = currentVariant ? variantName(currentVariant) : currentTool.name;
  $("#toolDesc").textContent = currentVariant ? variantDesc(currentVariant) : currentTool.desc;

  fileTool.hidden = currentTool.kind !== "files";
  convTool.hidden = currentTool.kind !== "conv";
  qrTool.hidden = currentTool.kind !== "qr";
  passTool.hidden = currentTool.kind !== "password";
  calcTool.hidden = currentTool.kind !== "calc";
  htmlTool.hidden = currentTool.kind !== "html";
  textWordTool.hidden = currentTool.kind !== "textword";

  if (currentTool.kind === "files") setupFileTool(currentTool);
  if (currentTool.kind === "conv") setupConv();
  if (currentTool.kind === "qr") setupQr();
  if (currentTool.kind === "password") setupPassword();
  if (currentTool.kind === "calc") setupCalc(currentTool.calc);
  if (currentTool.kind === "html") setupHtml();
  if (currentTool.kind === "textword") setupTextWord();
  renderSeo(currentTool);
  if (currentVariant) setMeta(variantTitle(currentVariant), variantDesc(currentVariant), "/" + currentVariant.slug);
  else {
    const meta = TOOL_META[currentTool.id];
    if (meta) setMeta(meta.title, meta.desc, "/" + currentTool.id);
  }

  toolSec.hidden = false; tilesWrap.hidden = true;
  const heroSec = document.querySelector("#heroSec"); if (heroSec) heroSec.hidden = true;
  document.querySelectorAll(".how,.trust,.faq").forEach((el) => { el.hidden = true; });
  toolSec.scrollIntoView({ behavior: "smooth", block: "start" });
}
$("#back").addEventListener("click", () => {
  toolSec.hidden = true; tilesWrap.hidden = false;
  const heroSec2 = document.querySelector("#heroSec"); if (heroSec2) heroSec2.hidden = false;
  document.querySelectorAll(".how,.trust,.faq").forEach((el) => { el.hidden = false; });
  setMeta(BASE_META.title, BASE_META.desc, "/");
  history.replaceState(null, "", "/");
  tilesWrap.scrollIntoView({ behavior: "smooth" });
});

/* ---------------- file tools ---------------- */
function setupFileTool(tool) {
  $("#dropTitle").textContent = tool.drop;
  $("#runLabel").textContent = tool.run;
  $("#outName").value = tool.out;
  input.accept = tool.accept; input.multiple = !!tool.multiple;
  renderList();
  buildOptions(tool);
  applyVariantPreset();
}
function applyVariantPreset() {
  if (!currentVariant) return;
  if (currentVariant.select) {
    const el = $(currentVariant.select);
    if (el) {
      el.value = currentVariant.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      el.disabled = true;
    }
  }
  if (currentVariant.zipMode) {
    const r = document.querySelector(`input[name=zipMode][value="${currentVariant.zipMode}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    document.querySelectorAll("input[name=zipMode]").forEach((x) => { x.disabled = true; });
  }
}

function buildOptions(tool) {
  const box = $("#options"); box.innerHTML = "";
  if (tool.action === "split") {
    box.innerHTML = `<div class="opts">
      <label><input type="radio" name="splitMode" value="ranges" checked /> Intervalli (es. 1-3, 5)</label>
      <label><input type="radio" name="splitMode" value="each" /> Una pagina per file</label></div>
      <label class="field" id="rangeField"><span>Pagine da includere</span><input id="splitRanges" type="text" placeholder="1-3, 5, 8-10" autocomplete="off" /></label>`;
    box.querySelectorAll("input[name=splitMode]").forEach((r) => r.addEventListener("change", () => {
      $("#rangeField").style.display = box.querySelector("input[name=splitMode]:checked").value === "ranges" ? "" : "none";
    }));
  }
  if (tool.action === "compressPdf") {
    box.innerHTML = `<label class="field"><span>Livello di compressione</span>
      <select id="pdfLevel"><option value="high">Consigliata (peso minore, qualità buona)</option><option value="max">Massima (peso minimo, qualità più bassa)</option><option value="low">Leggera (peso poco minore, qualità massima)</option></select></label>`;
  }
  if (tool.action === "compressImg") {
    box.innerHTML = `<div class="opts-row">
      <label class="field"><span>Qualità</span><input id="imgQuality" type="range" min="10" max="100" value="70" /><b id="imgQualityVal">70%</b></label>
      <label class="field"><span>Formato di uscita</span><select id="imgFormat"><option value="image/jpeg">JPG — più leggero</option><option value="image/png">PNG — senza perdita</option><option value="image/webp">WebP — moderno</option></select></label></div>`;
    const r = box.querySelector("#imgQuality");
    r.addEventListener("input", () => box.querySelector("#imgQualityVal").textContent = r.value + "%");
  }
  if (tool.action === "convertAudio") {
    box.innerHTML = `<label class="field"><span>Formato di uscita</span><select id="auFormat"><option value="mp3">MP3 — per telefoni, auto e ovunque</option><option value="wav">WAV — senza perdita, file più grande</option><option value="ogg">OGG — leggero, per web e app</option></select></label>
    <p class="hint">La prima conversione carica il motore audio-video (circa 30 MB): può richiedere qualche secondo. I file restano sul tuo computer.</p>`;
  }
  if (tool.action === "convertVideo") {
    box.innerHTML = `<label class="field"><span>Formato di uscita</span><select id="viFormat"><option value="mp3">MP3 — solo l’audio del video</option><option value="wav">WAV — solo l’audio, senza perdita</option><option value="gif">GIF — animazione breve del video</option><option value="mp4">MP4 — video ricodificato</option></select></label>
    <p class="hint">La prima conversione carica il motore audio-video (circa 30 MB). Per video lunghi o pesanti può volerci un po’: i file non lasciano mai il dispositivo.</p>`;
  }
  if (tool.action === "zipTool") {
    box.innerHTML = `<div class="opts"><label><input type="radio" name="zipMode" value="create" checked /> Crea ZIP dai file aggiunti</label><label><input type="radio" name="zipMode" value="extract" /> Estrai un archivio ZIP</label></div>
    <p class="hint">In modalità estrazione aggiungi un solo file .zip: otterrai tutti i file contenuti, scaricabili uno a uno. Le cartelle non vengono create, i file sono in piano.</p>`;
    // Il pulsante deve dire cosa succede davvero, anche sulle pagine /crea-zip e /estrai-zip.
    const updateZipLabel = () => {
      const mode = box.querySelector("input[name=zipMode]:checked")?.value || "create";
      $("#runLabel").textContent = mode === "extract" ? "Estrai i file" : tool.run;
    };
    box.querySelectorAll("input[name=zipMode]").forEach((r) => r.addEventListener("change", updateZipLabel));
    updateZipLabel();
  }
  if (tool.action === "pdfToJpg") {
    box.innerHTML = `<label class="field"><span>Formato di ogni pagina</span><select id="pdfImgFormat"><option value="image/jpeg">JPG — file più leggero</option><option value="image/png">PNG — senza perdita</option></select></label>`;
    // Il pulsante deve nominare il formato scelto, non sempre JPG.
    const updatePdfImgLabel = () => {
      $("#runLabel").textContent = $("#pdfImgFormat").value === "image/png" ? "Converti in PNG" : "Converti in JPG";
    };
    $("#pdfImgFormat").addEventListener("change", updatePdfImgLabel);
    updatePdfImgLabel();
  }
  if (tool.action === "convertImg") {
    box.innerHTML = `<div class="opts-row">
      <label class="field"><span>Formato di uscita: JPG, PNG, WebP o SVG</span><select id="cvFormat"><option value="image/png">PNG — senza perdita</option><option value="image/jpeg">JPG — più leggero</option><option value="image/webp">WebP — moderno</option><option value="image/svg+xml">SVG — contiene l’immagine (non vettoriale)</option></select></label>
      <label class="field"><span>Qualità (solo JPG e WebP)</span><input id="cvQuality" type="range" min="10" max="100" value="90" /><b id="cvQualityVal">90%</b></label></div>
    <p class="hint">In ingresso: JPG, PNG, WebP, AVIF e SVG. Le foto HEIC non sono leggibili dal browser: salvale prima come JPG.</p>`;
    const r = box.querySelector("#cvQuality");
    r.addEventListener("input", () => box.querySelector("#cvQualityVal").textContent = r.value + "%");
  }
}

async function renderSeo(tool) {
  const sec = $("#seoContent");
  if (currentVariant) {
    const v = currentVariant;
    sec.hidden = false;
    const nm = variantName(v);
    const fromTo = v.from && v.to ? `${v.from} in ${v.to}` : nm;
    const paras = [
      `Convertire ${fromTo} è semplice con questa pagina: il formato di uscita è già impostato, quindi non devi cercare nulla in un elenco. Aggiungi il file ${v.from ? `(${v.exts ? v.exts.join(", ") : v.from})` : ""}, controlla il nome del file finale e premi il pulsante. Il risultato è pronto in pochi secondi e puoi scaricarlo subito, senza registrazione e senza costi.`,
      `Tutto avviene nel browser, sul tuo computer o telefono: i file non vengono mai inviati a un server e spariscono quando chiudi la scheda. È importante saperlo per documenti riservati come registrazioni, contratti o immagini personali. Se ti serve un'altra conversione, apri lo strumento completo «${esc(tool.name)}»: lì scegli tu il formato di uscita tra quelli disponibili.`,
      `Puoi convertire un file alla volta o più file insieme, a seconda dello strumento. I nomi dei file finali seguono il nome originale, così ritrovi subito il risultato tra i download. Nessun limite di dimensione legato a un caricamento, perché non c'è nessun caricamento: la memoria del dispositivo è l'unico limite reale.`,
    ];
    const bullets = `<ul class="seo-bullets"><li>Aggiungi uno o più file adatti a questa conversione.</li><li>Controlla che il nome del file finale sia giusto (puoi cambiarlo).</li><li>Premi il pulsante e scarica il file convertito.</li><li>Nessun invio a server: tutto avviene sul tuo dispositivo.</li></ul>`;
    const faqs = `<details><summary>È gratis?</summary><p>Sì. Nessun costo, nessuna registrazione e nessun limite di utilizzo.</p></details><details><summary>I miei file restano privati?</summary><p>Sì. La conversione avviene nel browser, sul tuo dispositivo. Nessun file viene caricato su un server.</p></details><details><summary>Posso scegliere un formato diverso?</summary><p>Apri lo strumento completo «${esc(tool.name)}» dalla sezione qui sotto: lì scegli tu il formato di uscita.</p></details>`;
    $("#seoBody").innerHTML = `<h2>${esc(nm)} — come funziona</h2>${paras.map((x) => `<p>${esc(x)}</p>`).join("")}${bullets}<h3>Domande frequenti</h3>${faqs}`;
    const sibs = VARIANTS.filter((x) => x.parent === tool.id && x.slug !== v.slug).slice(0, 4);
    const relTiles = [`<a class="tile" href="/${tool.id}"><span class="tile-ico">${ICONS[tool.icon]}</span><span class="tile-name">${esc(tool.name)}</span><span class="tile-go">Apri →</span></a>`,
      ...sibs.map((x) => `<a class="tile" href="/${x.slug}"><span class="tile-ico">${ICONS[tool.icon]}</span><span class="tile-name">${esc(variantName(x))}</span><span class="tile-go">Apri →</span></a>`)].join("");
    $("#relatedTools").innerHTML = `<h3>Strumenti correlati</h3><div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${relTiles}</div>`;
    return;
  }
  const entry = CONTENT[tool.id];
  if (!entry) { sec.hidden = true; return; }
  sec.hidden = false;
  const paras = entry.how.map((p) => `<p>${esc(p)}</p>`).join("");
  const bullets = `<ul class="seo-bullets">${entry.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
  const faqs = entry.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  const vlist = VARIANTS.filter((x) => x.parent === tool.id);
  const vLinks = vlist.length ? `<h3>Conversioni singole</h3><ul class="seo-bullets">${vlist.map((x) => `<li><a href="/${x.slug}">${esc(variantName(x))}</a></li>`).join("")}</ul>` : "";
  $("#seoBody").innerHTML = `<h2>${esc(tool.name)} — come funziona</h2>${paras}${bullets}${vLinks}<h3>Domande frequenti</h3>${faqs}`;
  const sameKind = TOOLS.filter((t) => t.id !== tool.id && t.kind === tool.kind);
  const sameCat = TOOLS.filter((t) => t.id !== tool.id && t.cat === tool.cat && t.kind !== tool.kind);
  const others = TOOLS.filter((t) => t.id !== tool.id && t.kind !== tool.kind && t.cat !== tool.cat);
  const rel = [...sameCat, ...sameKind, ...others].slice(0, 4);
  const relTiles = rel.map((t) => `<a class="tile" href="/${t.id}"><span class="tile-ico">${ICONS[t.icon]}</span><span class="tile-name">${esc(t.name)}</span><span class="tile-go">Apri →</span></a>`).join("");
  $("#relatedTools").innerHTML = `<h3>Strumenti correlati</h3><div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${relTiles}</div>`;
}

async function thumbFor(file) {
  if (!file.type.startsWith("image/")) {
    try {
      const pdfjsLib = await getPdfJs();
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf, standardFontDataUrl: location.origin + "/standard_fonts/" }).promise;
      const page = await pdf.getPage(1);
      const vp = page.getViewport({ scale: 0.55 });
      const c = document.createElement("canvas");
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp, intent: "print" }).promise;
      return { url: c.toDataURL("image/jpeg", 0.7), pages: pdf.numPages };
    } catch { return { url: null, pages: null }; }
  }
  return { url: URL.createObjectURL(file), pages: null };
}

function renderList() {
  const tool = currentTool;
  list.innerHTML = "";
  const isImg = tool.action === "compressImg" || tool.action === "convertImg";
  const totalPages = state.files.reduce((n, f) => n + (f.pages || 0), 0);
  $("#meta").textContent = state.files.length
    ? `${state.files.length} file · ${fmtSize(state.files.reduce((n, f) => n + f.size, 0))}${totalPages ? ` · ${totalPages} pagine` : ""}` : "";
  $("#listHint").textContent = tool.reorder
    ? "Trascina le schede per cambiare l'ordine. L'ordine qui è l'ordine nel file finale." : "";

  state.files.forEach((f) => {
    const li = document.createElement("li");
    li.className = "item"; li.draggable = !!tool.reorder; li.dataset.id = f.id;
    li.innerHTML = `
      ${f.thumb ? `<img class="thumb" src="${f.thumb}" alt="" />` : `<div class="thumb-fallback">${isImg ? "IMG" : (tool.acceptKind || "PDF").slice(0,4).toUpperCase()}</div>`}
      <div class="item-info">
        <div class="item-name">${esc(f.name)}</div>
        <div class="item-sub">${f.pages ? `${f.pages} ${f.pages === 1 ? "pagina" : "pagine"} · ` : ""}${fmtSize(f.size)}</div>
      </div>
      ${tool.reorder ? `<span class="handle"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span>` : ""}
      <button type="button" class="icon-btn" data-remove="${f.id}" aria-label="Rimuovi">✕</button>`;
    list.appendChild(li);
  });

  panel.hidden = state.files.length === 0;
  drop.hidden = state.files.length > 0;

  list.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => {
    const gone = state.files.filter((x) => x.id === b.dataset.remove);
    releaseThumbs(gone);
    state.files = state.files.filter((x) => x.id !== b.dataset.remove);
    clearResults(); setStatus(""); renderList(); toast("File rimosso");
  }));
  bindReorder();
}

/* drag reorder */
let dragId = null;
function bindReorder() {
  if (!currentTool.reorder) return;
  list.querySelectorAll(".item").forEach((li) => {
    li.addEventListener("dragstart", (e) => { dragId = li.dataset.id; li.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; });
    li.addEventListener("dragend", () => { dragId = null; li.classList.remove("dragging"); list.querySelectorAll(".item").forEach((x) => x.classList.remove("over")); });
    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (!dragId || dragId === li.dataset.id) return;
      list.querySelectorAll(".item").forEach((x) => x.classList.toggle("over", x === li));
      const from = state.files.findIndex((f) => f.id === dragId);
      const to = state.files.findIndex((f) => f.id === li.dataset.id);
      const [m] = state.files.splice(from, 1);
      state.files.splice(to, 0, m);
      renderList();
    });
  });
}

async function addFiles(fileList) {
  const tool = currentTool;
  let all = [...fileList];
  if (currentVariant?.exts) {
    const filtered = all.filter((f) => currentVariant.exts.some((e) => f.name.toLowerCase().endsWith(e)));
    if (!filtered.length) { toast(`Servono file ${currentVariant.from ? currentVariant.from : ""}: aggiungi un file con estensione ${currentVariant.exts.join(" o ")}`); return; }
    if (filtered.length < all.length) toast(`${all.length - filtered.length} file ignorati: servono file ${currentVariant.from || ""}`);
    all = filtered;
  }
  const isImgTool = tool.action === "compressImg" || tool.action === "convertImg";
  let ok;
  if (tool.acceptKind === "audio") ok = all.filter((f) => f.type.startsWith("audio/") || /\.(m4a|wav|mp3|ogg|opus|flac|aac)$/i.test(f.name));
  else if (tool.acceptKind === "video") ok = all.filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi)$/i.test(f.name));
  else if (tool.acceptKind === "epub") ok = all.filter((f) => /\.epub$/i.test(f.name) || f.type === "application/epub+zip");
  else if (tool.acceptKind === "any") ok = all;
  else if (isImgTool) ok = all.filter((f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|avif|svg|heic|heif)$/i.test(f.name));
  else ok = all.filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
  if (!ok.length) { toast(isImgTool ? "Servono immagini" : tool.acceptKind === "audio" ? "Servono file audio" : tool.acceptKind === "video" ? "Servono file video" : tool.acceptKind === "epub" ? "Serve un file EPUB" : "Servono file PDF"); return; }
  if (ok.length < all.length) toast(`${all.length - ok.length} file ignorati: tipo non adatto`);
  clearResults(); setStatus("");

  const toAdd = tool.multiple ? ok : ok.slice(0, 1);
  for (const file of toAdd) {
    const item = { id: uid(), file, name: file.name, size: file.size, pages: null, thumb: null };
    state.files.push(item); renderList();
    const t = await thumbFor(file);
    item.thumb = t.url; item.pages = t.pages;
    renderList();
  }
  toast(toAdd.length === 1 ? "File aggiunto" : `${toAdd.length} file aggiunti`);
}

/* file input events */
$("#pick").addEventListener("click", (e) => { e.stopPropagation(); input.click(); });
drop.addEventListener("click", () => input.click());
drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("drag"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("drag"); }));
drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => e.preventDefault());
$("#clear").addEventListener("click", () => { releaseThumbs(); state.files = []; clearResults(); setStatus(""); renderList(); toast("Elenco svuotato"); });

/* ---------------- run actions ---------------- */
$("#run").addEventListener("click", async () => {
  if (!state.files.length) return;
  const btn = $("#run");
  btn.disabled = true; btn.classList.add("loading");
  $("#runLabel").textContent = "Elaborazione…";
  clearResults(); setStatus(""); setBar(10);
  try {
    await ACTIONS[currentTool.action]();
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Qualcosa è andato storto. Controlla i file e riprova.", "err");
    setBar(0);
  } finally {
    btn.disabled = false; btn.classList.remove("loading");
    $("#runLabel").textContent = currentTool.action === "zipTool" && document.querySelector("input[name=zipMode]:checked")?.value === "extract"
      ? "Estrai i file"
      : currentTool.action === "pdfToJpg"
        ? ($("#pdfImgFormat")?.value === "image/png" ? "Converti in PNG" : "Converti in JPG")
        : currentTool.run;
  }
});

function doneMsg(msg) {
  setBar(100); setStatus(msg, "ok");
  $("#results").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* decode an image file to a drawable bitmap (works in every browser) */
async function loadBitmap(file) {
  try { return await createImageBitmap(file); } catch { /* fall through */ }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}

/* Rende ogni pagina del PDF come immagine JPG: serve a ridurre davvero il peso. */
async function rasterizePdf(file, dpi, quality) {
  const pdfjsLib = await getPdfJs();
  const { PDFDocument } = await getPdfLib();
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), standardFontDataUrl: location.origin + "/standard_fonts/" }).promise;
  const out = await PDFDocument.create();
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const box = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: dpi / 72 });
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.floor(vp.width)); c.height = Math.max(1, Math.floor(vp.height));
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp, intent: "print" }).promise;
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", quality));
    const img = await out.embedJpg(await blob.arrayBuffer());
    const p = out.addPage([box.width, box.height]);
    p.drawImage(img, { x: 0, y: 0, width: box.width, height: box.height });
    c.width = 0; c.height = 0;
    setBar(Math.round((i / pdf.numPages) * 85));
  }
  return out.save({ useObjectStreams: true });
}

/* ---- helpers for the converters ---- */
/* Office builders (Excel/PowerPoint) */
let _office = null;
async function getOffice() { if (!_office) _office = await import("./office.js"); return _office; }
async function buildXlsx(rows, JSZip) { const o = await getOffice(); return o.buildXlsx(rows, JSZip); }
async function buildPptx(slides, JSZip) { const o = await getOffice(); return o.buildPptx(slides, JSZip); }

/* Carica un PDF con messaggi comprensibili se il file non va. */
async function loadPdfDoc(file) {
  const { PDFDocument } = await getPdfLib();
  try {
    return await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  } catch (e) {
    console.error(e);
    if (/encrypt|password/i.test(e.message || "")) throw new Error("Questo PDF è protetto da password: aprilo con il programma che usi di solito, togli la protezione e riprova.");
    throw new Error("Non riesco a leggere questo file: non è un PDF valido o è danneggiato. Prova ad aprirlo con un lettore PDF.");
  }
}

async function extractPdfPages(file) {
  const pdfjsLib = await getPdfJs();
  let pdf;
  try {
    pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), standardFontDataUrl: location.origin + "/standard_fonts/" }).promise;
  } catch (e) {
    console.error(e);
    throw new Error("Non riesco a leggere questo PDF: il file è danneggiato o protetto. Prova ad aprirlo con un lettore PDF e a salvarlo di nuovo.");
  }
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    const lines = []; let line = "";
    tc.items.forEach((it) => {
      if (it.hasEOL) { const t = line + it.str; if (t.trim()) lines.push(t.trim()); line = ""; }
      else line += it.str + (it.str.endsWith(" ") ? "" : " ");
    });
    if (line.trim()) lines.push(line.trim());
    pages.push(lines);
    setBar(Math.round((i / pdf.numPages) * 100));
  }
  return { pages, numPages: pdf.numPages, pdf };
}
/* I PDF con formule contengono caratteri di controllo che l'XML rifiuta: vanno tolti. */
const cleanXml = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");
function docxBlob(items) {
  const xmlEsc = (s) => cleanXml(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const para = (it) => {
    const pPr = it.style === "title" ? '<w:pStyle w:val="Title"/>' : it.style === "h2" ? '<w:pStyle w:val="Heading2"/>' : it.list ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : "";
    return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ""}<w:r><w:t xml:space="preserve">${xmlEsc(it.text)}</w:t></w:r></w:p>`;
  };
  return getZip().then(async (JSZip) => {
    const zip = new JSZip();
    zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>');
    zip.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file("word/_rels/document.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>');
    zip.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${items.map(para).join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`);
    zip.file("word/styles.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="TITLE"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="44"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style></w:styles>');
    zip.file("word/numbering.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="\u2022"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>');
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  });
}

/* ---- FFmpeg.wasm (audio/video in the browser) ---- */
let _ffmpeg = null, _ffmpegLoading = null;
async function getFfmpeg() {
  if (_ffmpeg) return _ffmpeg;
  if (!_ffmpegLoading) {
    const load = (async () => {
      const mod = await import("@ffmpeg/ffmpeg");
      const ff = new mod.FFmpeg();
      ff.on("progress", ({ progress }) => { if (progress >= 0 && progress <= 1) setBar(Math.round(10 + progress * 85)); });
      const base = location.origin;
      await ff.load({
        classWorkerURL: base + "/ff/worker.js",
        coreURL: base + "/ffmpeg-core.js",
        wasmURL: base + "/ffmpeg-core.wasm",
        workerURL: base + "/ffmpeg-core.worker.js",
      });
      return ff;
    })();
    // Se il download del motore si blocca, l'utente deve ricevere un messaggio e poter riprovare.
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 120000));
    _ffmpegLoading = Promise.race([load, timeout]).then((ff) => { _ffmpeg = ff; return ff; }).catch((e) => {
      // Un caricamento fallito non deve bloccare i tentativi successivi.
      _ffmpeg = null; _ffmpegLoading = null;
      console.error(e);
      throw new Error("Il motore audio-video (circa 30 MB) non si è caricato. Controlla la connessione e premi di nuovo il pulsante: il sito riprova da zero.");
    });
  }
  return _ffmpegLoading;
}
async function runFfmpeg(file, outName, args) {
  const ff = await getFfmpeg();
  const inName = "input" + (file.name.match(/\.[a-z0-9]+$/i)?.[0] || ".bin");
  await ff.writeFile(inName, new Uint8Array(await file.arrayBuffer()));
  try {
    const ret = await ff.exec(args(inName, outName));
    if (ret !== 0) throw new Error("Conversione non riuscita. Prova con un file più corto o un altro formato di uscita.");
    const data = await ff.readFile(outName);
    if (!data || !data.byteLength) throw new Error("Il file convertito è vuoto. Prova con un altro file o formato.");
    return new Blob([data], {});
  } finally {
    // I file temporanei si cancellano sempre, anche quando qualcosa va storto.
    try { await ff.deleteFile(inName); } catch {}
    try { await ff.deleteFile(outName); } catch {}
  }
}


const ACTIONS = {
  async merge() {
    const { PDFDocument } = await getPdfLib();
    const out = await PDFDocument.create();
    for (let i = 0; i < state.files.length; i++) {
      const src = await loadPdfDoc(state.files[i].file);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
      setBar(Math.round(((i + 1) / state.files.length) * 100));
    }
    const bytes = await out.save();
    const name = (sanitize($("#outName").value) || "PDF-unito") + ".pdf";
    const url = trackUrl(URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })));
    addResult(url, name, `${fmtSize(bytes.byteLength)} · ${out.getPageCount()} pagine`);
    doneMsg(`Pronto! ${state.files.length} ${state.files.length === 1 ? "file unito" : "file uniti"} in «${name}».`);
    toast("PDF creato");
  },

  async split() {
    const { PDFDocument } = await getPdfLib();
    const src = await loadPdfDoc(state.files[0].file);
    const total = src.getPageCount();
    const mode = document.querySelector("input[name=splitMode]:checked").value;
    const base = sanitize($("#outName").value) || "PDF-diviso";

    const save = async (indices, name) => {
      const doc = await PDFDocument.create();
      (await doc.copyPages(src, indices)).forEach((p) => doc.addPage(p));
      const bytes = await doc.save();
      addResult(trackUrl(URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }))), name, `${fmtSize(bytes.byteLength)} · ${indices.length} pagine`);
    };

    if (mode === "each") {
      for (let i = 0; i < total; i++) { await save([i], `${base}-pagina-${i + 1}.pdf`); setBar(Math.round(((i + 1) / total) * 100)); }
      doneMsg(`Pronto! ${total} file, uno per pagina.`);
    } else {
      const text = $("#splitRanges")?.value || "";
      const wanted = new Set();
      let ignored = 0;
      text.split(",").forEach((part) => {
        const t = part.trim();
        if (!t) return;
        const m = t.match(/^(\d+)\s*-\s*(\d+)$/);
        if (m) {
          let a = +m[1], b = +m[2];
          if (a > b) { const tmp = a; a = b; b = tmp; }
          // Solo le pagine che esistono: un intervallo enorme non fa un ciclo infinito.
          a = Math.max(1, a); b = Math.min(total, b);
          if (a > b) { ignored++; return; }
          for (let p = a; p <= b; p++) wanted.add(p);
        } else if (/^\d+$/.test(t)) {
          const p = +t;
          if (p >= 1 && p <= total) wanted.add(p); else ignored++;
        } else ignored++;
      });
      const indices = [...wanted].sort((a, b) => a - b).map((p) => p - 1);
      if (!indices.length) throw new Error(`Scrivi intervalli validi, es. 1-3, 5. Il PDF ha ${total} ${total === 1 ? "pagina" : "pagine"}.`);
      await save(indices, `${base}.pdf`);
      if (ignored) toast(`${ignored} ${ignored === 1 ? "valore ignorato" : "valori ignorati"}: fuori dalle ${total} pagine del PDF`);
      doneMsg(`Pronto! Estratte ${indices.length} ${indices.length === 1 ? "pagina" : "pagine"} su ${total}.`);
    }
    toast("PDF diviso");
  },

  async compressPdf() {
    const { PDFDocument } = await getPdfLib();
    const level = $("#pdfLevel").value;
    const file = state.files[0].file;
    const before = state.files[0].size;
    const src = await loadPdfDoc(file);
    const out = await PDFDocument.create();
    (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    let bytes = await out.save({ useObjectStreams: level !== "low" });
    let mode = "testo";
    if (level !== "low") {
      // Vera ricompressione: ogni pagina viene resa come immagine JPG di qualità scelta.
      try {
        const jpg = await rasterizePdf(file, level === "max" ? 96 : 130, level === "max" ? 0.6 : 0.78);
        if (jpg && jpg.byteLength < bytes.byteLength) { bytes = jpg; mode = "immagini"; }
      } catch (e) { console.warn("Ricompressione delle immagini non riuscita", e); }
    }
    const name = (sanitize($("#outName").value) || "PDF-compresso") + ".pdf";
    addResult(trackUrl(URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }))),
      name, `${fmtSize(bytes.byteLength)} (prima: ${fmtSize(before)})`);
    setBar(100);
    const how = mode === "immagini"
      ? " Le pagine sono state ricompresse come immagini: il testo non si può più selezionare."
      : " Il PDF conteneva già immagini leggere: ho ridotto solo la struttura interna e il testo resta selezionabile.";
    doneMsg(bytes.byteLength < before
      ? `Pronto! Peso ridotto: da ${fmtSize(before)} a ${fmtSize(bytes.byteLength)}.${how}`
      : `Pronto. Il file era già leggero: il risultato pesa ${fmtSize(bytes.byteLength)} (prima ${fmtSize(before)}). Ti conviene tenere l'originale.`);
    toast("PDF compresso");
  },

  async pdfToText() {
    const pdfjsLib = await getPdfJs();
    const buf = await state.files[0].file.arrayBuffer();
    let pdf;
    try {
      pdf = await pdfjsLib.getDocument({ data: buf, standardFontDataUrl: location.origin + "/standard_fonts/" }).promise;
    } catch (e) {
      console.error(e);
      throw new Error("Non riesco a leggere questo PDF: il file è danneggiato o protetto. Prova ad aprirlo con un lettore PDF e a salvarlo di nuovo.");
    }
    const parts = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      let line = "";
      tc.items.forEach((it) => {
        if (it.hasEOL) { parts.push(line + it.str); line = ""; }
        else line += it.str + " ";
      });
      if (line.trim()) parts.push(line);
      parts.push("");
      setBar(Math.round((i / pdf.numPages) * 100));
    }
    const text = cleanXml(parts.join("\n")).trim();
    if (!text) throw new Error("Nessun testo trovato. Se il PDF è una scansione, il testo non c'è: serve prima l'OCR.");
    const name = (sanitize($("#outName").value) || "testo-estratto") + ".txt";
    const url = trackUrl(URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })));
    addResult(url, name, `${fmtSize(text.length)} · ${pdf.numPages} pagine`);
    doneMsg(`Pronto! Testo estratto da ${pdf.numPages} ${pdf.numPages === 1 ? "pagina" : "pagine"}.`);
    toast("Testo estratto");
  },

  async pdfToWord() {
    const { pages, numPages } = await extractPdfPages(state.files[0].file);
    if (!pages.some((l) => l.length)) throw new Error("Nessun testo trovato. Se il PDF è una scansione, il testo non c'è: serve prima l'OCR.");
    const items = [];
    pages.forEach((lines, pi) => {
      items.push({ text: `Pagina ${pi + 1}`, style: "h2" });
      lines.forEach((t) => items.push({ text: t }));
    });
    const blob = await docxBlob(items);
    const name = (sanitize($("#outName").value) || "documento-word") + ".docx";
    addResult(trackUrl(URL.createObjectURL(blob)), name, `${fmtSize(blob.size)} · ${numPages} pagine`);
    doneMsg(`Pronto! Il documento Word contiene il testo di ${numPages} ${numPages === 1 ? "pagina" : "pagine"}. Puoi modificarlo in Word o LibreOffice.`);
    toast("Documento Word creato");
  },

  async pdfToPpt() {
    const { pages, numPages, pdf } = await extractPdfPages(state.files[0].file);
    const slides = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const vp = page.getViewport({ scale: 1.5 });
      const c = document.createElement("canvas");
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp, intent: "print" }).promise;
      const png = await new Promise((r) => c.toBlob(r, "image/png"));
      slides.push({ title: `Pagina ${i}`, lines: pages[i - 1] || [], img: await png.arrayBuffer(), w: c.width, h: c.height });
      setBar(Math.round((i / pdf.numPages) * 100));
    }
    const { blob: pptxBlob, count } = await buildPptx(slides, await getZip());
    const name = (sanitize($("#outName").value) || "presentazione") + ".pptx";
    addResult(trackUrl(URL.createObjectURL(pptxBlob)), name, `${fmtSize(pptxBlob.size)} · ${count} diapositive`);
    doneMsg(count > numPages
      ? `Pronto! ${count} diapositive da ${numPages} ${numPages === 1 ? "pagina" : "pagine"}: dove il testo è lungo continua nella diapositiva «segue».`
      : `Pronto! Ogni pagina è diventata una diapositiva con immagine e testo (${numPages}).`);
    toast("Presentazione creata");
  },

  async pdfToExcel() {
    const { pages, numPages } = await extractPdfPages(state.files[0].file);
    const rows = [];
    pages.forEach((lines, pi) => {
      rows.push([`Pagina ${pi + 1}`]);
      lines.forEach((t) => {
        const cells = /\t| {2,}/.test(t) ? t.split(/\t| {2,}/).map((s) => s.trim()).filter(Boolean) : [t];
        rows.push(cells);
      });
    });
    if (rows.length <= numPages) throw new Error("Nessun testo utile trovato nelle pagine del PDF.");
    const blob = await buildXlsx(rows, await getZip());
    const name = (sanitize($("#outName").value) || "foglio-excel") + ".xlsx";
    addResult(trackUrl(URL.createObjectURL(blob)), name, `${fmtSize(blob.size)} · ${rows.length} righe`);
    doneMsg(`Pronto! ${rows.length} righe dalle pagine del PDF in un foglio Excel modificabile.`);
    toast("Foglio Excel creato");
  },

  async convertImg() {
    const format = $("#cvFormat").value;
    const quality = +$("#cvQuality").value / 100;
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : format === "image/svg+xml" ? "svg" : "jpg";
    const base = sanitize($("#outName").value) || "immagine-convertita";
    for (let i = 0; i < state.files.length; i++) {
      const f = state.files[i];
      if (/\.(heic|heif)$/i.test(f.name)) throw new Error("Le foto HEIC non si possono convertire nel browser: apri la foto su iPhone e salvala come JPG, poi ricarica qui il file JPG.");
      let bmp;
      try { bmp = await loadBitmap(f.file); }
      catch { throw new Error(`Immagine non leggibile: ${f.name}. Se è AVIF o HEIC, prova a convertirla prima in PNG con un altro strumento.`); }
      if (format === "image/svg+xml") {
        const c0 = document.createElement("canvas"); c0.width = bmp.width; c0.height = bmp.height;
        c0.getContext("2d").drawImage(bmp, 0, 0);
        const dataUrl = c0.toDataURL("image/png");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${bmp.width}" height="${bmp.height}" viewBox="0 0 ${bmp.width} ${bmp.height}"><image width="${bmp.width}" height="${bmp.height}" href="${dataUrl}"/></svg>`;
        const sblob = new Blob([svg], { type: "image/svg+xml" });
        const sname = state.files.length > 1 ? `${base}-${i + 1}.svg` : `${base}.svg`;
        addResult(trackUrl(URL.createObjectURL(sblob)), sname, `${fmtSize(sblob.size)} · SVG contenitore (non vettoriale)`);
        setBar(Math.round(((i + 1) / state.files.length) * 100));
        continue;
      }
      const canvas = document.createElement("canvas");
      canvas.width = bmp.width; canvas.height = bmp.height;
      const ctx = canvas.getContext("2d");
      if (format === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(bmp, 0, 0);
      const blob = await new Promise((res) => canvas.toBlob(res, format, format === "image/png" ? undefined : quality));
      const name = state.files.length > 1 ? `${base}-${i + 1}.${ext}` : `${base}.${ext}`;
      addResult(trackUrl(URL.createObjectURL(blob)), name, `${fmtSize(blob.size)} (prima: ${fmtSize(f.size)})`);
      setBar(Math.round(((i + 1) / state.files.length) * 100));
    }
    doneMsg("Pronto! Scarica le immagini convertite qui sotto.");
    toast("Immagini convertite");
  },


  async compressImg() {
    const format = $("#imgFormat").value;
    const quality = +$("#imgQuality").value / 100;
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
    const base = sanitize($("#outName").value) || "immagine";
    for (let i = 0; i < state.files.length; i++) {
      const f = state.files[i];
      if (/\.(heic|heif)$/i.test(f.name)) throw new Error("Le foto HEIC non si possono leggere nel browser: apri la foto su iPhone, salvala come JPG e ricarica qui il file JPG.");
      let bmp;
      try { bmp = await loadBitmap(f.file); }
      catch { throw new Error(`Immagine non leggibile: ${f.name}. Se è AVIF o HEIC, convertila prima in PNG o JPG.`); }
      const canvas = document.createElement("canvas");
      canvas.width = bmp.width; canvas.height = bmp.height;
      const ctx = canvas.getContext("2d");
      if (format === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(bmp, 0, 0);
      const blob = await new Promise((res) => canvas.toBlob(res, format, format === "image/png" ? undefined : quality));
      const name = state.files.length > 1 ? `${base}-${i + 1}.${ext}` : `${base}.${ext}`;
      addResult(trackUrl(URL.createObjectURL(blob)), name, `${fmtSize(blob.size)} (prima: ${fmtSize(f.size)})`);
      setBar(Math.round(((i + 1) / state.files.length) * 100));
    }
    doneMsg("Pronto! Scarica le immagini compresse qui sotto.");
    toast("Immagini compresse");
  },

  async convertAudio() {
    const format = $("#auFormat").value;
    const ext = format;
    const mime = format === "mp3" ? "audio/mpeg" : format === "ogg" ? "audio/ogg" : "audio/wav";
    const base = sanitize($("#outName").value) || "audio-convertito";
    const argsFor = (outName) =>
      format === "mp3" ? ["-i", "INPUT", "-vn", "-codec:a", "libmp3lame", "-q:a", "2", outName] :
      format === "ogg" ? ["-i", "INPUT", "-vn", "-codec:a", "libvorbis", "-q:a", "5", outName] :
      ["-i", "INPUT", "-vn", "-codec:a", "pcm_s16le", outName];
    let n = 0;
    for (let i = 0; i < state.files.length; i++) {
      const f = state.files[i];
      const stem = f.name.replace(/\.[^.]+$/, "");
      const outName = `${stem}.${ext}`;
      const blob0 = await runFfmpeg(f.file, outName, (inName, out) => argsFor(out).map((a) => a === "INPUT" ? inName : a));
      const blob = new Blob([await blob0.arrayBuffer()], { type: mime });
      n++;
      addResult(trackUrl(URL.createObjectURL(blob)), outName, `${fmtSize(blob.size)} · ${format.toUpperCase()} (prima: ${fmtSize(f.size)})`);
      setBar(Math.round(((i + 1) / state.files.length) * 100));
    }
    doneMsg(`Pronto! ${n} ${n === 1 ? "file audio convertito" : "file audio convertiti"} in ${format.toUpperCase()}.`);
    toast("Audio convertito");
  },

  async convertVideo() {
    const format = $("#viFormat").value;
    const f = state.files[0];
    const stem = f.name.replace(/\.[^.]+$/, "");
    let outName, mime, args;
    if (format === "mp3") { outName = stem + ".mp3"; mime = "audio/mpeg"; args = (i, o) => ["-i", i, "-vn", "-codec:a", "libmp3lame", "-q:a", "2", o]; }
    else if (format === "wav") { outName = stem + ".wav"; mime = "audio/wav"; args = (i, o) => ["-i", i, "-vn", "-codec:a", "pcm_s16le", o]; }
    else if (format === "gif") { outName = stem + ".gif"; mime = "image/gif"; args = (i, o) => ["-i", i, "-vf", "fps=10,scale=480:-1:flags=lanczos", "-an", o]; }
    else { outName = stem + ".mp4"; mime = "video/mp4"; args = (i, o) => ["-i", i, "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-c:a", "aac", o]; }
    const blob0 = await runFfmpeg(f.file, outName, args);
    const blob = new Blob([await blob0.arrayBuffer()], { type: mime });
    addResult(trackUrl(URL.createObjectURL(blob)), outName, `${fmtSize(blob.size)} · ${format.toUpperCase()} (prima: ${fmtSize(f.size)})`);
    doneMsg(`Pronto! Il video è stato convertito in ${format.toUpperCase()}.`);
    toast("Video convertito");
  },

  async zipTool() {
    const JSZip = await getZip();
    const modeEl = document.querySelector("input[name=zipMode]:checked");
    const mode = modeEl ? modeEl.value : "create";
    if (mode === "extract") {
      const f = state.files[0];
      let zip;
      try { zip = await JSZip.loadAsync(f.file); } catch { throw new Error("Non riesco ad aprire questo file: serve un archivio ZIP valido."); }
      const entries = Object.values(zip.files).filter((e) => !e.dir);
      if (!entries.length) throw new Error("Lo ZIP non contiene file.");
      const usedNames = new Set();
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        const blob = await e.async("blob");
        const raw = e.name.split("/").filter(Boolean).pop() || e.name;
        const outName = uniqueName(raw, usedNames);
        usedNames.add(outName);
        addResult(trackUrl(URL.createObjectURL(blob)), outName, `${fmtSize(blob.size)} · dallo ZIP`);
        setBar(Math.round(((i + 1) / entries.length) * 100));
      }
      doneMsg(`Pronto! ${entries.length} ${entries.length === 1 ? "file estratto" : "file estratti"} dallo ZIP.`);
      toast("ZIP estratto");
      return;
    }
    const zip = new JSZip();
    const used = new Set();
    for (let i = 0; i < state.files.length; i++) {
      const f = state.files[i];
      const name = uniqueName(f.name || `file-${i + 1}`, used);
      used.add(name);
      zip.file(name, f.file);
      setBar(Math.round(((i + 1) / state.files.length) * 80));
    }
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/zip", compression: "DEFLATE" });
    const name = (sanitize($("#outName").value) || "archivio") + ".zip";
    addResult(trackUrl(URL.createObjectURL(blob)), name, `${fmtSize(blob.size)} · ${state.files.length} file`);
    doneMsg(`Pronto! I file sono dentro «${name}».`);
    toast("ZIP creato");
  },

  async epubToPdf() {
    const JSZip = await getZip();
    const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
    const f = state.files[0];
    let zip;
    try { zip = await JSZip.loadAsync(f.file); } catch { throw new Error("Non riesco ad aprire questo file: serve un EPUB valido."); }
    let containerXml = "";
    try { containerXml = await zip.file("META-INF/container.xml").async("string"); } catch {}
    const opfMatch = containerXml.match(/full-path="([^"]+)"/);
    const opfPath = opfMatch ? opfMatch[1] : "content.opf";
    let opfXml = "";
    try { opfXml = await zip.file(opfPath).async("string"); } catch {}
    const dir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
    const manifest = {};
    (opfXml.match(/<item[^>]+>/g) || []).forEach((tag) => {
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      const href = tag.match(/\bhref="([^"]+)"/)?.[1];
      if (id && href) manifest[id] = href.split("#")[0];
    });
    const spineIds = [];
    (opfXml.match(/<spine[\s\S]*?<\/spine>/)?.[0] || "").replace(/<itemref[^>]+>/g, (tag) => {
      const idref = tag.match(/\bidref="([^"]+)"/)?.[1];
      if (idref) spineIds.push(idref);
      return tag;
    });
    let chapterPaths = spineIds.map((id) => manifest[id]).filter(Boolean).map((h) => dir + h);
    if (!chapterPaths.length) {
      chapterPaths = Object.keys(zip.files).filter((n) => /\.(xhtml|html?)$/i.test(n) && !/cover|title|nav|toc/i.test(n)).sort();
    }
    const chapters = [];
    for (const cp of chapterPaths) {
      const entry = zip.file(cp) || zip.file(cp.replace(/^\.\//, ""));
      if (!entry) continue;
      const xhtml = await entry.async("string");
      const doc = new DOMParser().parseFromString(xhtml, "text/html");
      const title = doc.querySelector("h1,h2")?.textContent?.trim() || doc.title?.trim() || "";
      const blocks = [];
      doc.querySelectorAll("h1,h2,h3,p,li,blockquote").forEach((el) => {
        const text = el.textContent.replace(/\s+/g, " ").trim();
        if (!text) return;
        const tag = el.tagName.toLowerCase();
        blocks.push({ text, head: tag.startsWith("h"), h1: tag === "h1" });
      });
      // Il titolo del capitolo e' gia' disegnato a parte: non ripeterlo nel testo.
      if (blocks.length && blocks[0].head && blocks[0].text === title) blocks.shift();
      if (blocks.length || title) chapters.push({ title, blocks });
    }
    if (!chapters.length || !chapters.some((ch) => ch.blocks.length)) {
      throw new Error("Nessun testo trovato nell'EPUB: potrebbe essere protetto (DRM) o contenere solo immagini.");
    }
    const docPdf = await PDFDocument.create();
    let font, bold;
    try {
      // Font Unicode (DejaVu, licenza libera): latino, greco, cirillico e molti simboli.
      const fk = await import("@pdf-lib/fontkit");
      docPdf.registerFontkit(fk.default || fk);
      const load = async (url) => new Uint8Array(await (await fetch(url)).arrayBuffer());
      font = await docPdf.embedFont(await load("/fonts/DejaVuSans.ttf"), { subset: true });
      bold = await docPdf.embedFont(await load("/fonts/DejaVuSans-Bold.ttf"), { subset: true });
    } catch (e) {
      console.warn("Font Unicode non disponibile: uso i font standard.", e);
      font = await docPdf.embedFont(StandardFonts.Helvetica);
      bold = await docPdf.embedFont(StandardFonts.HelveticaBold);
    }
    const W = 595, H = 842, M = 56, LH = 16;
    const wrap = (text, size, fnt) => {
      const words = text.split(/\s+/).filter(Boolean);
      const lines = []; let line = "";
      for (const w of words) {
        const trial = line ? line + " " + w : w;
        if (fnt.widthOfTextAtSize(trial, size) <= W - 2 * M || !line) line = trial;
        else { lines.push(line); line = w; }
      }
      if (line) lines.push(line);
      return lines;
    };
    let page = null, y = H - M;
    const newPage = () => { page = docPdf.addPage([W, H]); y = H - M; };
    const ensure = (need) => { if (!page || y - need < M) newPage(); };
    for (const ch of chapters) {
      if (ch.title) {
        ensure(40);
        for (const l of wrap(ch.title, 20, bold)) { ensure(26); page.drawText(l, { x: M, y, size: 20, font: bold, color: rgb(0.1, 0.1, 0.12) }); y -= 26; }
        y -= 8;
      }
      for (const b of ch.blocks) {
        const size = b.h1 ? 18 : b.head ? 14 : 11.5;
        const fnt = b.head ? bold : font;
        const lh = b.head ? size + 8 : LH;
        for (const l of wrap(b.text, size, fnt)) {
          ensure(lh);
          page.drawText(l, { x: M, y, size, font: fnt, color: rgb(0.12, 0.12, 0.14) });
          y -= lh;
        }
        y -= b.head ? 6 : 4;
      }
      if (page) y -= 14;
    }
    const bytes = await docPdf.save();
    const name = (sanitize($("#outName").value) || "ebook-pdf") + ".pdf";
    addResult(trackUrl(URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }))), name, `${fmtSize(bytes.byteLength)} · ${docPdf.getPageCount()} pagine · ${chapters.length} capitoli`);
    doneMsg(`Pronto! L'ebook è diventato un PDF di ${docPdf.getPageCount()} ${docPdf.getPageCount() === 1 ? "pagina" : "pagine"}.`);
    toast("PDF creato dall'EPUB");
  },

  async pdfToEpub() {
    const JSZip = await getZip();
    const { pages, numPages } = await extractPdfPages(state.files[0].file);
    if (!pages.some((lines) => lines.length)) throw new Error("Nessun testo trovato. Se il PDF è una scansione, il testo non c'è: serve prima l'OCR.");
    const escXml = (s) => cleanXml(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const base = sanitize($("#outName").value) || "ebook";
    const chapters = pages.map((lines, i) => {
      const body = lines.map((l) => `<p>${escXml(l)}</p>`).join("\n");
      return { file: `capitolo-${i + 1}.xhtml`, title: `Pagina ${i + 1}`, body: body || "<p></p>" };
    });
    const manifest = chapters.map((c, i) => `    <item id="chap${i + 1}" href="${c.file}" media-type="application/xhtml+xml"/>`).join("\n");
    const spine = chapters.map((c, i) => `    <itemref idref="chap${i + 1}"/>`).join("\n");
    const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="book-id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escXml(base)}</dc:title>
    <dc:identifier id="book-id">urn:lesto-fatto:${escXml(base)}</dc:identifier>
    <dc:language>it</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</meta>
  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
${manifest}
  </manifest>
  <spine toc="ncx">
${spine}
  </spine>
</package>`;
    const navPoints = chapters.map((c, i) => `    <navPoint id="np${i + 1}" playOrder="${i + 1}"><navLabel><text>Pagina ${i + 1}</text></navLabel><content src="${c.file}"/></navPoint>`).join("\n");
    const ncx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="urn:lesto-fatto:${escXml(base)}"/></head>
  <docTitle><text>${escXml(base)}</text></docTitle>
  <navMap>
${navPoints}
  </navMap>
</ncx>`;
    const container = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`;
    const zip = new JSZip();
    zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
    zip.file("META-INF/container.xml", container);
    zip.file("content.opf", opf);
    zip.file("toc.ncx", ncx);
    chapters.forEach((c) => {
      zip.file(c.file, `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>${escXml(c.title)}</title></head><body><h1>${escXml(c.title)}</h1>
${c.body}
</body></html>`);
    });
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip", compression: "DEFLATE" });
    const name = base + ".epub";
    addResult(trackUrl(URL.createObjectURL(blob)), name, `${fmtSize(blob.size)} · ${numPages} ${numPages === 1 ? "pagina" : "pagine"}`);
    doneMsg(`Pronto! Il PDF è diventato un ebook EPUB con ${numPages} ${numPages === 1 ? "capitolo" : "capitoli"}.`);
    toast("EPUB creato");
  },

  async pdfToJpg() {
    const pdfjsLib = await getPdfJs();
    const f = state.files[0];
    let pdf;
    try {
      pdf = await pdfjsLib.getDocument({ data: await f.file.arrayBuffer(), standardFontDataUrl: location.origin + "/standard_fonts/" }).promise;
    } catch (e) {
      console.error(e);
      throw new Error("Non riesco a leggere questo PDF: il file è danneggiato o protetto. Prova ad aprirlo con un lettore PDF e a salvarlo di nuovo.");
    }
    const base = sanitize($("#outName").value) || "pagina";
    const fmt = $("#pdfImgFormat")?.value || "image/jpeg";
    const ext = fmt === "image/png" ? "png" : "jpg";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const vp = page.getViewport({ scale: 2 });
      const c = document.createElement("canvas");
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp, intent: "print" }).promise;
      const blob = await new Promise((r) => c.toBlob(r, fmt, fmt === "image/png" ? undefined : 0.92));
      const outName = pdf.numPages > 1 ? `${base}-${i}.${ext}` : `${base}.${ext}`;
      addResult(trackUrl(URL.createObjectURL(blob)), outName, `${fmtSize(blob.size)} · pagina ${i} di ${pdf.numPages}`);
      setBar(Math.round((i / pdf.numPages) * 100));
    }
    doneMsg(`Pronto! ${pdf.numPages} ${pdf.numPages === 1 ? "pagina convertita in " + ext.toUpperCase() : "pagine convertite in " + ext.toUpperCase()}.`);
    toast(`PDF convertito in ${ext.toUpperCase()}`);
  },
};

/* ---------------- converter: image -> PDF ---------------- */
function setupConv() {
  const cInput = $("#convInput");
  function renderConv() {
    const listEl = $("#convList"); listEl.innerHTML = "";
    $("#convMeta").textContent = convFiles.length ? `${convFiles.length} immagini · ${fmtSize(convFiles.reduce((n, f) => n + f.size, 0))}` : "";
    convFiles.forEach((f) => {
      const li = document.createElement("li"); li.className = "item"; li.draggable = true; li.dataset.id = f.id;
      li.innerHTML = `<img class="thumb" src="${f.url}" alt="" /><div class="item-info"><div class="item-name">${esc(f.name)}</div><div class="item-sub">${fmtSize(f.size)}</div></div><span class="handle"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span><button type="button" class="icon-btn" data-rm="${f.id}" aria-label="Rimuovi">✕</button>`;
      listEl.appendChild(li);
    });
    convPanel.hidden = convFiles.length === 0;
    convDrop.hidden = convFiles.length > 0;
    listEl.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => {
      const i = convFiles.findIndex((x) => x.id === b.dataset.rm);
      if (i >= 0) { URL.revokeObjectURL(convFiles[i].url); convFiles.splice(i, 1); }
      renderConv(); toast("File rimosso");
    }));
    let drag = null;
    listEl.querySelectorAll(".item").forEach((li) => {
      li.addEventListener("dragstart", (e) => { drag = li.dataset.id; li.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; });
      li.addEventListener("dragend", () => { drag = null; li.classList.remove("dragging"); });
      li.addEventListener("dragover", (e) => {
        e.preventDefault(); if (!drag || drag === li.dataset.id) return;
        const from = convFiles.findIndex((x) => x.id === drag); const to = convFiles.findIndex((x) => x.id === li.dataset.id);
        const [m] = convFiles.splice(from, 1); convFiles.splice(to, 0, m); renderConv();
      });
    });
  }
  function addConv(files) {
    const imgs = [...files].filter((f) => f.type.startsWith("image/"));
    if (!imgs.length) { toast("Servono immagini"); return; }
    imgs.forEach((f) => { const url = URL.createObjectURL(f); convUrls.push(url); convFiles.push({ id: uid(), file: f, name: f.name, size: f.size, url }); });
    renderConv(); toast(imgs.length === 1 ? "Immagine aggiunta" : `${imgs.length} immagini aggiunte`);
  }
  // Proprieta, non addEventListener: aprendo lo strumento piu volte il clic non si moltiplica.
  $("#convPick").onclick = (e) => { e.stopPropagation(); cInput.click(); };
  convDrop.onclick = () => cInput.click();
  cInput.onchange = () => { addConv(cInput.files); cInput.value = ""; };
  convDrop.ondragenter = (e) => { e.preventDefault(); convDrop.classList.add("drag"); };
  convDrop.ondragover = (e) => { e.preventDefault(); convDrop.classList.add("drag"); };
  convDrop.ondragleave = (e) => { e.preventDefault(); convDrop.classList.remove("drag"); };
  convDrop.ondrop = (e) => { e.preventDefault(); convDrop.classList.remove("drag"); addConv(e.dataTransfer.files); };
  $("#convClear").onclick = () => { convFiles.forEach((f) => URL.revokeObjectURL(f.url)); convFiles.length = 0; convUrls.forEach((u) => URL.revokeObjectURL(u)); convUrls.length = 0; renderConv(); };
  renderConv();
}
$("#convRun").addEventListener("click", async () => {
  const btn = $("#convRun"); if (!convFiles.length) return;
  btn.disabled = true; btn.classList.add("loading"); $("#convRunLabel").textContent = "Creazione…";
  $("#convResults").innerHTML = ""; $("#convStatus").textContent = "";
  try {
    const { PDFDocument } = await getPdfLib();
    const out = await PDFDocument.create();
    for (let i = 0; i < convFiles.length; i++) {
      const f = convFiles[i].file; const buf = await f.arrayBuffer();
      const bmp = await loadBitmap(f);
      let page;
      if (f.type === "image/png") { const img = await out.embedPng(buf); page = out.addPage([img.width, img.height]); page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height }); }
      else if (f.type === "image/jpeg") { const img = await out.embedJpg(buf); page = out.addPage([img.width, img.height]); page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height }); }
      else {
        const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
        c.getContext("2d").drawImage(bmp, 0, 0);
        const png = await new Promise((r) => c.toBlob(r, "image/png"));
        const img = await out.embedPng(await png.arrayBuffer());
        page = out.addPage([img.width, img.height]); page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      $("#convBarFill").style.width = Math.round(((i + 1) / convFiles.length) * 100) + "%";
    }
    const bytes = await out.save();
    const name = (sanitize($("#convName").value) || "immagini-in-pdf") + ".pdf";
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const a = document.createElement("a"); a.className = "result"; a.href = url; a.download = name;
    a.innerHTML = `<span class="res-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v4h4"/></svg></span><span class="res-txt"><b>${esc(name)}</b><small>${fmtSize(bytes.byteLength)} · ${out.getPageCount()} pagine</small></span><span class="res-dl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"/></svg> Scarica</span>`;
    $("#convResults").appendChild(a);
    $("#convStatus").textContent = `Pronto! ${convFiles.length} ${convFiles.length === 1 ? "immagine unita" : "immagini unite"} in «${name}».`; $("#convStatus").className = "status ok";
    $("#convBarFill").style.width = "100%";
    toast("PDF creato");
  } catch (err) { console.error(err); $("#convStatus").textContent = err.message || "Qualcosa è andato storto."; $("#convStatus").className = "status err"; }
  finally { btn.disabled = false; btn.classList.remove("loading"); $("#convRunLabel").textContent = "Crea PDF"; }
});

/* ---------------- QR ---------------- */
function setupQr() {
  const text = $("#qrText"), out = $("#qrOut"), hint = $("#qrHint"), btn = $("#qrDownload");
  let lastUrl = null;
  // Ogni disegno riceve un numero: se nel frattempo cambia il testo, i disegni
  // asincroni piu vecchi non devono sovrascrivere quello corrente.
  let drawSeq = 0;
  async function draw() {
    const seq = ++drawSeq;
    if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
    const value = text.value.trim();
    btn.disabled = true;
    if (!value) { out.innerHTML = ""; hint.textContent = "Scrivi qualcosa per vedere il codice."; return; }
    try {
      const qrcode = await getQrcode();
      if (seq !== drawSeq) return;
      const size = +$("#qrSize").value;
      const color = $("#qrColor").value;
      // Il QR deve essere scuro su sfondo bianco: un colore troppo chiaro lo rende
      // invisibile e non scansionabile.
      const cr = parseInt(color.slice(1, 3), 16) / 255;
      const cg = parseInt(color.slice(3, 5), 16) / 255;
      const cb = parseInt(color.slice(5, 7), 16) / 255;
      const lum = 0.2126 * cr + 0.7152 * cg + 0.0722 * cb;
      if (!(lum <= 0.6)) {
        out.innerHTML = "";
        hint.textContent = "Colore troppo chiaro: il codice QR non sarebbe leggibile. Scegli un colore scuro.";
        return;
      }
      const qr = qrcode(0, "M");
      qr.addData(value); qr.make();
      const count = qr.getModuleCount();
      // Margine bianco di 4 moduli: senza, molti lettori non riconoscono il codice.
      const pad = 4;
      const cell = Math.max(2, Math.floor(size / (count + pad * 2)));
      const dim = cell * (count + pad * 2);
      const c = document.createElement("canvas");
      c.width = dim; c.height = dim;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, dim, dim);
      ctx.fillStyle = color;
      for (let r = 0; r < count; r++) for (let col = 0; col < count; col++)
        if (qr.isDark(r, col)) ctx.fillRect((col + pad) * cell, (r + pad) * cell, cell, cell);
      out.innerHTML = ""; out.appendChild(c);
      hint.textContent = `${count}×${count} moduli · ${dim}px · margine bianco`;
      c.toBlob((b) => {
        if (seq !== drawSeq) return;
        lastUrl = URL.createObjectURL(b);
        btn.disabled = false;
        btn.onclick = () => {
          const a = document.createElement("a");
          a.href = lastUrl; a.download = "codice-qr.png"; a.click();
          toast("QR scaricato");
        };
      }, "image/png");
    } catch {
      if (seq !== drawSeq) return;
      out.innerHTML = ""; hint.textContent = "Testo troppo lungo per un codice QR.";
    }
  }
  [text, $("#qrSize"), $("#qrColor")].forEach((el) => { el.oninput = draw; });
  draw();
}

/* ---------------- password ---------------- */
function setupPassword() {
  const out = $("#passOut"), len = $("#passLen"), lenVal = $("#passLenVal");
  const boxes = [$("#pLower"), $("#pUpper"), $("#pNum"), $("#pSym")];
  const fill = $("#meterFill"), mText = $("#meterText");
  const sets = ["abcdefghijklmnopqrstuvwxyz", "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "0123456789", "!@#$%^&*()-_=+[]{}<>?"];
  function gen() {
    const pools = boxes.map((b, i) => b.checked ? sets[i] : "").filter(Boolean);
    if (!pools.length) { out.textContent = "Scegli almeno un tipo di carattere."; fill.style.width = "0%"; mText.textContent = ""; return ""; }
    const pool = pools.join("");
    const n = +len.value;
    const arr = new Uint32Array(n);
    crypto.getRandomValues(arr);
    const chars = [...arr].map((v) => pool[v % pool.length]);
    // Un carattere da ogni tipo scelto, poi mescolamento: cosi la garanzia non
    // viene cancellata sovrascrivendo una posizione gia assegnata.
    pools.forEach((p, i) => {
      const r = new Uint32Array(1); crypto.getRandomValues(r);
      chars[i] = p[r[0] % p.length];
    });
    for (let i = n - 1; i > 0; i--) {
      const r = new Uint32Array(1); crypto.getRandomValues(r);
      const j = r[0] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const pwd = chars.join("");
    out.textContent = pwd;
    lenVal.textContent = n;
    const bits = Math.round(n * Math.log2(pool.length));
    const pct = Math.min(100, bits);
    fill.style.width = pct + "%";
    fill.style.background = bits < 60 ? "#e5322d" : bits < 100 ? "#f59e0b" : "#22c55e";
    mText.textContent = `Forza stimata: ${bits} bit — ${bits < 60 ? "corta, aggiungi caratteri" : bits < 100 ? "buona" : "molto forte"}.`;
    return pwd;
  }
  $("#passGen").onclick = gen;
  [len, ...boxes].forEach((el) => { el.oninput = gen; });
  $("#passCopy").onclick = async () => {
    const v = out.textContent;
    if (!v || v.startsWith("Scegli")) return;
    try { await navigator.clipboard.writeText(v); toast("Password copiata ✓"); }
    catch { toast("Copia manuale: seleziona il testo"); }
  };
  gen();
}

/* ---------------- calculators ---------------- */
const CALCS = {
  bmi: {
    fields: [
      { id: "peso", label: "Peso (kg)", value: "70" },
      { id: "altezza", label: "Altezza (cm)", value: "175" },
    ],
    calc(v) {
      const peso = num(v.peso), cm = num(v.altezza), h = cm / 100;
      if (!okNum(peso) || !okNum(h) || peso <= 0 || h <= 0) return [["Inserisci peso e altezza validi: due numeri maggiori di zero.", ""]];
      // Se qualcuno scrive 1,75 al posto di 175 il risultato sarebbe assurdo:
      // accetto solo altezze realistiche espresse in centimetri.
      if (cm < 50 || cm > 300) return [["L'altezza va scritta in centimetri (es. 175), tra 50 e 300 cm.", ""]];
      const imc = peso / (h * h);
      const cat = imc < 18.5 ? "Sottopeso" : imc < 25 ? "Normopeso ✓" : imc < 30 ? "Sovrappeso" : "Obesità";
      const ideal = [18.5 * h * h, 24.9 * h * h];
      return [
        ["Indice di massa corporea (IMC)", imc.toFixed(1).replace(".", ",")],
        ["Categoria", cat],
        ["Peso ideale indicativo", `${ideal[0].toFixed(1).replace(".", ",")} – ${ideal[1].toFixed(1).replace(".", ",")} kg`],
      ];
    },
  },
  salary: {
    fields: [
      { id: "mode", label: "Calcola da", type: "select", options: [["annuo", "Stipendio annuo lordo"], ["mensile", "Stipendio mensile lordo"], ["orario", "Paga oraria"]], value: "annuo" },
      { id: "importo", label: "Importo (€)", value: "30000" },
      { id: "ore", label: "Ore a settimana", value: "40" },
      { id: "settimane", label: "Settimane all'anno", value: "52" },
    ],
    calc(v) {
      const imp = num(v.importo), ore = num(v.ore), sett = num(v.settimane);
      if (!okNum(imp) || !okNum(ore) || !okNum(sett) || imp <= 0 || ore <= 0 || sett <= 0) return [["Inserisci valori validi: numeri maggiori di zero.", ""]];
      if (ore > 168) return [["Le ore a settimana non possono superare 168.", ""]];
      if (sett > 52) return [["Le settimane all'anno non possono superare 52.", ""]];
      let annuo, mensile, orario;
      if (v.mode === "annuo") { annuo = imp; mensile = imp / 12; orario = imp / (ore * sett); }
      else if (v.mode === "mensile") { mensile = imp; annuo = imp * 12; orario = imp * 12 / (ore * sett); }
      else { orario = imp; annuo = imp * ore * sett; mensile = annuo / 12; }
      return [["Stipendio annuo lordo", eur(annuo)], ["Mensile lordo (12 mesi)", eur(mensile)], ["Paga oraria lorda", eur(orario)]];
    },
  },
  mortgage: {
    fields: [
      { id: "importo", label: "Importo del mutuo (€)", value: "200000" },
      { id: "tasso", label: "Tasso annuo (%)", value: "3.5" },
      { id: "anni", label: "Durata (anni)", value: "25" },
    ],
    calc(v) {
      const tasso = num(v.tasso), anni = num(v.anni);
      const P = num(v.importo), r = tasso / 100 / 12, n = Math.round(anni * 12);
      if (!okNum(P) || !okNum(tasso) || !okNum(anni) || P <= 0 || n <= 0 || tasso < 0) return [["Inserisci valori validi: importo e durata maggiori di zero, tasso non negativo.", ""]];
      if (anni > 100) return [["La durata massima è 100 anni.", ""]];
      const rata = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
      return [["Rata mensile", eur(rata)], ["Totale interessi", eur(rata * n - P)], ["Costo totale", eur(rata * n)]];
    },
  },
  percentage: {
    fields: [
      { id: "tipo", label: "Tipo di calcolo", type: "select", options: [["of", "X% di un numero"], ["what", "Che percentuale è X di Y"], ["change", "Variazione da X a Y"], ["disc", "Prezzo scontato"]], value: "of" },
      { id: "a", label: "Valore A", value: "20" },
      { id: "b", label: "Valore B", value: "150" },
    ],
    calc(v) {
      const a = num(v.a), b = num(v.b);
      if (!okNum(a) || !okNum(b)) return [["Inserisci due numeri validi.", ""]];
      if (v.tipo === "of") return [[`${a}% di ${b}`, (a / 100 * b).toLocaleString("it-IT", { maximumFractionDigits: 4 })]];
      if (v.tipo === "what") return b === 0 ? [["Divisione per zero.", ""]] : [[`${a} è il … di ${b}`, (a / b * 100).toLocaleString("it-IT", { maximumFractionDigits: 2 }) + "%"]];
      if (v.tipo === "change") {
        if (a === 0) return [["Il valore iniziale non può essere 0.", ""]];
        const d = (b - a) / Math.abs(a) * 100;
        return [[`Variazione da ${a} a ${b}`, (d >= 0 ? "+" : "") + d.toLocaleString("it-IT", { maximumFractionDigits: 2 }) + "%"]];
      }
      if (a < 0 || a > 100) return [["Lo sconto deve essere tra 0 e 100%.", ""]];
      if (b < 0) return [["Il prezzo non può essere negativo.", ""]];
      return [["Prezzo dopo lo sconto", eur(b - b * a / 100)], ["Risparmio", eur(b * a / 100)]];
    },
  },
  vat: {
    fields: [
      { id: "mode", label: "Calcola da", type: "select", options: [["netto", "Da netto (imponibile)"], ["lordo", "Da lordo (con IVA inclusa)"]], value: "netto" },
      { id: "importo", label: "Importo (€)", value: "100" },
      { id: "aliquota", label: "Aliquota IVA (%)", type: "select", options: [["22", "22%"], ["10", "10%"], ["5", "5%"], ["4", "4%"], ["0", "0%"]], value: "22" },
    ],
    calc(v) {
      const imp = num(v.importo), r = num(v.aliquota) / 100;
      if (!okNum(imp) || !okNum(r) || imp < 0) return [["Inserisci un importo valido: un numero maggiore o uguale a zero.", ""]];
      let netto, iva, lordo;
      if (v.mode === "netto") { netto = imp; iva = imp * r; lordo = netto + iva; }
      else { lordo = imp; netto = imp / (1 + r); iva = lordo - netto; }
      return [["Importo netto (imponibile)", eur(netto)], ["IVA", eur(iva)], ["Importo lordo (totale)", eur(lordo)]];
    },
  },
  markdown: {
    fields: [
      { id: "testo", label: "Testo Markdown", type: "textarea", value: "" },
    ],
    calc(v) {
      return [["HTML generato", markdownToHtml(v.testo || "")]];
    },
  },
  case: {
    fields: [
      { id: "testo", label: "Testo da convertire", type: "textarea", value: "" },
      { id: "stile", label: "Stile", type: "select", options: [["upper", "MAIUSCOLO"], ["lower", "minuscolo"], ["title", "Titolo (Prima Lettera Maiuscola)"], ["sentence", "Prima lettera di frase"], ["camel", "camelCase"], ["pascal", "PascalCase"], ["snake", "snake_case"], ["kebab", "kebab-case"]], value: "upper" },
    ],
    calc(v) {
      const t = v.testo || "";
      const words = t.toLowerCase().split(/[^a-zàèéìòù0-9]+/i).filter(Boolean);
      const cap = (w) => w ? w[0].toUpperCase() + w.slice(1) : w;
      let out = t;
      if (v.stile === "upper") out = t.toUpperCase();
      else if (v.stile === "lower") out = t.toLowerCase();
      else if (v.stile === "title") out = t.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
      else if (v.stile === "sentence") out = t.toLowerCase().replace(/(^|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
      else if (v.stile === "camel") out = words.map((w, i) => i === 0 ? w : cap(w)).join("");
      else if (v.stile === "pascal") out = words.map(cap).join("");
      else if (v.stile === "snake") out = words.join("_");
      else if (v.stile === "kebab") out = words.join("-");
      return [["Risultato", out]];
    },
  },

  words: {
    fields: [
      { id: "testo", label: "Testo da analizzare", type: "textarea", value: "" },
    ],
    calc(v) {
      const t = v.testo || "";
      const parole = (t.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length;
      const caratteri = t.length;
      const senzaSpazi = t.replace(/\s/g, "").length;
      let frasi = (t.match(/[^.!?]+[.!?]+/g) || []).length;
      // Anche una frase finale senza punto e una frase: l'utente la vede.
      if (t.trim() && !/[.!?…]["'”’)\]]*\s*$/.test(t.trim())) frasi++;
      const paragrafi = t.trim() ? t.trim().split(/\n\s*\n/).length : 0;
      const minuti = parole / 200;
      return [
        ["Parole", String(parole)],
        ["Caratteri", String(caratteri)],
        ["Caratteri senza spazi", String(senzaSpazi)],
        ["Frasi", String(frasi)],
        ["Paragrafi", String(paragrafi)],
        ["Tempo di lettura (ca.)", minuti < 1 ? "meno di 1 minuto" : `~${Math.ceil(minuti)} min`],
      ];
    },
  },
};

function mdInline(s) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function markdownToHtml(md) {
  const lines = String(md).split(/\r?\n/);
  let html = "", inList = false, inCode = false, codeBuf = [];
  const closeList = () => { if (inList) { html += "</ul>"; inList = false; } };
  for (const raw of lines) {
    const line = raw;
    if (/^```/.test(line.trim())) {
      if (inCode) { html += "<pre><code>" + esc(codeBuf.join("\n")) + "</code></pre>"; codeBuf = []; inCode = false; }
      else { closeList(); inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    const t = line.trim();
    if (!t) { closeList(); continue; }
    if (/^---+$/.test(t)) { closeList(); html += "<hr>"; continue; }
    const h = t.match(/^(#{1,6})\s+(.*)$/);
    if (h) { closeList(); html += `<h${h[1].length}>${mdInline(h[2])}</h${h[1].length}>`; continue; }
    if (/^[-*+]\s+/.test(t)) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${mdInline(t.replace(/^[-*+]\s+/, ""))}</li>`; continue; }
    closeList(); html += `<p>${mdInline(t)}</p>`;
  }
  if (inCode) html += "<pre><code>" + esc(codeBuf.join("\n")) + "</code></pre>";
  closeList();
  return html;
}
function fullHtmlDoc(md) {
  const body = markdownToHtml(md);
  return '<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Pagina convertita</title>\n<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 16px;line-height:1.6}pre{background:#111827;color:#f3f4f6;padding:12px;border-radius:8px;overflow:auto}code{background:#eef2f7;padding:1px 5px;border-radius:4px}pre code{background:none;padding:0;color:inherit}hr{border:0;border-top:1px solid #d1d5db;margin:24px 0}</style>\n</head>\n<body>\n' + body + '\n</body>\n</html>';
}

function setupCalc(kind) {
  const conf = CALCS[kind];
  const box = $("#calcFields"), out = $("#calcOut");
  box.innerHTML = conf.fields.map((f) => {
    if (f.type === "textarea") return `<label class="field"><span>${esc(f.label)}</span><textarea id="calc-${f.id}" class="calc-textarea" rows="7" placeholder="Incolla o scrivi qui il tuo testo…" autocomplete="off"></textarea></label>`;
    return f.type === "select"
      ? `<label class="field"><span>${esc(f.label)}</span><select id="calc-${f.id}">${f.options.map(([val, lab]) => `<option value="${val}" ${val === f.value ? "selected" : ""}>${esc(lab)}</option>`).join("")}</select></label>`
      : `<label class="field"><span>${esc(f.label)}</span><input id="calc-${f.id}" type="text" inputmode="decimal" value="${esc(f.value)}" autocomplete="off" /></label>`;
  }).join("");
  const labelUpdate = () => {
    const a = $("#calc-a"), b = $("#calc-b");
    if (!a || !b) return;
    const tipo = $("#calc-tipo")?.value;
    const labels = { of: ["Percentuale (%)", "Numero"], what: ["Valore X", "Valore totale Y"], change: ["Valore iniziale", "Valore finale"], disc: ["Sconto (%)", "Prezzo (€)"] };
    if (labels[tipo]) {
      a.parentElement.querySelector("span").textContent = labels[tipo][0];
      b.parentElement.querySelector("span").textContent = labels[tipo][1];
    }
  };
  function update() {
    labelUpdate();
    const vals = {};
    conf.fields.forEach((f) => vals[f.id] = $("#calc-" + f.id).value);
    out.innerHTML = conf.calc(vals).map(([k, v]) => {
      if (v === "") return `<p class="calc-msg">${esc(k)}</p>`;
      if (kind === "case") {
        const url = URL.createObjectURL(new Blob([v], { type: "text/plain;charset=utf-8" }));
        return `<div class="calc-row"><span>Testo convertito</span><code class="md-code">${esc(v)}</code></div><div class="calc-row"><span>Download</span><a class="btn small" href="${url}" download="testo-convertito.txt">Scarica .txt</a></div>`;
      }
      if (kind === "markdown") {
        const html = '<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<title>Mia pagina</title>\n</head>\n<body>\n' + v + '\n</body>\n</html>';
        const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
        return `<div class="calc-row"><span>Anteprima HTML</span><a class="btn small" href="${url}" download="pagina.html">Scarica pagina.html</a></div><div class="calc-row"><span>Codice</span><code class="md-code">${esc(v)}</code></div>`;
      }
      return `<div class="calc-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`;
    }).join("");
  }
  box.querySelectorAll("input,select,textarea").forEach((el) => { el.addEventListener("input", update); el.addEventListener("change", update); });
  if (kind === "case" && currentVariant?.presetCalc) { const st = $("#calc-stile"); if (st) st.value = currentVariant.presetCalc; }
  update();
}

/* ---------------- HTML -> PDF print & Text -> Word ---------------- */
/* L'HTML scritto dall'utente non deve eseguire codice: tolgo script, eventi e link javascript. */
function sanitizeHtmlDoc(src) {
  const doc = new DOMParser().parseFromString(src, "text/html");
  doc.querySelectorAll("script, iframe, object, embed, base, noscript").forEach((n) => n.remove());
  doc.querySelectorAll("meta[http-equiv]").forEach((n) => {
    if ((n.getAttribute("http-equiv") || "").toLowerCase() === "refresh") n.remove();
  });
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((a) => {
      const name = a.name.toLowerCase();
      const val = a.value.trim();
      const isUrlAttr = ["href", "src", "xlink:href", "formaction", "action", "poster"].includes(name);
      if (name.startsWith("on") || (isUrlAttr && /^javascript:/i.test(val)) || (isUrlAttr && /^data:text\/html/i.test(val))) el.removeAttribute(a.name);
    });
  });
  const head = doc.head || doc.documentElement.insertBefore(doc.createElement("head"), doc.documentElement.firstChild);
  const meta = doc.createElement("meta");
  meta.setAttribute("http-equiv", "Content-Security-Policy");
  meta.setAttribute("content", "default-src 'none'; script-src 'none'; frame-src 'none'; style-src 'unsafe-inline' *; img-src * data:; font-src * data:; media-src *");
  head.prepend(meta);
  return "<!doctype html>" + doc.documentElement.outerHTML;
}
function setupHtml() {
  $("#htmlPdfBtn").onclick = () => {
    const src = $("#htmlSrc").value;
    const st = $("#htmlStatus");
    if (!src.trim()) { st.textContent = "Incolla prima il codice HTML."; st.className = "status err"; return; }
    const safe = sanitizeHtmlDoc(src);
    const url = URL.createObjectURL(new Blob([safe], { type: "text/html" }));
    const w = window.open(url, "_blank");
    if (!w) { st.textContent = "Il browser ha bloccato la nuova scheda. Consenti i pop-up per questo sito."; st.className = "status err"; URL.revokeObjectURL(url); return; }
    st.textContent = "Pagina aperta in una nuova scheda. Premi Ctrl+P (Cmd+P su Mac) e scegli «Salva come PDF». Gli script del codice sono disattivati.";
    st.className = "status ok";
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
}
function setupTextWord() {
  $("#twBtn").onclick = async () => {
    const btn = $("#twBtn");
    const title = sanitize($("#twTitle").value);
    const text = $("#twText").value;
    const res = $("#twResults");
    if (!text.trim()) { toast("Scrivi prima il testo"); return; }
    btn.disabled = true; btn.classList.add("loading");
    $("#twBtnLabel").textContent = "Creazione…";
    res.innerHTML = "";
    const items = [];
    if (title) items.push({ text: title, style: "title" });
    text.split(/\r?\n/).forEach((ln) => {
      const t = ln.trim();
      if (t.startsWith("## ")) items.push({ text: t.slice(3), style: "h2" });
      else if (t.startsWith("# ")) items.push({ text: t.slice(2), style: "title" });
      else if (t.startsWith("- ")) items.push({ text: t.slice(2), list: true });
      else items.push({ text: t });
    });
    const blob = await docxBlob(items);
    const name = (title || "documento") + ".docx";
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.className = "result"; a.href = url; a.download = name;
    a.innerHTML = `<span class="res-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v4h4"/></svg></span><span class="res-txt"><b>${esc(name)}</b><small>${fmtSize(blob.size)}</small></span><span class="res-dl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"/></svg> Scarica</span>`;
    res.appendChild(a);
    toast("Documento Word creato");
    btn.disabled = false; btn.classList.remove("loading");
    $("#twBtnLabel").textContent = "Scarica documento Word";
  };
}

const pillEl = $("#top .pill");
if (pillEl) pillEl.innerHTML = `<span class="dot"></span> ${TOOLS.length} strumenti · Gratis · Nel browser`;

/* ---------------- deep link: /tool-id or #tool-id ---------------- */
const pathSeg = location.pathname.replace(/^\/|\/$/g, "").replace(/\.html$/, "");
const hashTool = location.hash.replace("#", "");
const variantHit = VARIANTS.find((v) => v.slug === pathSeg) || VARIANTS.find((v) => v.slug === hashTool);
if (variantHit) openTool(variantHit.parent, variantHit.slug);
else if (TOOLS.some((t) => t.id === pathSeg)) openTool(pathSeg);
else if (TOOLS.some((t) => t.id === hashTool)) openTool(hashTool);
