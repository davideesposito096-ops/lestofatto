/*
  Contenuti editoriali delle pagine varianti.
  Un'unica fonte per il render nel browser (src/main.js) e per le pagine
  statiche generate in build (scripts/seo-pages.mjs).
  Le informazioni descrivono solo comportamenti realmente implementati.
*/
const c = (group, description, intro, useCases, limits, faqs, extra = {}) => ({
  group, description, intro, useCases, limits, faqs, ...extra,
});

export const VARIANT_CONTENT = {
  "wav-in-mp3": c(
    "audio",
    "Converti WAV in MP3 nel browser: file più leggero per email, auto e telefoni. Nessun caricamento su server.",
    "Il WAV conserva l'audio PCM senza compressione: è fedele, ma occupa molto spazio. L'MP3 riduce il peso ed è letto praticamente ovunque, con una perdita di qualità controllata.",
    ["Registrazioni vocali troppo pesanti da inviare via email", "Basi musicali da ascoltare in auto o sullo smartphone", "Archiviare lunghe registrazioni occupando meno spazio"],
    "L'MP3 è un formato con perdita: non riporta indietro i dettagli già persi. Per montaggio o archivio professionale conserva il WAV originale.",
    [["La qualità peggiora?", "Sì, l'MP3 è lossy. La perdita è contenuta ma non nulla; per l'ascolto quotidiano è di solito impercettibile."], ["Posso convertire più WAV insieme?", "Sì: puoi aggiungere più file e convertirli in un'unica elaborazione."]]
  ),
  "m4a-in-mp3": c(
    "audio",
    "Da M4A a MP3 nel browser per far leggere le registrazioni iPhone anche a lettori e autoradio più vecchi.",
    "I file M4A contengono spesso audio AAC, il formato tipico di iPhone e dell'ecosistema Apple. L'MP3 è più universale: utile quando un dispositivo o un programma non apre l'M4A.",
    ["Note vocali e memo registrati con iPhone", "File audio Apple da riprodurre su autoradio o lettori datati", "Ridurre la dipendenza da codec AAC in un archivio misto"],
    "La conversione decodifica l'AAC e ricodifica in MP3: è una perdita di seconda generazione. Se il dispositivo legge già l'M4A, non serve convertire.",
    [["Perché il mio lettore non apre l'M4A?", "Alcuni lettori supportano l'MP3 ma non il contenitore MP4/AAC. La conversione risolve la compatibilità."], ["Il file M4A originale viene modificato?", "No: resta intatto sul tuo dispositivo. Viene creato un nuovo file MP3."]]
  ),
  "ogg-in-mp3": c(
    "audio",
    "Converti OGG in MP3 nel browser per riprodurre i file su telefoni, auto e programmi che non supportano Ogg.",
    "I file OGG sono un contenitore che di solito contiene audio Vorbis o Opus. Sono comuni nel mondo open source e sul web, ma non tutti i lettori li riconoscono; l'MP3 è la scelta più compatibile.",
    ["File OGG scaricati da archivi o giochi", "Audio da condividere con chi usa lettori MP3 tradizionali", "Uniformare una cartella con formati audio diversi"],
    "La conversione da Ogg a MP3 è lossy-to-lossy: non recupera qualità e può cambiare leggermente il suono. Verifica sempre il risultato su un file importante.",
    [["Ogg e Opus sono la stessa cosa?", "No: Ogg è il contenitore, Opus o Vorbis sono i codec audio che può trasportare."], ["Funziona anche con OGG Opus?", "Sì, se il file è leggibile da FFmpeg nel browser; in caso contrario prova la pagina OPUS in MP3."]]
  ),
  "opus-in-mp3": c(
    "audio",
    "Da OPUS a MP3 nel browser: utile per le note vocali WhatsApp e per i lettori che non supportano Opus.",
    "Opus è un codec molto efficiente, usato dalle note vocali e dallo streaming moderno. L'MP3 è meno efficiente ma è compatibile con quasi tutti i dispositivi e i programmi.",
    ["Note vocali WhatsApp da archiviare o riascoltare su altri lettori", "File OPUS esportati da app di registrazione", "Condividere audio con chi non ha un lettore Opus"],
    "La ricodifica in MP3 introduce una perdita ulteriore. Per l'ascolto va bene; per l'editing conserva l'Opus originale.",
    [["Le note vocali WhatsApp sono OPUS?", "Spesso sì, anche se l'estensione può essere .opus o .ogg. Il selettore accetta entrambe."], ["Perdo la voce originale?", "No, il file di partenza resta sul tuo dispositivo; viene creato un nuovo MP3."]]
  ),
  "mp3-in-wav": c(
    "audio",
    "Converti MP3 in WAV nel browser per lavorare in un editor audio o ottenere PCM non compresso.",
    "Il WAV è PCM non compresso: comodo per montaggio, elaborazioni e programmi che accettano solo WAV. Convertire un MP3 in WAV non aggiunge qualità: il dettaglio perso dall'MP3 non torna.",
    ["Aprire un MP3 in un editor che richiede WAV", "Montaggio audio con tagli e filtri", "Creare una copia PCM per elaborazioni successive"],
    "Il WAV risultante è molto più grande dell'MP3 e non migliora la qualità. Non usarlo per risparmiare spazio.",
    [["Il WAV suona meglio dell'MP3?", "No: contiene gli stessi dati decodificati, senza recuperare ciò che l'MP3 aveva scartato."], ["Perché il file è così grande?", "Il WAV non comprime: più durata e più canali significano più byte."]]
  ),
  "mp3-in-ogg": c(
    "audio",
    "Converti MP3 in OGG nel browser per ottenere un file Vorbis adatto a web, app e lettori open source.",
    "L'OGG creato da questa pagina contiene audio Vorbis. È un formato aperto e diffuso nelle applicazioni web; l'MP3 resta più universale sui dispositivi consumer.",
    ["Audio per una pagina web o un'app che accetta OGG", "Ridurre il peso di un archivio MP3", "Preparare file per lettori che preferiscono Vorbis"],
    "La conversione è lossy-to-lossy: non migliora la qualità. Alcuni lettori hardware non leggono OGG, quindi verifica il dispositivo di destinazione.",
    [["OGG è più piccolo dell'MP3?", "Spesso sì a parità di qualità percepita, ma dipende dal contenuto e dalla codifica."], ["Il file OGG è compatibile con iPhone?", "Non tutti i lettori iOS accettano OGG; in quel caso è meglio mantenere l'MP3."]]
  ),
  "mp4-in-mp3": c(
    "video",
    "Estrai l'audio da un video MP4 e scaricalo in MP3, nel browser, senza caricare il video su un server.",
    "Da un video MP4 puoi ricavare solo la traccia audio: comodo per riascoltare una lezione, una riunione o una canzone senza portare dietro il video. L'MP3 risultante è leggero e universale.",
    ["Lezioni o webinar registrati in MP4", "Estrarre la musica da un video", "Ridurre il peso di una registrazione video da archiviare"],
    "Il video non viene incluso nel risultato. La prima conversione carica il motore audio-video (circa 30 MB), quindi può richiedere qualche secondo.",
    [["Il video viene caricato online?", "No: viene letto ed elaborato localmente nel browser."], ["Perché la prima conversione è lenta?", "Il motore FFmpeg (circa 30 MB) viene scaricato una sola volta e poi riutilizzato."]]
  ),
  "mp4-in-wav": c(
    "video",
    "Estrai la traccia audio di un video MP4 in WAV non compresso, per montaggio o elaborazione successiva.",
    "Il WAV è la scelta quando serve PCM non compresso: editor audio, trascrizione, filtri. Rispetto all'estrazione in MP3 il file è molto più grande ma conserva il campionamento decodificato.",
    ["Montaggio audio di una lezione registrata in video", "Passare l'audio a un programma che accetta solo WAV", "Elaborare la voce senza una seconda compressione lossy"],
    "Il WAV non è compresso e può occupare centinaia di megabyte per video lunghi. Per il solo ascolto è più pratico l'MP3.",
    [["Il WAV mantiene la qualità del video?", "Conserva il PCM decodificato, ma non può ricreare dettagli assenti nella traccia originale."], ["Il video originale viene modificato?", "No, viene creato un nuovo file audio."]]
  ),
  "mov-in-mp3": c(
    "video",
    "Da MOV a MP3 nel browser: estrai l'audio dei video QuickTime, tipici di iPhone e macOS, senza inviare file.",
    "I file MOV sono contenitori QuickTime usati da fotocamere, iPhone e macOS. Se ti serve solo la voce o la musica, l'MP3 è più leggero e più facile da condividere.",
    ["Video registrati con iPhone o fotocamera", "Estrarre la voce da un'intervista in MOV", "Ridurre il peso di una registrazione video da archiviare"],
    "Viene estratto solo l'audio: il risultato non contiene immagini. La prima conversione può richiedere il download del motore FFmpeg.",
    [["MOV e MP4 sono uguali?", "Sono contenitori diversi; il MOV è tipico di QuickTime e può contenere codec diversi. Questa pagina estrae l'audio."], ["Posso estrarre anche il video?", "No, questa pagina produce solo audio MP3."]]
  ),
  "mp4-in-gif": c(
    "video",
    "Trasforma un breve video MP4 in GIF animata nel browser: 10 fps, larghezza 480 px, senza audio.",
    "La GIF è un'animazione senza audio che si riproduce ovunque, dai messaggi ai social. Questa pagina ridimensiona il video a 480 px di larghezza e usa 10 fotogrammi al secondo per contenere il peso.",
    ["Clip brevi da condividere in chat", "Anteprime animate per una pagina web", "Estrarre un momento buffo da un video"],
    "Una GIF può pesare più del video originale e non ha audio. Per video lunghi il file diventa poco pratico: meglio tagliare prima la clip.",
    [["Perché la GIF non ha audio?", "Il formato GIF non supporta l'audio; l'audio viene rimosso."], ["Posso scegliere durata o risoluzione?", "In questa pagina no: il formato è fissato a 10 fps e 480 px di larghezza."]]
  ),
  "mov-in-mp4": c(
    "video",
    "Converti MOV in MP4 nel browser con video H.264 e audio AAC, per una maggiore compatibilità.",
    "Il MOV è il formato QuickTime; l'MP4 con H.264/AAC è letto da più dispositivi, browser e piattaforme social. La ricodifica può cambiare leggermente qualità e peso.",
    ["Video iPhone da pubblicare su siti e social", "File MOV che un vecchio lettore non apre", "Uniformare video di provenienze diverse"],
    "La ricodifica non è una semplice copia del contenitore: video e audio vengono ricodificati. Per video molto lunghi l'elaborazione nel browser può richiedere tempo e memoria.",
    [["Perdo qualità?", "Sì, la ricodifica è lossy. La perdita dipende dal contenuto e dalla codifica; conserva l'originale se ti serve il massimo."], ["Perché serve FFmpeg?", "La conversione avviene nel browser tramite FFmpeg compilato in WebAssembly."]]
  ),
  "webp-in-png": c(
    "image",
    "Converti WebP in PNG nel browser: mantieni la trasparenza e ottieni un formato universale, senza perdita.",
    "Il WebP è moderno e leggero, ma non tutti i programmi lo aprono. Il PNG è universale e senza perdita; se l'immagine ha trasparenza, il PNG la conserva.",
    ["WebP scaricato dal web da riaprire in un editor", "Immagini con sfondo trasparente", "File da consegnare a un programma che non accetta WebP"],
    "Il PNG può essere molto più grande del WebP. La conversione non aggiunge dettaglio: il contenuto è quello dell'immagine di partenza.",
    [["La trasparenza resta?", "Sì, il PNG conserva il canale alpha dell'immagine decodificata."], ["Il PNG è senza perdita?", "Sì, il contenitore PNG è lossless; non recupera però eventuali perdite già presenti nel WebP."]]
  ),
  "webp-in-jpg": c(
    "image",
    "Da WebP a JPG nel browser: un file leggero e compatibile con programmi e servizi che non accettano WebP.",
    "Il JPG è il formato più diffuso per foto e allegati. Convertendo da WebP si ottiene un file compatibile, ma la trasparenza viene appiattita su sfondo bianco.",
    ["Foto WebP da inviare via email", "Immagini per un modulo che accetta solo JPG", "Ridurre la dimensione di un'immagine già compressa"],
    "Il JPG è lossy e non supporta la trasparenza: gli angoli trasparenti diventano bianchi. Se ti serve l'alpha, usa il PNG.",
    [["La trasparenza viene mantenuta?", "No: il JPG non ha canale alpha e lo sfondo trasparente diventa bianco."], ["La qualità peggiora?", "Sì, la ricodifica JPG è lossy; puoi alzare la qualità dal cursore."]]
  ),
  "avif-in-jpg": c(
    "image",
    "Converti AVIF in JPG nel browser per aprire l'immagine su programmi e servizi che non supportano AVIF.",
    "AVIF è un formato moderno molto efficiente, ma non tutti gli editor e i servizi lo accettano. Il JPG è universale; la conversione decodifica l'AVIF e ricodifica in JPG.",
    ["Immagini AVIF scaricate dal web da riaprire in un editor", "Foto da caricare su un portale che accetta solo JPG", "Ridurre la dipendenza da AVIF in un archivio misto"],
    "Il JPG è lossy e non conserva la trasparenza. La decodifica AVIF dipende dal browser: Chrome la supporta, altri browser potrebbero non riuscirci.",
    [["AVIF è supportato da tutti i browser?", "No. La decodifica in ingresso dipende dal browser; questa pagina funziona dove il browser sa leggere AVIF."], ["La trasparenza resta?", "No, il JPG non ha canale alpha."]]
  ),
  "avif-in-png": c(
    "image",
    "Da AVIF a PNG nel browser: conserva la trasparenza e passa a un formato senza perdita e universale.",
    "Il PNG è lossless e supporta la trasparenza; è utile quando l'AVIF deve essere aperto da un programma che non lo legge. Il file risultante può essere più grande dell'originale.",
    ["Immagini AVIF con trasparenza da modificare", "Asset da consegnare a un editor che non accetta AVIF", "Archiviare una copia PNG senza ulteriore perdita"],
    "Il PNG non recupera dettagli persi nella codifica AVIF e può pesare molto di più. La decodifica AVIF dipende dal browser.",
    [["Il PNG mantiene la trasparenza?", "Sì, il canale alpha viene conservato."], ["Posso scegliere la qualità?", "Il PNG è lossless: non c'è un cursore di qualità da impostare."]]
  ),
  "svg-in-png": c(
    "image",
    "Converti SVG in PNG nel browser: un'immagine raster pronta per documenti, chat e programmi che non leggono SVG.",
    "L'SVG è un formato vettoriale, ma questa conversione lo rasterizza alla dimensione intrinseca del file. Il PNG risultante ha pixel definiti e può essere ingrandito solo perdendo nitidezza.",
    ["Icone o loghi SVG da inserire in un documento", "Immagini per programmi che accettano solo PNG", "Anteprime raster di un disegno vettoriale"],
    "Il PNG non è vettoriale: ingrandirlo lo sgrana. La dimensione dipende dalle misure dichiarate nell'SVG; alcuni file senza width/height possono risultare piccoli.",
    [["Il PNG resta scalabile?", "No: è un raster. Per la stampa di un logo serve il vettoriale originale o un PNG a risoluzione adeguata."], ["La trasparenza viene mantenuta?", "Sì, se l'SVG ha uno sfondo trasparente il PNG lo conserva."]]
  ),
  "png-in-jpg": c(
    "image",
    "Comprimi un PNG in JPG nel browser: file più leggero per foto e allegati, con sfondo bianco al posto della trasparenza.",
    "Il JPG è pensato per le fotografie: riduce il peso con una perdita controllata. Il PNG è senza perdita ma può essere molto più grande; convertirlo in JPG è utile per email e moduli.",
    ["Foto PNG da inviare via email", "Immagini che superano il limite di un modulo", "Ridurre il peso di una schermata o di una foto"],
    "Il JPG non supporta la trasparenza: le aree trasparenti diventano bianche. Il testo nitido e le linee sottili possono mostrare artefatti; per grafica e loghi meglio il PNG.",
    [["La trasparenza viene persa?", "Sì: il JPG non ha alpha e lo sfondo diventa bianco."], ["Posso regolare la qualità?", "Sì, dal cursore. Valori alti conservano più dettaglio ma pesano di più."]]
  ),
  "jpg-in-png": c(
    "image",
    "Converti JPG in PNG nel browser: un contenitore senza perdita, utile per editing e compatibilità.",
    "Il PNG è lossless e supporta la trasparenza, ma non può ricreare i dettagli già persi dal JPG. La conversione è utile per lavorare in un formato che non ricomprime ulteriormente.",
    ["Foto JPG da modificare più volte senza ulteriori perdite", "Immagini da inserire in un documento che richiede PNG", "Creare una copia PNG di un'immagine per un archivio"],
    "Il PNG può essere molto più grande del JPG. Non aspettarti un miglioramento della qualità: il dettaglio mancante nel JPG non torna.",
    [["Il PNG sarà più nitido?", "No, conserva gli stessi pixel del JPG. Cambia il contenitore, non l'informazione."], ["Perché il file è più grande?", "Il PNG non usa la compressione lossy del JPG."]]
  ),
  "png-in-webp": c(
    "image",
    "Converti PNG in WebP nel browser: un formato moderno, leggero e con supporto alla trasparenza.",
    "Il WebP è pensato per il web: a parità di qualità percepita può essere più leggero del PNG e supporta la trasparenza. È letto dai browser moderni, non da tutti i programmi desktop.",
    ["Immagini per un sito o un'app", "Foto PNG da alleggerire mantenendo l'alpha", "Asset web con tempi di caricamento più bassi"],
    "Il WebP è lossy se usi il cursore qualità; per la grafica con testo valuta valori alti o il PNG. I programmi molto vecchi potrebbero non aprirlo.",
    [["La trasparenza resta?", "Sì, il WebP supporta il canale alpha."], ["È più leggero del PNG?", "Spesso sì, ma dipende dal contenuto e dalla qualità scelta."]]
  ),
  "jpg-in-webp": c(
    "image",
    "Da JPG a WebP nel browser per ridurre il peso delle foto senza cambiare le dimensioni in pixel.",
    "Il WebP è il formato moderno per le immagini web: può ridurre il peso rispetto al JPG mantenendo una buona qualità. È supportato dai browser recenti, non da tutti i programmi.",
    ["Foto per un sito o un blog", "Immagini da alleggerire per il mobile", "Asset web con qualità regolabile"],
    "La conversione è lossy se riduci la qualità. Non recupera dettagli assenti nel JPG e alcuni programmi desktop non aprono WebP.",
    [["È meglio del JPG?", "Per il web spesso sì, grazie al peso inferiore; per la massima compatibilità il JPG resta più universale."], ["Posso regolare la qualità?", "Sì, con il cursore. Valori bassi alleggeriscono ma introducono artefatti."]]
  ),
  "png-in-svg": c(
    "image",
    "Da PNG a SVG nel browser: il file ottenuto è un contenitore SVG con l'immagine raster incorporata, non un vero vettoriale.",
    "Questa pagina crea un SVG che contiene il PNG come immagine. È utile per alcuni flussi che accettano solo l'estensione .svg, ma non trasforma il disegno in vettoriale: ingrandendolo resteranno i pixel.",
    ["Un programma che accetta solo .svg ma mostra immagini raster", "Incorporare un'immagine in un contenitore SVG", "Test o conversione rapida di un asset"],
    "Non è una vettorializzazione: il contenuto resta raster e può pesare quanto il PNG. Per un logo scalabile serve un SVG disegnato o vettorizzato con uno strumento dedicato.",
    [["Il risultato è scalabile?", "No: è un raster dentro un SVG. Ingrandendolo si sgrana."], ["Perché usarlo?", "Solo per compatibilità con flussi che richiedono l'estensione .svg; per il web è meglio il PNG."]],
    { index: false }
  ),
  "jpg-in-svg": c(
    "image",
    "Da JPG a SVG nel browser: un contenitore SVG con la foto incorporata, non un'immagine vettoriale.",
    "L'SVG creato contiene il JPG come immagine. È una conversione di contenitore, non una vettorizzazione: la foto resta composta da pixel e non diventa scalabile.",
    ["Flussi che richiedono l'estensione .svg", "Incorporare una foto in un contenitore SVG", "Conversione rapida per un test"],
    "Il file può essere grande e non è adatto a loghi o disegni tecnici. Per un vero vettoriale serve un percorso di vettorizzazione dedicato.",
    [["È un'immagine vettoriale?", "No, è un JPG incorporato in un SVG. La qualità dipende dai pixel originali."], ["Meglio JPG o SVG?", "Per una foto il JPG è più semplice e compatibile; l'SVG contenitore serve solo in casi specifici."]],
    { index: false }
  ),
  "pdf-in-png": c(
    "pdf",
    "Converti ogni pagina di un PDF in PNG ad alta risoluzione nel browser: utile per immagini nitide e senza perdita.",
    "Il PNG è senza perdita e conserva bene testo, linee e sfondi trasparenti. Ogni pagina del PDF viene renderizzata a risoluzione doppia rispetto allo schermo e salvata come file separato.",
    ["Pagine di PDF da inserire in una presentazione", "Documenti da condividere come immagini", "Anteprime nitide senza artefatti JPG"],
    "Il PNG può pesare più del JPG e il testo nell'immagine non è più selezionabile. Non è un OCR: le scansioni senza testo restano immagini.",
    [["Ottengo un file per pagina?", "Sì, con nomi progressivi pagina-1.png, pagina-2.png e così via."], ["Il testo resta selezionabile?", "No: il PDF viene rasterizzato. Per il testo usa PDF in testo o PDF in Word."]]
  ),
  "comprimi-jpg": c(
    "compress",
    "Comprimi immagini JPG nel browser scegliendo la qualità: riduci il peso senza cambiare le dimensioni in pixel.",
    "Il JPG è già un formato compresso: questa pagina lo ricodifica a una qualità scelta. È il modo più diretto per alleggerire foto da email, moduli e siti web.",
    ["Foto da allegare a un'email", "Immagini oltre il limite di un modulo", "Foto per il web con peso contenuto"],
    "La compressione è lossy: più abbassi la qualità, più aumentano artefatti e perdita di dettaglio. Non recupera qualità da un JPG già molto compresso.",
    [["Quale qualità scegliere?", "Per il web 60–75% è spesso un buon compromesso; per la stampa resta su valori alti."], ["Le dimensioni cambiano?", "No, i pixel restano gli stessi: cambia la compressione."]]
  ),
  "comprimi-png": c(
    "compress",
    "Comprimi un PNG nel browser senza perdita: il cursore qualità non si applica, ma il file viene ricodificato.",
    "Il PNG è un formato lossless: non ha un parametro di qualità come il JPG. Questa pagina ridisegna l'immagine su canvas e la risalva in PNG, il che può ridurre metadati o cambiare leggermente l'organizzazione dei dati.",
    ["Uniformare un PNG prima di inviarlo", "Ridurre metadati non necessari", "Preparare un'immagine per un programma che richiede PNG"],
    "Il risparmio può essere modesto o nullo: il PNG non perde qualità, quindi non aspettarti la riduzione di un JPG. Per foto e immagini grandi valuta JPG o WebP.",
    [["Il cursore qualità non fa nulla?", "Sul PNG non ha effetto: il formato è lossless e non accetta quel parametro."], ["La trasparenza resta?", "Sì, il PNG conserva il canale alpha."]]
  ),
  "comprimi-webp": c(
    "compress",
    "Comprimi un'immagine in WebP nel browser con qualità regolabile: un formato moderno e leggero per il web.",
    "Il WebP è pensato per il web e supporta la trasparenza. Riducendo la qualità puoi alleggerire molto le foto, ma i programmi più vecchi potrebbero non aprire il file.",
    ["Immagini per un sito o un'app", "Foto da alleggerire mantenendo l'alpha", "Asset web con qualità regolabile"],
    "La compressione è lossy se abbassi la qualità; la grafica con testo può mostrare artefatti. Verifica il risultato sul dispositivo di destinazione.",
    [["Meglio WebP o JPG?", "Per il web il WebP è spesso più leggero; per la massima compatibilità il JPG è più universale."], ["La trasparenza resta?", "Sì, il WebP supporta il canale alpha."]]
  ),
  "crea-zip": c(
    "zip",
    "Crea un archivio ZIP nel browser con più file, senza caricarli su un server. I nomi duplicati vengono rinominati.",
    "Lo ZIP riunisce più file in un unico download. La compressione avviene localmente con DEFLATE; se due file hanno lo stesso nome, il secondo diventa nome-2 per evitare sovrascritture.",
    ["Raggruppare documenti per una pratica", "Inviare più foto in un solo allegato", "Archiviare file di un progetto"],
    "Il file ZIP viene costruito in memoria: archivi molto grandi possono richiedere RAM e tempo. Non è un backup cifrato e non protegge con password.",
    [["Posso aggiungere qualsiasi tipo di file?", "Sì, lo strumento accetta file di qualsiasi tipo."], ["Cosa succede con nomi uguali?", "I duplicati vengono rinominati automaticamente (es. nota-2.txt)."]]
  ),
  "estrai-zip": c(
    "zip",
    "Estrai i file da uno ZIP nel browser: le cartelle vengono appiattite e i nomi duplicati rinominati.",
    "Apri un archivio ZIP e scarica i file contenuti uno a uno. Le sottocartelle non vengono ricreate: i file arrivano nella stessa vista, con il nome originale e un suffisso se serve.",
    ["Recuperare documenti da un archivio ricevuto", "Estrarre foto o PDF da uno ZIP", "Controllare il contenuto prima di usarlo"],
    "Funziona con archivi ZIP standard; archivi molto grandi o protetti da password possono non essere leggibili. Le cartelle originali non vengono conservate.",
    [["Le cartelle vengono mantenute?", "No: i file vengono appiattiti e scaricati singolarmente."], ["Posso estrarre più ZIP insieme?", "La modalità estrazione usa un archivio alla volta: aggiungi un solo ZIP per elaborazione."]]
  ),
  "testo-in-maiuscolo": c(
    "case",
    "Trasforma il testo in MAIUSCOLO nel browser, mantenendo le lettere accentate italiane. Scarica il risultato in .txt.",
    "La conversione usa la funzione maiuscola del browser: le lettere accentate italiane vengono gestite correttamente. È utile per titoli, elenchi e testi da uniformare.",
    ["Uniformare titoli e intestazioni", "Preparare un elenco di nomi", "Evidenziare un testo prima di copiarlo"],
    "Il maiuscolo non è sempre adatto a testi lunghi: riduce la leggibilità. Non modifica il file originale e non salva nulla online.",
    [["Le accentate diventano maiuscole?", "Sì, le lettere accentate italiane vengono convertite correttamente."], ["Posso scaricare il risultato?", "Sì, come file di testo .txt."]]
  ),
  "testo-in-minuscolo": c(
    "case",
    "Converti il testo in minuscolo nel browser, con accentate italiane e download del risultato in .txt.",
    "La conversione in minuscolo è utile per uniformare elenchi, tag o testi copiati da fonti diverse. Le lettere accentate vengono mantenute.",
    ["Uniformare un elenco di nomi", "Preparare tag o parole chiave", "Ripulire un testo scritto in maiuscolo"],
    "Il minuscolo può cambiare nomi propri e sigle: controlla il risultato prima di usarlo in un documento ufficiale.",
    [["Le accentate restano?", "Sì, la conversione conserva le lettere accentate."], ["Il testo originale viene modificato?", "No, la conversione avviene nella pagina e produce un nuovo testo."]]
  ),
  "testo-titolo": c(
    "case",
    "Trasforma il testo in Titolo (prima lettera maiuscola di ogni parola) nel browser, con accentate e download.",
    "La modalità Titolo mette in maiuscolo la prima lettera di ogni parola, lasciando il resto in minuscolo. È comoda per titoli editoriali e intestazioni, ma non è una regola universale: nomi propri e sigle vanno controllati.",
    ["Titoli di articoli o capitoli", "Intestazioni di tabelle", "Uniformare un elenco di nomi"],
    "Le parole tutte maiuscole e le sigle possono essere alterate. Per un testo formale rileggi sempre il risultato.",
    [["Le accentate sono gestite?", "Sì, la prima lettera accentata viene convertita correttamente."], ["Posso scegliere un altro stile?", "Sì, dallo strumento completo Converti caratteri."]]
  ),
  "testo-camelcase": c(
    "case",
    "Converti il testo in camelCase nel browser per nomi di variabili e identificatori, con download .txt.",
    "La modalità camelCase unisce le parole, mette la prima in minuscolo e le successive con l'iniziale maiuscola. Punteggiatura e spazi vengono usati come separatori.",
    ["Nomi di variabili in JavaScript o TypeScript", "Identificatori per un'API", "Uniformare un elenco di nomi composti"],
    "Non è una conversione linguistica: apostrofi e punteggiatura spezzano le parole. Controlla il risultato prima di usarlo nel codice.",
    [["Come vengono gestite le accentate?", "Le lettere accentate sono ammesse nelle parole e vengono conservate."], ["Dove trovo gli altri stili?", "Nello strumento completo Converti caratteri."]],
    { canonical: "/font-case" }
  ),
  "testo-snake-case": c(
    "case",
    "Converti il testo in snake_case nel browser per variabili e nomi file, con download .txt.",
    "La modalità snake_case unisce le parole in minuscolo separandole con un underscore. Spazi e punteggiatura diventano separatori; le accentate vengono mantenute.",
    ["Nomi di variabili e costanti", "Nomi di file o colonne", "Identificatori per database"],
    "Non corregge maiuscole o refusi: trasforma solo la separazione. Apostrofi e punteggiatura possono produrre segmenti inattesi.",
    [["Gli spazi come diventano?", "Diventano underscore: ciao mondo → ciao_mondo."], ["Dove trovo gli altri stili?", "Nello strumento completo Converti caratteri."]],
    { canonical: "/font-case" }
  ),
  "testo-kebab-case": c(
    "case",
    "Converti il testo in kebab-case nel browser per slug, classi CSS e nomi file, con download .txt.",
    "La modalità kebab-case unisce le parole in minuscolo separandole con un trattino. È utile per slug e nomi di file, ma non gestisce le regole linguistiche di titoli e nomi propri.",
    ["Slug per URL", "Nomi di classi CSS", "Nomi di file leggibili"],
    "Apostrofi e punteggiatura vengono trattati come separatori; controlla il risultato per evitare slug strani.",
    [["Gli spazi come diventano?", "Diventano trattini: ciao mondo → ciao-mondo."], ["Dove trovo gli altri stili?", "Nello strumento completo Converti caratteri."]],
    { canonical: "/font-case" }
  ),
};
