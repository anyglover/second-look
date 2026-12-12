/*
 * Second Look — red-flag rules (English + Spanish).
 *
 * Text is normalized before matching: lowercased, accents removed
 * (e.g. "contraseña" -> "contrasena", "inmigración" -> "inmigracion"),
 * curly quotes straightened. Write patterns WITHOUT accents.
 *
 * weight: 1 weak, 2 moderate, 3 strong
 * critical: true -> any match makes the verdict "high"
 * unless: if this pattern matches, the rule does not fire
 */
(function (root) {
  "use strict";

  var RULES = [
    {
      id: "pay-untraceable",
      cat: "payment",
      weight: 3,
      critical: true,
      patterns: [
        /\b(gift|itunes|apple|google play|steam|target|walmart|amazon|ebay) ?cards?\b/,
        /\btarjetas? (de )?regalo\b/,
        /\b(bitcoin|btc|crypto|cryptocurrency|usdt|tether|ethereum)\b/,
        /\bcripto(moneda)?s?\b/,
        /\b(bitcoin|crypto) (atm|machine|kiosk)\b/,
        /\bcajeros? (de )?(bitcoin|cripto)/
      ],
      en: "Wants payment in gift cards or crypto.",
      es: "Pide que pagues con tarjetas de regalo o criptomonedas."
    },
    {
      id: "share-code",
      cat: "code",
      weight: 3,
      critical: true,
      patterns: [
        /\b(send|share|give|tell|read|forward|text|reply with)( me| us)?( back)? (the |your |that |this )?(\d[- ]?digit )?(verification |security |one[- ]time |confirmation |login |access )?(code|pin)\b/,
        /\b(what is|what's) the code\b/,
        /\b(envia|enviame|envianos|manda|mandame|pasame|dame|danos|comparte|compartenos|dime|dinos|reenvia|reenviame|lee|leeme)( el| tu| ese| este| ese)? codigo\b/,
        /\bcual es el codigo\b/,
        /\b(me|nos) (pasas|mandas|envias|das|compartes|reenvias|lees|dices|puedes pasar|puedes mandar|puedes enviar)( el| ese| tu)? codigo\b/,
        /\b(envieme|mandeme|paseme|deme|compartame|digame|reenvieme)( el| su| ese)? codigo\b/,
        /\b(sent|send|texted)( you)? (a|my|the) (\d[- ]?digit )?(verification |security |login )?code[^.!?\n]{0,40}(by mistake|accidentally|by accident)\b/,
        /\b(accidentally|by mistake)[^.!?\n]{0,30}(sent|send)[^.!?\n]{0,30}code\b/,
        /\b(te |le )?(envie|mande|llego)( un| mi| el)? codigo[^.!?\n]{0,40}(por error|por equivocacion)\b/
      ],
      unless: [
        /\b(do not|don'?t|never|nunca|no) (share|give|compartas|compartir|des)\b/,
        /\bno (lo )?compartas\b/,
        /\bnunca (te )?pediremos\b/,
        /\bwe will never ask\b/
      ],
      en: "Asks you to send them a code.",
      es: "Te pide que le mandes un código."
    },
    {
      id: "credentials",
      cat: "credentials",
      weight: 3,
      patterns: [
        /\b(enter|confirm|verify|update|provide|send|give us|re-?enter|validate)( your| the)? (password|passcode|pin|ssn|social security( number)?|card (number|details|info)|account number|routing number|bank (details|info|information|account)|login( details| info)?|credentials|date of birth)\b/,
        /\b(ingresa|ingrese|ingresando|introduce|introduzca|confirma|confirme|verifica|verifique|actualiza|actualice|proporciona|proporcione|envia|envie|enviar|mandanos|valida|valide)( tu| su| sus| los| el| la)? (contrasena|clave|pin|numero de seguro social|seguro social|numero de (tu |la )?tarjeta|datos (de (tu |la )?tarjeta|bancarios|de acceso)|numero de cuenta|fecha de nacimiento)\b/
      ],
      en: "Asks for your password, card number, or Social Security number.",
      es: "Te pide tu contraseña, número de tarjeta o número de Seguro Social."
    },
    {
      id: "account-threat",
      cat: "account",
      weight: 2,
      patterns: [
        /\baccount (has been|was|will be|is|is being|may be) (temporarily )?(suspended|locked|closed|disabled|restricted|frozen|on hold|deactivated|limited)\b/,
        /\b(unusual|suspicious|unauthorized) (activity|sign[- ]?in|login|charge|transaction|purchase|payment)\b/,
        /\bverify (your )?(account|identity)\b/,
        /\bcuenta (ha sido|fue|sera|esta|podria ser) (temporalmente )?(suspendida|bloqueada|cerrada|desactivada|restringida|congelada|limitada)\b/,
        /\b(actividad|inicio de sesion|cargo|compra|transaccion|pago) (inusual|sospechos[oa]|no autorizad[oa])\b/,
        /\bverifi(ca|que|car) (tu |su )?(cuenta|identidad)\b/
      ],
      en: "Says something is wrong with your account.",
      es: "Dice que hay un problema con tu cuenta."
    },
    {
      id: "urgency",
      cat: "urgency",
      weight: 1,
      patterns: [
        /\b(immediately|urgent(ly)?|act now|right away|asap|final (notice|warning|reminder)|last (notice|warning|chance)|expires? today|today only)\b/,
        /\b(within|in) (the next )?(\d+|twenty[- ]four|one|1|two|2) ?(hours?|hrs?|minutes?|mins?)\b/,
        /\b(inmediatamente|de inmediato|urgente|actua ahora|ultimo aviso|aviso final|ultima oportunidad|vence hoy|hoy mismo|solo hoy|cuanto antes)\b/,
        /\b(en|dentro de) (las proximas )?\d+ ?(horas|minutos)\b/
      ],
      en: "Tries to rush you.",
      es: "Te quiere apurar."
    },
    {
      id: "delivery",
      cat: "delivery",
      weight: 2,
      patterns: [
        /\b(package|parcel|shipment|delivery|order)s? (could not|couldn'?t|cannot|can'?t|was unable to|is on hold|has been held|is pending|failed|was returned|is waiting)\b/,
        /\b(re-?delivery|reschedule (your )?delivery|incomplete address|update (your )?(shipping |delivery )?address|address (is )?(incomplete|invalid|incorrect))\b/,
        /\b(customs|shipping|delivery|redelivery|handling) (fee|charge|payment)\b/,
        /\b(paquete|envio|entrega|pedido)s? (no (pudo|se pudo)|retenid[oa]|pendiente|fallid[oa]|devuelt[oa]|en espera)\b/,
        /\b(direccion (incompleta|invalida|incorrecta)|actualiza (tu |la )?direccion|reprogramar (la |tu )?entrega)\b/,
        /\b(tarifa|cargo|pago|cuota) (de )?(aduana|envio|entrega|reenvio)\b/
      ],
      en: "Says there's a problem with a package.",
      es: "Dice que hay un problema con un paquete."
    },
    {
      id: "toll",
      cat: "toll",
      weight: 2,
      patterns: [
        /\b(unpaid|outstanding|overdue) tolls?\b/,
        /\btolls? (balance|charges?|violation|notice|due|bill)\b/,
        /\b(e-?zpass|sunpass|fastrak|txtag|peach pass|toll ?road)\b/,
        /\bpeajes? (pendientes?|sin pagar|impagos?|vencidos?)\b/,
        /\b(cargos?|saldo|deuda|multa) (de|por) peajes?\b/
      ],
      en: "Says you owe money for a toll.",
      es: "Dice que debes un peaje."
    },
    {
      id: "prize",
      cat: "prize",
      weight: 2,
      patterns: [
        /\byou('ve| have)? (won|been selected)\b/,
        /\b(winner|sweepstakes|lottery|jackpot|claim your (prize|reward|gift|winnings)|free (iphone|gift|vacation|cruise))\b/,
        /\b(ganaste|has ganado|has sido seleccionad[oa]|ganador(a)?|sorteo|loteria|reclama tu (premio|regalo|recompensa)|premio)\b/
      ],
      en: "Says you won something.",
      es: "Dice que ganaste algo."
    },
    {
      id: "family-emergency",
      cat: "family",
      weight: 3,
      patterns: [
        /\b(hi|hey|hello)?,? ?(mom|mum|mama|dad|papa|grandma|grandpa|granny|nana|auntie|uncle)\b[^.!?\n]{0,30}\b(it'?s me|new number|lost my phone|broke my phone|phone (broke|is broken))\b/,
        /\b(this is|it'?s) my new (number|phone)\b/,
        /\bi'?m (in jail|in trouble|in the hospital|stuck|stranded|arrested)\b/,
        /\b(bail( money)?|i (had|was in) an accident|need money (urgently|fast|now|asap))\b/,
        /\b(hola|oye)?,? ?(mama|mami|papa|papi|abuela|abuelita|abuelo|abuelito|tia|tio)\b[^.!?\n]{0,30}\b(soy yo|nuevo numero|perdi (mi|el) (telefono|celular|cel)|se me rompio)\b/,
        /\b(este es|es) mi nuevo (numero|telefono|celular)\b/,
        /\bestoy (en la carcel|detenid[oa]|arrestad[oa]|en problemas|en el hospital|atrapad[oa])\b/,
        /\b(fianza|tuve un accidente|necesito dinero (urgente|rapido|ya|ahora))\b/
      ],
      en: "Sounds like a relative in trouble asking for help. Scammers pretend to be family all the time.",
      es: "Parece un familiar en apuros pidiendo ayuda. Los estafadores se hacen pasar por familiares muy seguido."
    },
    {
      id: "gov-impersonation",
      cat: "gov",
      weight: 2,
      patterns: [
        /\b(irs|internal revenue|social security administration|ssa|uscis|homeland security|immigration( office| services)?|medicare|department of (justice|motor vehicles)|dmv|fbi)\b/,
        /\bice (agent|officer|office|department)s?\b/,
        /\b(inmigracion|estatus migratorio|seguro social|hacienda|agentes? de(l)? ice|departamento de (justicia|seguridad nacional)|green card|tarjeta verde|residencia permanente|ciudadania)\b/
      ],
      en: "Says it's from a government agency.",
      es: "Dice que viene de una agencia del gobierno."
    },
    {
      id: "legal-threat",
      cat: "threat",
      weight: 3,
      patterns: [
        /\b(warrant|arrest(ed)?|lawsuit|legal action|be deported|deportation|prosecut(ed|ion)|jail|police will|sheriff)\b/,
        /\b(orden de (arresto|captura|deportacion)|arrestad[oa]|arresto|demanda|accion legal|deportad[oa]|deportacion|deportar|carcel|la policia)\b/
      ],
      en: "Threatens arrest, deportation, or legal trouble.",
      es: "Te amenaza con arresto, deportación o problemas legales."
    },
    {
      id: "utility",
      cat: "utility",
      weight: 2,
      patterns: [
        /\b(power|electricity|electric service|gas service|water service|service|utilities)( will be| is scheduled to be| is going to be)? (shut ?off|disconnected|cut off|interrupted)\b/,
        /\b(disconnection notice|past due (bill|balance)|overdue (bill|balance))\b/,
        /\b(cortaremos|vamos a cortar|se cortara|cortar) (la luz|el servicio|el gas|el agua)\b/,
        /\b(corte de (luz|servicio|energia)|desconexion|factura vencida|pago atrasado|saldo vencido)\b/
      ],
      en: "Threatens to cut off your power, gas, or water.",
      es: "Te amenaza con cortarte la luz, el gas o el agua."
    },
    {
      id: "tech-support",
      cat: "techsupport",
      weight: 3,
      patterns: [
        /\b(virus|malware|trojan|spyware)(es)? (detected|found|alert)\b/,
        /\byour (computer|device|phone|pc|mac|iphone) (is|has been|was) (infected|hacked|compromised|locked|blocked)\b/,
        /\b(microsoft|windows|apple|geek squad|norton|mcafee) (support|security|technician|help ?desk|tech)\b/,
        /\b(do not|don'?t) (turn off|shut down|restart|close)\b/,
        /\b(anydesk|teamviewer|remote access|ultraviewer|logmein)\b/,
        /\b(virus|malware) detectado\b/,
        /\btu (computadora|equipo|dispositivo|telefono|celular|pc) (esta|ha sido|fue) (infectad[oa]|hackead[oa]|comprometid[oa]|bloquead[oa])\b/,
        /\b(soporte tecnico|acceso remoto|no apagues|no reinicies)\b/
      ],
      en: "Says your computer or phone has a virus, or wants to connect to it.",
      es: "Dice que tu computadora o teléfono tiene virus, o quiere conectarse a él."
    },
    {
      id: "job",
      cat: "job",
      weight: 2,
      patterns: [
        /\b(work from home|remote (job|position|work)|no experience (needed|required|necessary)|part[- ]time (job|position|work)|flexible hours|we are hiring|hiring now|recruiter)\b/,
        /\b(trabajo desde casa|trabajo remoto|sin experiencia|medio tiempo|horario flexible|estamos contratando|reclutador(a)?)\b/,
        /\bgana(r)? \$? ?\d[\d,]* (al|por|cada) (dia|hora|semana)\b/
      ],
      en: "Offers a job you didn't apply for.",
      es: "Te ofrece un trabajo que no pediste."
    },
    {
      id: "easy-money",
      cat: "job",
      weight: 3,
      patterns: [
        /\bearn(ing)? (up to )?\$? ?\d[\d,]* (a|per|each|every|\/) ?(day|daily)\b/,
        /\$ ?\d[\d,]* ?(a|per|\/) ?(day|daily)\b/,
        /\bgana(r|s)? (hasta )?\$? ?\d[\d,]* (al|por|cada) dia\b/,
        /\$ ?\d[\d,]* (al|por) dia\b/
      ],
      en: "Promises a lot of money a day for easy work.",
      es: "Promete mucho dinero al día por un trabajo fácil."
    },
    {
      id: "investment",
      cat: "invest",
      weight: 2,
      patterns: [
        /\b(guaranteed (returns?|profits?|income)|double your money|risk[- ]free (investment|returns?|profit)|investment opportunity|trading platform|(crypto|forex) (trading|investment|mentor))\b/,
        /\b(ganancias garantizadas|rendimientos? garantizados?|duplica tu dinero|sin riesgo|oportunidad de inversion|plataforma de inversion)\b/
      ],
      en: "Promises guaranteed profits.",
      es: "Promete ganancias seguras."
    },
    {
      id: "secrecy",
      cat: "secrecy",
      weight: 2,
      patterns: [
        /\b(don'?t|do not) tell (anyone|anybody|mom|dad|your|the bank|them)\b/,
        /\bkeep (this|it) (between us|a secret|secret|confidential|quiet)\b/,
        /\b(no le digas|no se lo digas|no les digas|no le cuentes|que quede entre nosotros|no hables con nadie|es confidencial|mantenlo en secreto)\b/
      ],
      en: "Tells you to keep it a secret.",
      es: "Te pide que no le digas a nadie."
    },
    {
      id: "pay-apps",
      cat: "money",
      weight: 1,
      patterns: [
        /\b(zelle|cash ?app|venmo|western union|moneygram|wire (transfer|the money|money)|send (the )?money|pay (now|immediately|the fee))\b/,
        /\b(transferencia( bancaria)?|giro|envia(me)? (el )?dinero|manda(me)? (el )?dinero|deposita|deposito|paga ahora)\b/
      ],
      en: "Asks you to send money by Zelle, Cash App, Venmo, or wire. That money is hard to get back.",
      es: "Te pide mandar dinero por Zelle, Cash App, Venmo o transferencia. Ese dinero es difícil de recuperar."
    },
    {
      id: "refund",
      cat: "money",
      weight: 1,
      patterns: [
        /\b(refund|overpaid|overpayment|you are owed|unclaimed (funds|money))\b/,
        /\b(reembolso|pago de mas|te debemos|dinero no reclamado)\b/
      ],
      en: "Mentions a refund or money you're owed.",
      es: "Habla de un reembolso o dinero que te deben."
    },
    {
      id: "generic-greeting",
      cat: "generic",
      weight: 1,
      patterns: [
        /\bdear (customer|user|client|member|valued|account holder|sir|madam)\b/,
        /\b(estimad[oa]|querid[oa]) (cliente|usuari[oa]|miembro|titular)\b/
      ],
      en: "Doesn't use your name (\"Dear customer\").",
      es: "No usa tu nombre (\"Estimado cliente\")."
    },
    {
      id: "call-number",
      cat: "callback",
      weight: 1,
      patterns: [
        /\b(call|contact|dial|reach|text)\b[^.!?\n]{0,40}?\+?1?[\s(.-]*\d{3}[\s).-]*\d{3}[\s.-]*\d{4}\b/,
        /\b(llama|llame|llamanos|llamenos|comunicate|comuniquese|marca|marque)\b[^.!?\n]{0,40}?\+?1?[\s(.-]*\d{3}[\s).-]*\d{3}[\s.-]*\d{4}\b/
      ],
      en: "Wants you to call a number in the message.",
      es: "Quiere que llames a un número del mensaje."
    }
  ];

  /* ---------- Link rules ---------- */

  var SHORTENERS = [
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "cutt.ly",
    "rb.gy", "shorturl.at", "tiny.cc", "s.id", "t.ly", "buff.ly", "rebrand.ly",
    "shorturl.com", "v.gd", "qrco.de"
  ];

  var RISKY_TLDS = [
    "top", "xyz", "icu", "buzz", "click", "site", "online", "live", "vip", "cc",
    "tk", "ml", "ga", "cf", "gq", "pw", "win", "loan", "work", "rest", "cfd",
    "sbs", "bond", "lat", "cyou", "monster", "quest", "support", "info", "shop",
    "today", "life", "world", "help", "best", "fun", "mom", "ink"
  ];

  /* brand keyword -> official registered domains */
  var BRANDS = {
    usps: ["usps.com", "usps.gov"],
    ups: ["ups.com"],
    fedex: ["fedex.com"],
    dhl: ["dhl.com"],
    amazon: ["amazon.com", "amazon.com.mx", "amazon.es", "amazon.ca", "amzn.to", "amazonpay.com"],
    paypal: ["paypal.com", "paypal.me"],
    apple: ["apple.com", "icloud.com"],
    icloud: ["icloud.com", "apple.com"],
    microsoft: ["microsoft.com", "live.com", "office.com", "outlook.com"],
    netflix: ["netflix.com"],
    chase: ["chase.com"],
    wellsfargo: ["wellsfargo.com"],
    bankofamerica: ["bankofamerica.com"],
    citi: ["citi.com", "citibank.com"],
    zelle: ["zellepay.com"],
    venmo: ["venmo.com"],
    cashapp: ["cash.app", "cashapp.com"],
    irs: ["irs.gov"],
    ssa: ["ssa.gov"],
    uscis: ["uscis.gov"],
    medicare: ["medicare.gov"],
    walmart: ["walmart.com"],
    costco: ["costco.com"],
    facebook: ["facebook.com", "fb.com", "fb.me"],
    instagram: ["instagram.com"],
    whatsapp: ["whatsapp.com", "wa.me"],
    coinbase: ["coinbase.com"]
  };

  /* words scammers glue onto brand names: "paypal-secure", "uspsredelivery", "myapple" */
  var BRAND_AFFIXES = [
    "support", "login", "signin", "secure", "security", "verify", "verification",
    "id", "account", "accounts", "help", "helpdesk", "track", "tracking",
    "delivery", "redelivery", "redeliver", "parcel", "package", "pay", "payment",
    "payments", "service", "services", "update", "billing", "us", "usa", "care",
    "alert", "alerts", "refund", "online", "web", "mail", "center", "centre",
    "info", "team", "my", "get", "official", "notice", "auth", "post", "status"
  ];

  var LINK_TEXT = {
    "link-reported": {
      weight: 3,
      critical: true,
      en: "This link is on a public list of websites already reported as scams.",
      es: "Este enlace está en una lista pública de páginas que ya fueron reportadas como estafa."
    },
    "link-present": {
      weight: 1,
      en: "Has a link in it.",
      es: "Trae un enlace."
    },
    "link-shortener": {
      weight: 2,
      en: "The link is shortened, so you can't see where it really goes.",
      es: "El enlace está acortado, así que no puedes ver a dónde lleva."
    },
    "link-ip": {
      weight: 3,
      en: "The link is just numbers, not a company's website.",
      es: "El enlace son puros números, no la página de una empresa."
    },
    "link-punycode": {
      weight: 3,
      en: "The link uses look-alike letters to copy a real website.",
      es: "El enlace usa letras parecidas para copiar una página real."
    },
    "link-risky-tld": {
      weight: 2,
      en: "The link ends in {tld}, which scammers use a lot.",
      es: "El enlace termina en {tld}, que usan mucho los estafadores."
    },
    "link-impersonation": {
      weight: 3,
      critical: true,
      en: "The link mentions {brand} but isn't {brand}'s real website.",
      es: "El enlace menciona a {brand}, pero no es la página real de {brand}."
    },
    "link-userinfo": {
      weight: 3,
      en: "The link uses an @ trick to hide where it really goes.",
      es: "El enlace usa una @ para esconder a dónde lleva en realidad."
    },
    "link-many-subdomains": {
      weight: 1,
      en: "The web address is oddly long.",
      es: "La dirección es extrañamente larga."
    }
  };

  var api = {
    RULES: RULES,
    SHORTENERS: SHORTENERS,
    RISKY_TLDS: RISKY_TLDS,
    BRANDS: BRANDS,
    BRAND_AFFIXES: BRAND_AFFIXES,
    LINK_TEXT: LINK_TEXT
  };

  root.SecondLookRules = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
