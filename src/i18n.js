/* Second Look — all user-facing text, English + Spanish. */
(function (root) {
  "use strict";

  var T = {
    "en": {
      "appName": "Second Look",
      "tagline": "Check a message before you do anything with it.",
      "heroTitle": "Is this a scam?",
      "heroSub": "Paste it or upload a screenshot, and we'll tell you what looks wrong.",
      "privacy": "Your message and screenshots stay on this phone or computer. We never see them or keep them.",
      "inputLabel": "Paste the message here",
      "placeholder": "Text, email, or link",
      "paste": "Paste",
      "check": "Check it",
      "clear": "Clear",
      "examplesLabel": "Want to see how it works? Try one:",
      "examples": {
        "delivery": "Package text",
        "family": "Text from “your son”",
        "bank": "Bank alert",
        "normal": "Normal text"
      },
      "emptyNudge": "The box is empty. Paste a message first.",
      "pasteFailed": "Couldn't paste automatically. Press and hold inside the box, then tap Paste.",
      "verdict": {
        "high": {
          "title": "This is probably a scam",
          "sub": "Don't tap anything, don't answer, and don't send money."
        },
        "caution": {
          "title": "Something's off here",
          "sub": "Check with the company or person before you do anything."
        },
        "low": {
          "title": "Nothing obvious jumped out",
          "sub": "Scammers change tricks often, though. If it asks for money or personal info, check another way first."
        }
      },
      "flagsTitle": "What looks wrong",
      "nextTitle": "What to do",
      "next": {
        "stop": "Don't tap the link, reply, or call any number in the message.",
        "verify": "If you're worried it might be real, contact them yourself. Use the number on your card, their app, or the number you already have saved.",
        "report": "You can forward scam texts to 7726 (it's free) and report it at ReportFraud.ftc.gov.",
        "delete": "Then delete it."
      },
      "lowNext": [
        "If it asks for money, a code, or personal info, call or text the person or company yourself before doing anything.",
        "Still unsure? Ask someone you trust to take a look."
      ],
      "tipsTitle": "Worth knowing",
      "tips": {
        "payment": "Gift cards and crypto are how scammers like to get paid. No real business or government office will ask for them.",
        "code": "Those codes are how you log in. Whoever has the code can get into your account, so don't give it to anyone, even someone you know.",
        "credentials": "Your bank won't text or email you asking for your password or PIN.",
        "account": "To check your account, open your bank's app or call the number on the back of your card.",
        "delivery": "To track a package, use the carrier's app or type their website yourself. The post office and delivery companies don't text you asking for money.",
        "toll": "To see if you owe a toll, go to your toll agency's website yourself. Don't use the link in the text.",
        "prize": "If you never entered, you didn't win. Real prizes don't make you pay first, either.",
        "family": "Call them back on the number you already have for them. It also helps to pick a family code word ahead of time for emergencies.",
        "gov": "The IRS, Social Security, and immigration (USCIS) send letters. They don't text or call demanding payment, and they never take gift cards or payment apps.",
        "threat": "Police don't call to warn you about an arrest and then offer to make it go away for money.",
        "utility": "Call the number on your actual bill. The power company won't ask you to pay with Cash App or gift cards.",
        "techsupport": "Close the page or hang up. Don't let anyone you don't know take control of your computer or phone.",
        "job": "Real jobs don't ask you to pay to get started, and they don't pay you to receive packages or move money.",
        "invest": "Nobody can guarantee investment returns. Be very careful if someone you met online is telling you where to put your money.",
        "secrecy": "If someone tells you to keep it secret, that's a good reason to tell someone.",
        "link": "Skip the link. If you want to check, type the company's website in yourself or open their app."
      },
      "immigrationTip": "For immigration help, go to a licensed lawyer or an accredited representative. Notarios can't legally give immigration advice.",
      "actedTitle": "Already clicked, answered, or paid?",
      "acted": [
        "Sent money? Call your bank or card company right away and ask if they can stop it. For gift cards, call the number on the back of the card and keep the receipt.",
        "Gave out a password or code? Change the password now and turn on two-step login.",
        "Gave your Social Security number? Freeze your credit with the three credit bureaus (it's free), then go to IdentityTheft.gov for next steps.",
        "Let someone into your computer? Turn off the Wi-Fi, delete the app they had you install, and get the computer checked.",
        "Don't be embarrassed. This happens to smart, careful people all the time, and calling your bank quickly really does help."
      ],
      "disclaimer": "Second Look looks for common scam signs, but it won't catch everything. If you're unsure, contact the company or person yourself.",
      "noLinksNote": "",
      "linksFoundLabel": "Links in this message (don't open them):",
      "checkAnother": "Check another message",
    "upload": "Upload a screenshot",
    "dropHint": "You can also drop or paste a screenshot here.",
    "ocrLoading": "Getting the screenshot reader ready. This only happens the first time… {p}%",
    "ocrReading": "Reading your screenshot… {p}%",
    "ocrDone": "We read this text from your screenshot. If a word looks off, fix it in the box and tap Check it again.",
    "ocrEmpty": "We couldn't find any text in that picture. Try a clearer screenshot, or paste the text instead.",
    "ocrFailed": "Something went wrong reading the screenshot. You can paste the text instead.",
    "ocrNotImage": "That file isn't a picture. Choose a screenshot instead.",
    "listChecked": "We also checked the link against {count} websites reported as scams (list updated {date}).",
    "listLoading": "Still loading the list of reported scam websites. Tap Check it again in a moment.",
    "listFailed": "We couldn't load the list of reported scam websites, so the link was only checked for warning signs.",
      "langName": "English",
      "switchTo": "Español"
    },
    "es": {
      "appName": "Segunda Mirada",
      "tagline": "Revisa un mensaje antes de hacer cualquier cosa.",
      "heroTitle": "¿Será una estafa?",
      "heroSub": "Pégalo o sube una captura de pantalla, y te decimos qué se ve mal.",
      "privacy": "Tu mensaje y tus capturas se quedan en tu teléfono o computadora. Nosotros no los vemos ni los guardamos.",
      "inputLabel": "Pega el mensaje aquí",
      "placeholder": "Mensaje, correo o enlace",
      "paste": "Pegar",
      "check": "Revisar",
      "clear": "Borrar",
      "examplesLabel": "¿Quieres ver cómo funciona? Prueba uno:",
      "examples": {
        "delivery": "Mensaje de paquete",
        "family": "Mensaje de “tu hijo”",
        "bank": "Alerta del banco",
        "normal": "Mensaje normal"
      },
      "emptyNudge": "No hay nada en el cuadro. Primero pega un mensaje.",
      "pasteFailed": "No se pudo pegar automáticamente. Mantén presionado dentro del cuadro y toca Pegar.",
      "verdict": {
        "high": {
          "title": "Lo más seguro es que sea estafa",
          "sub": "No toques nada, no contestes y no mandes dinero."
        },
        "caution": {
          "title": "Aquí hay algo raro",
          "sub": "Antes de hacer cualquier cosa, confirma con la empresa o la persona."
        },
        "low": {
          "title": "No vimos nada obvio",
          "sub": "Pero los estafadores cambian de trucos. Si te pide dinero o datos personales, confírmalo por otro lado primero."
        }
      },
      "flagsTitle": "Lo que se ve mal",
      "nextTitle": "Qué hacer",
      "next": {
        "stop": "No abras el enlace, no contestes y no llames a ningún número del mensaje.",
        "verify": "Si te preocupa que sea de verdad, comunícate tú directamente. Usa el número de tu tarjeta, su app o el número que ya tienes guardado.",
        "report": "Puedes reenviar los mensajes de estafa al 7726 (es gratis) y reportarlo en ReporteFraude.ftc.gov.",
        "delete": "Después, bórralo."
      },
      "lowNext": [
        "Si te pide dinero, un código o datos personales, llama o escríbele tú a la persona o empresa antes de hacer nada.",
        "¿Todavía con dudas? Pídele a alguien de confianza que lo vea."
      ],
      "tipsTitle": "Bueno saber",
      "tips": {
        "payment": "A los estafadores les gusta que les paguen con tarjetas de regalo y criptomonedas. Ningún negocio ni oficina de gobierno de verdad te va a pedir eso.",
        "code": "Esos códigos son para entrar a tu cuenta. Quien tenga el código puede meterse a tu cuenta, así que no se lo des a nadie, ni a alguien que conoces.",
        "credentials": "Tu banco no te va a pedir tu contraseña ni tu PIN por mensaje o correo.",
        "account": "Para revisar tu cuenta, abre la app de tu banco o llama al número que viene atrás de tu tarjeta.",
        "delivery": "Para rastrear un paquete, usa la app de la paquetería o escribe tú su página. El correo y las paqueterías no te mandan mensajes pidiendo dinero.",
        "toll": "Para ver si debes un peaje, entra tú a la página de tu agencia de peajes. No uses el enlace del mensaje.",
        "prize": "Si no participaste, no ganaste. Y los premios de verdad no te piden pagar primero.",
        "family": "Llámale al número que ya tienes guardado de esa persona. También ayuda ponerse de acuerdo en familia en una palabra clave para emergencias.",
        "gov": "El IRS, el Seguro Social e inmigración (USCIS) mandan cartas. No te escriben ni te llaman exigiendo pagos, y nunca aceptan tarjetas de regalo ni apps de pago.",
        "threat": "La policía no te llama para avisarte de un arresto y luego ofrecerte arreglarlo con dinero.",
        "utility": "Llama al número que viene en tu recibo de verdad. La compañía de luz no te va a pedir que pagues con Cash App o tarjetas de regalo.",
        "techsupport": "Cierra la página o cuelga. No dejes que alguien que no conoces controle tu computadora o tu teléfono.",
        "job": "Un trabajo de verdad no te pide pagar para empezar, ni te paga por recibir paquetes o mover dinero.",
        "invest": "Nadie puede garantizarte ganancias en una inversión. Ten mucho cuidado si alguien que conociste en internet te dice dónde meter tu dinero.",
        "secrecy": "Si alguien te pide que no le digas a nadie, más razón para contárselo a alguien.",
        "link": "Mejor no abras el enlace. Si quieres revisar, escribe tú la página de la empresa o abre su app."
      },
      "immigrationTip": "Para trámites de inmigración, busca un abogado con licencia o un representante acreditado. Los notarios no pueden dar asesoría legal de inmigración.",
      "actedTitle": "¿Ya abriste el enlace, contestaste o pagaste?",
      "acted": [
        "¿Mandaste dinero? Llama ya a tu banco o a la compañía de tu tarjeta y pregunta si lo pueden detener. Si fueron tarjetas de regalo, llama al número que viene atrás de la tarjeta y guarda el recibo.",
        "¿Diste una contraseña o un código? Cámbiala ahorita y activa la verificación en dos pasos.",
        "¿Diste tu número de Seguro Social? Congela tu crédito con las tres agencias de crédito (es gratis) y entra a RobodeIdentidad.gov para ver qué más hacer.",
        "¿Dejaste que alguien entrara a tu computadora? Apaga el Wi-Fi, borra la app que te pidieron instalar y lleva la computadora a revisar.",
        "No te dé pena. Esto le pasa a gente lista y cuidadosa todo el tiempo, y llamar rápido al banco sí ayuda."
      ],
      "disclaimer": "Segunda Mirada busca señales comunes de estafa, pero no detecta todo. Si tienes dudas, comunícate tú directamente con la empresa o la persona.",
      "noLinksNote": "",
      "linksFoundLabel": "Enlaces en este mensaje (no los abras):",
      "checkAnother": "Revisar otro mensaje",
    "upload": "Subir captura de pantalla",
    "dropHint": "También puedes soltar o pegar una captura aquí.",
    "ocrLoading": "Preparando el lector de capturas. Esto solo pasa la primera vez… {p}%",
    "ocrReading": "Leyendo tu captura… {p}%",
    "ocrDone": "Leímos este texto de tu captura. Si alguna palabra se ve mal, corrígela en el cuadro y toca Revisar otra vez.",
    "ocrEmpty": "No encontramos texto en esa imagen. Prueba con una captura más clara o pega el texto.",
    "ocrFailed": "Algo salió mal al leer la captura. Puedes pegar el texto en su lugar.",
    "ocrNotImage": "Ese archivo no es una imagen. Elige una captura de pantalla.",
    "listChecked": "También revisamos el enlace contra {count} páginas reportadas como estafa (lista actualizada el {date}).",
    "listLoading": "Todavía estamos cargando la lista de páginas reportadas como estafa. Toca Revisar otra vez en un momento.",
    "listFailed": "No pudimos cargar la lista de páginas reportadas como estafa, así que el enlace solo se revisó por señales de alerta.",
      "langName": "Español",
      "switchTo": "English"
    }
  };

  // Example messages shown by the "try an example" buttons (links are fake).
  var EXAMPLES = {
    en: {
      delivery: "USPS: Your package could not be delivered due to an incomplete address. Update your address within 24 hours to avoid return: https://usps-redelivery-help.com/track",
      family: "Hi Mom, it's me. I dropped my phone and this is my new number. Can you send me $800 through Zelle? I'll explain later, please don't tell dad",
      bank: "Chase Alert: Unusual sign-in activity detected. Your account has been temporarily locked. Verify your identity immediately at chase-secure-login.com",
      normal: "Hey! Are we still on for dinner Saturday at 7? I made a reservation at the Italian place."
    },
    es: {
      delivery: "Correos: Su paquete no pudo ser entregado porque la dirección está incompleta. Actualice su dirección y pague $1.99 de envío aquí: https://entrega-paquete.top/mx",
      family: "Hola mamá, soy yo. Se me rompió el celular, este es mi nuevo número. Necesito dinero urgente, ¿me puedes mandar $500 por Zelle? No le digas a papá.",
      bank: "BBVA: Detectamos actividad sospechosa. Su cuenta ha sido bloqueada. Verifique su identidad de inmediato ingresando su contraseña en http://192.168.44.10/bbva",
      normal: "Hola mija, ya llegué a la casa. Te quiero, llámame cuando puedas."
    }
  };

  var api = { T: T, EXAMPLES: EXAMPLES };
  root.SecondLookI18n = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
