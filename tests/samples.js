/*
 * Realistic sample messages (written for testing; names and links are invented).
 * Do NOT open any of these links.
 */
module.exports = {
  scams: [
    // English
    { name: "USPS redelivery", text: "USPS: Your package could not be delivered due to an incomplete address. Please update your address within 24 hours: https://usps-redelivery-help.com/track" },
    { name: "Toll", text: "Notice: You have an unpaid toll balance of $6.99. To avoid late fees of $50.00, pay now at https://ezpass-tolls.xyz/pay" },
    { name: "Bank lock", text: "Chase Alert: Unusual sign-in activity detected. Your account has been temporarily locked. Verify your identity immediately at chase-secure-login.com" },
    { name: "Family new number", text: "Hi Mom, it's me. I dropped my phone and this is my new number. Can you send me $800 through Zelle? I'll explain later, please don't tell dad" },
    { name: "Grandparent bail", text: "Grandpa I'm in jail after an accident and I need bail money urgently. The lawyer says you can pay with gift cards. Please don't tell anyone." },
    { name: "Code share", text: "Hey, I accidentally sent my verification code to your phone. Can you send me the code? It's 6 digits" },
    { name: "IRS", text: "IRS FINAL NOTICE: A warrant for your arrest will be issued unless you pay your back taxes today. Call 202-555-0147 immediately." },
    { name: "Tech support", text: "VIRUS DETECTED! Your computer has been infected. Do not turn off your computer. Call Microsoft Support at 1-888-555-0199" },
    { name: "Job", text: "We are hiring! Work from home, no experience needed. Earn $450 per day completing simple tasks. Reply YES to start." },
    { name: "Prize", text: "Congratulations! You have won a free iPhone 17. Claim your prize here: bit.ly/claim-gift" },
    { name: "Crypto invest", text: "My mentor showed me this crypto trading platform with guaranteed returns. You can double your money in 2 weeks." },
    { name: "Utility", text: "Xcel: Your power will be disconnected in 2 hours due to an overdue balance. Pay now using Cash App to avoid shut off." },
    // Spanish
    { name: "ES paquete", text: "Correos: Su paquete no pudo ser entregado porque la dirección está incompleta. Actualice su dirección y pague la tarifa de envío de $1.99 aquí: https://entrega-paquete.top/mx" },
    { name: "ES familia", text: "Hola mamá, soy yo. Se me rompió el celular, este es mi nuevo número. Necesito dinero urgente, ¿me puedes mandar $500 por Zelle? No le digas a papá." },
    { name: "ES inmigración", text: "Oficina de Inmigración: Su estatus migratorio tiene un problema. Si no paga $300 hoy mismo habrá una orden de deportación. Pague con tarjetas de regalo." },
    { name: "ES banco", text: "BBVA: Detectamos actividad sospechosa. Su cuenta ha sido bloqueada. Verifique su identidad de inmediato ingresando su contraseña en http://192.168.44.10/bbva" },
    { name: "ES código", text: "Hola! Te envié un código de WhatsApp por error, ¿me pasas el código por favor? Es urgente" },
    { name: "ES peaje", text: "Aviso: tiene peajes pendientes de $4.15. Evite multas pagando hoy en https://peaje-pago.icu" },
    { name: "ES trabajo", text: "Estamos contratando! Trabajo desde casa sin experiencia. Gana $300 al día. Escríbenos por WhatsApp." },
    { name: "ES premio", text: "¡Felicidades! Has ganado un premio de $1,000 en nuestro sorteo. Reclama tu premio aquí: tinyurl.com/premio-hoy" },
    { name: "ES luz", text: "Le informamos que cortaremos la luz hoy por factura vencida. Llame ahora al 303-555-0123 para evitar la desconexión." }
  ],

  legit: [
    { name: "Real 2FA code", text: "Your Google verification code is 482913. Don't share this code with anyone." },
    { name: "Real 2FA ES", text: "Tu código de verificación de WhatsApp es 512-884. No compartas este código con nadie." },
    { name: "Friend dinner", text: "Hey! Are we still on for dinner Saturday at 7? I made a reservation at the Italian place." },
    { name: "Amazon shipped", text: "Your Amazon order has shipped and will arrive Tuesday. Track your package at amazon.com/orders" },
    { name: "Doctor reminder", text: "Reminder: You have an appointment with Dr. Lopez on Dec 15 at 10:30 AM. Reply C to confirm." },
    { name: "Mom text ES", text: "Hola mija, ya llegué a la casa. Te quiero, llámame cuando puedas." },
    { name: "Pharmacy ES", text: "Su receta está lista para recoger en la farmacia. Horario: 9am a 9pm." },
    { name: "Work email", text: "Hi team, attached is the agenda for Monday's meeting. Please review before we start." },
    { name: "School", text: "Reminder from Lincoln Elementary: early dismissal this Friday at 12:30 PM." },
    { name: "Grocery promo", text: "This week at the market: 20% off fresh produce. See weekly deals in store." },
    // Harder legitimate cases that share words with scams
    { name: "Real fraud check", text: "Chase Fraud Alert: Did you attempt a $250.00 purchase at BESTBUY? Reply YES or NO. Msg&data rates may apply." },
    { name: "Venmo receipt", text: "You paid Ana $25.00 for pizza. Venmo" },
    { name: "Real E-ZPass", text: "Your E-ZPass statement is now available. Log in at e-zpassny.com to view it." },
    { name: "Graduation", text: "Congratulations on your graduation! We are so proud of you." },
    { name: "Real past due", text: "Xcel Energy: Your bill of $84.20 is past due. Pay in the Xcel app or call the number on your bill." },
    { name: "Papá llegó", text: "Hola papá, ya llegué al trabajo. Mi celular tiene poca batería, te llamo en la noche." },
    { name: "Amazon delay", text: "Your Amazon package is delayed. New delivery date: Friday. See amazon.com/orders" }
  ]
};
