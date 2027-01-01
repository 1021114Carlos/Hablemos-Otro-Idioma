'use strict';

/* Application configuration */

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const config = {
    baseZone: 'America/Denver',
    zelleNumber: '5056928033',
    groupPrice: 20,
    privatePrice: 30,
    groupCapacity: 5,
    duration: 60,
    storageKey: 'hoi-v2-bookings',
    times: [
        '08:30',
        '10:00',
        '11:30',
        '13:00',
        '14:30',
        '16:00',
        '17:30'
    ],
    schedule: [
        [1, 0, 1, 0, 1, 0, 2],
        [0, 1, 0, 1, 0, 1, 2],
        [1, 0, 1, 0, 1, 0, 2],
        [0, 1, 0, 1, 0, 1, 2]
    ]
};

const state = {
    language: 'es',
    program: 'all',
    mode: 'all',
    zone: 'America/Denver',
    week: 1,
    selected: null,
    view: 'schedule',
    method: 'card',
    bookings: [],
    rescheduling: null,
    lastBooking: null
};

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let revealObserver = null;
let toastTimer = null;

/* Translation dictionary */

const spanish = {
    'booking.allTypes': 'Todas las clases',
    'calendar.group': 'Clase grupal · $20',
    'calendar.private': 'Clase privada · $30',
    
    'nav.home': 'Inicio',
    'nav.finance': 'Finanzas',
    'finance.tools': 'Abrir herramientas financieras →',
    'nav.programs': 'Programas',
    'nav.schedule': 'Horarios',
    'nav.about': 'Nosotros',
    'nav.booking': 'Mi reserva',
    'nav.enroll': 'Inscríbete',

    'hero.eyebrow': 'CLASES EN VIVO POR INTERNET',
    'hero.title': 'Nuevos idiomas. Nuevas posibilidades.',
    'hero.description':
        'Habla con confianza. Desarrolla tus conocimientos financieros. Conecta con el mundo.',
    'hero.explore': 'Explorar clases',
    'hero.schedule': 'Ver horarios',

    'metrics.groups': 'Grupos pequeños',
    'metrics.duration': 'Clases en vivo',
    'metrics.price': 'Por persona',

    'programs.eyebrow': 'TU CAMINO DE APRENDIZAJE',
    'programs.title': '¿Qué te gustaría aprender?',
    'programs.subtitle':
        'Elige tu programa y comienza a aprender con confianza.',
    'programs.language': 'IDIOMAS',
    'programs.finance': 'CONOCIMIENTO FINANCIERO',
    'programs.goal':
        'Nuestro objetivo: ayudarte a desarrollar mayor confianza en tu segundo idioma mediante la práctica conversacional.',

    'spanish.title': 'Español',
    'spanish.description':
        'Diseñado para personas que no hablan español y desean mejorar su comprensión, comunicación y habilidades conversacionales.',

    'english.title': 'Inglés',
    'english.description':
        'Diseñado para personas que no hablan inglés y desean mejorar su comprensión, comunicación y habilidades conversacionales.',

    'finance.title': 'Educación financiera',
    'finance.description':
        'Aprende cómo funcionan el ahorro, las inversiones, la planificación para la jubilación y las estrategias financieras personales. Desarrolla conocimientos para tomar decisiones informadas.',
    'finance.languages':
        'Disponible en inglés y español.',
    'finance.disclaimer':
        'Únicamente educación financiera. No se ofrece asesoramiento personalizado sobre inversiones.',

    'class.duration': '60 minutos',
    'class.online': 'En vivo por internet',
    'class.person': '/ persona',
    'class.enroll': 'Inscríbete →',

    'video.placeholder': 'Introducción al programa',

    'private.eyebrow': 'APRENDIZAJE INDIVIDUAL',
    'private.title': 'Tu tiempo. Tu ritmo.',
    'private.description':
        'Enseñanza personalizada enfocada en tus objetivos individuales de aprendizaje.',
    'private.days': 'Viernes y sábado',
    'private.hour': '/ hora',
    'private.book': 'Reservar clase privada →',

    'booking.eyebrow': 'COMENCEMOS',
    'booking.title': 'Encuentra tu próxima clase',
    'booking.description':
        'Elige un programa, encuentra un horario y completa tu inscripción.',
    'booking.step1': 'Horario',
    'booking.step2': 'Inscripción',
    'booking.step3': 'Confirmación',
    'booking.program': 'Programa',
    'booking.all': 'Todos los programas',
    'booking.type': 'Tipo de clase',
    'booking.group': 'Clase grupal',
    'booking.private': 'Clase privada',
    'booking.timezone': 'Zona horaria',
    'booking.continue': 'Continuar inscripción →',

    'calendar.week': 'HORARIO SEMANAL',
    'calendar.available': 'Disponible',
    'calendar.limited': 'Cupos limitados',
    'calendar.full': 'Completo',
    'calendar.select':
        'Selecciona una clase disponible para continuar.',

    'checkout.back': '← Regresar al calendario',
    'checkout.title': 'Completa tu inscripción',
    'checkout.name': 'Nombre completo',
    'checkout.method': 'Método de pago',
    'checkout.card': 'Tarjeta de crédito',
    'checkout.confirm': 'Simular pago e inscripción',
    'checkout.demo':
        'Solo demostración. Utiliza datos de ejemplo. No se cobra dinero.',

    'policy.title': 'Política de cancelación',
    'policy.description':
        'Cancela con más de 24 horas de anticipación para recibir un reembolso completo. Las cancelaciones dentro de las 24 horas tienen un cargo del 50%.',
    'policy.accept':
        'Acepto la política de cancelación.',

    'confirmation.title': 'Resumen de inscripción',
    'confirmation.new': 'Reservar otra clase',

    'instructor.eyebrow': 'CONOCE A TU INSTRUCTOR',
    'instructor.title': 'Aprender a través de la conexión.',
    'instructor.description':
        'Fluidez en inglés y español, con formación en matemáticas, ciencia de datos y finanzas.',
    'instructor.linkedin': 'Conecta en LinkedIn ↗',
    'instructor.credentials': 'Formación profesional',

    'credentials.interpreting':
        'Intérprete de inglés y español:',
    'credentials.score':
        'Voluntario de SCORE',
    'credentials.finance':
        'Certificado en Finanzas — MIT Learn',
    'credentials.mathematics':
        'Licenciatura en Matemáticas',
    'credentials.data':
        'Certificado en Ciencia de Datos',

    'faq.eyebrow': 'INFORMACIÓN IMPORTANTE',
    'faq.title': 'Preguntas frecuentes',

    'faq.question1': '¿Cómo funcionan las clases?',
    'faq.answer1':
        'Las clases se realizan en vivo por internet. Las sesiones grupales duran 60 minutos, con un máximo de cinco estudiantes.',

    'faq.question2': '¿Cuánto cuesta una clase?',
    'faq.answer2':
        'Las clases grupales cuestan $20 por persona. Las clases privadas cuestan $30 por hora.',

    'faq.question3': '¿Puedo reservar una clase privada?',
    'faq.answer3':
        'Sí. Las clases privadas están disponibles los viernes y sábados, según disponibilidad.',

    'faq.question4': '¿Cómo cancelo mi inscripción?',
    'faq.answer4':
        'Utiliza la opción Mi reserva. Las cancelaciones con más de 24 horas de anticipación califican para un reembolso completo. Dentro de las 24 horas se aplica un cargo del 50%.',

    'faq.question5': '¿Cómo pago con Zelle?',
    'faq.answer5':
        'Abre el panel de Zelle para acceder al código QR y las instrucciones de pago. Verifica el destinatario antes de enviar dinero.',

    'footer.slogan': 'Aprende sin fronteras.',
    'footer.explore': 'Explorar',
    'footer.payment': 'Opciones de pago',
    'footer.top': 'Volver arriba ↑',

    'payment.button': 'Pagar con Zelle',
    'payment.scan': 'Escanea para pagar',
    'payment.copy': 'Copiar número de pago',
    'payment.instructions':
        'Abre Zelle® desde la aplicación móvil de tu banco. Escanea el código QR si tu aplicación lo permite, o copia e introduce el número de pago manualmente.',
    'payment.verify':
        'Verifica el destinatario y el monto antes de enviar dinero.',
    'payment.notice':
        'Enviar un pago no confirma automáticamente tu reserva.'

};

const english = {};

$$('[data-i18n]').forEach(element => {
    english[element.dataset.i18n] =
        element.textContent.trim();
});

$$('#zelle-template').forEach(template => {
    template.content
        .querySelectorAll('[data-i18n]')
        .forEach(element => {
            english[element.dataset.i18n] =
                element.textContent.trim();
        });
});

const t = (en, es) =>
    state.language === 'es' ? es : en;

function translate(root = document) {

    const dictionary =
        state.language === 'es' ? spanish : english;

    root.querySelectorAll('[data-i18n]').forEach(element => {

        const key = element.dataset.i18n;

        if (key === 'hero.title') {

            element.replaceChildren();

            element.append(
                document.createTextNode(
                    t('Improve your English.', 'Nuevos idiomas.')
                )
            );

            const highlight = document.createElement('span');

            highlight.textContent = t(
                'Expand your opportunities.',
                'Nuevas posibilidades.'
            );

            element.append(highlight);

            return;
        }

        if (dictionary[key]) {
            element.textContent = dictionary[key];
        }
    });
}

function updateLanguage() {

    document.documentElement.lang = state.language;

    translate();

    $('#language-toggle').textContent =
        state.language === 'en' ? 'ES' : 'EN';

    $('#language-toggle').setAttribute(
        'aria-label',
        t('Switch to Spanish', 'Cambiar a inglés')
    );

    $('#menu-toggle').setAttribute(
        'aria-label',
        t('Toggle navigation', 'Abrir o cerrar navegación')
    );

    $('#previous-week').setAttribute(
        'aria-label',
        t('Previous week', 'Semana anterior')
    );

    $('#next-week').setAttribute(
        'aria-label',
        t('Next week', 'Semana siguiente')
    );

    const zoneLabels = [
        t('Eastern Time', 'Hora del Este'),
        t('Central Time', 'Hora Central'),
        t('Mountain Time', 'Hora de la Montaña'),
        t('Pacific Time', 'Hora del Pacífico')
    ];

    [...$('#timezone-select').options]
        .forEach((option, index) => {
            option.textContent = zoneLabels[index];
        });

    $('#payment-total').previousElementSibling.textContent =
        t('Total', 'Total');

    renderCalendar();
    renderSelection();

    if (state.view === 'checkout') {
        renderCheckout();
    }

    if (state.view === 'confirmation') {
        renderConfirmation();
    }

    if ($('#booking-dialog').open) {
        renderBookings();
    }

    updateContinueButton();

    try {
        localStorage.setItem(
            'hoi-v2-language',
            state.language
        );
    } catch (error) {
        console.warn('Language preference not saved.');
    }
}

/* Utility functions */

function escapeHTML(value) {

    return String(value ?? '').replace(
        /[&<>"']/g,
        character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]
    );
}

function money(value) {

    return new Intl.NumberFormat(
        state.language === 'es' ? 'es-US' : 'en-US',
        {
            style: 'currency',
            currency: 'USD'
        }
    ).format(value);
}

function programName(program) {

    return [
        t('Conversational Spanish', 'Español conversacional'),
        t('Conversational English', 'Inglés conversacional'),
        t('Financial Education', 'Educación financiera')
    ][Number(program)] || '';
}

function modeName(mode) {

    return mode === 'private'
        ? t('Private class', 'Clase privada')
        : t('Group class', 'Clase grupal');
}

function paymentName(method) {

    return {
        card: t('Credit card', 'Tarjeta de crédito'),
        zelle: 'Zelle®'
    }[method] || method;
}

function notify(message) {

    const toast = $('#toast');

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.add('visible');

    toastTimer = setTimeout(() => {
        toast.classList.remove('visible');
    }, 3500);
}

function scrollToBooking() {

    $('#book').scrollIntoView({
        behavior: reducedMotion.matches
            ? 'auto'
            : 'smooth',
        block: 'start'
    });
}

function saveBookings() {

    try {

        localStorage.setItem(
            config.storageKey,
            JSON.stringify(state.bookings)
        );

        return true;

    } catch (error) {

        notify(
            t(
                'Bookings could not be saved on this device.',
                'No se pudieron guardar las reservas en este dispositivo.'
            )
        );

        return false;
    }
}

function loadBookings() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(config.storageKey) || '[]'
        );

        state.bookings = Array.isArray(saved)
            ? saved
            : [];

    } catch (error) {

        state.bookings = [];
    }
}

function createBookingID() {

    if (window.crypto?.randomUUID) {
        return 'HOI-' + crypto.randomUUID();
    }

    return 'HOI-' + Date.now().toString(36)
        + '-' + Math.random().toString(36).slice(2, 10);
}

/* Date and time management */

function zonedParts(timestamp, zone) {

    return Object.fromEntries(
        new Intl.DateTimeFormat('en-US', {
            timeZone: zone,
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            hourCycle: 'h23'
        })
        .formatToParts(new Date(timestamp))
        .filter(part => part.type !== 'literal')
        .map(part => [part.type, Number(part.value)])
    );
}

function weekAnchor() {

    const parts = zonedParts(
        Date.now(),
        config.baseZone
    );

    const date = new Date(Date.UTC(
        parts.year,
        parts.month - 1,
        parts.day,
        12
    ));

    date.setUTCDate(
        date.getUTCDate()
        - (date.getUTCDay() + 6) % 7
    );

    return date;
}

const anchor = weekAnchor();

function calendarDate(day, week = state.week) {

    const date = new Date(anchor);

    date.setUTCDate(
        date.getUTCDate() + week * 7 + day
    );

    return date;
}

function classTimestamp(day, time, week = state.week) {

    const date = calendarDate(day, week);

    const [hour, minute] =
        time.split(':').map(Number);

    const target = Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        hour,
        minute
    );

    let timestamp = target;

    for (let index = 0; index < 3; index++) {

        const parts = zonedParts(
            timestamp,
            config.baseZone
        );

        timestamp += target - Date.UTC(
            parts.year,
            parts.month - 1,
            parts.day,
            parts.hour,
            parts.minute
        );
    }

    return timestamp;
}

function formatTime(timestamp) {

    return new Intl.DateTimeFormat(
        state.language === 'es' ? 'es-US' : 'en-US',
        {
            timeZone: state.zone,
            hour: 'numeric',
            minute: '2-digit'
        }
    ).format(new Date(timestamp));
}

function timeRange(timestamp) {

    return formatTime(timestamp)
        + ' – '
        + formatTime(
            timestamp + config.duration * 60000
        );
}

function formatDate(timestamp) {

    return new Intl.DateTimeFormat(
        state.language,
        {
            timeZone: state.zone,
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        }
    ).format(new Date(timestamp));
}

function weekLabel() {

    const formatter = new Intl.DateTimeFormat(
        state.language,
        {
            timeZone: 'UTC',
            month: 'short',
            day: 'numeric'
        }
    );

    return formatter.format(calendarDate(0))
        + ' – '
        + formatter.format(calendarDate(6))
        + ', '
        + calendarDate(6).getUTCFullYear();
}

/* Class availability */

function slotKey(mode, timestamp) {

    return `${mode}-${timestamp}`;
}

function occupiedSeats(mode, timestamp) {

    return state.bookings.filter(booking =>

        booking.key === slotKey(mode, timestamp)
        && booking.status === 'demo'
        && booking.id !== state.rescheduling

    ).length;
}

function availableSeats(mode, timestamp) {

    const capacity = mode === 'private'
        ? 1
        : config.groupCapacity;

    return Math.max(
        0,
        capacity - occupiedSeats(mode, timestamp)
    );
}

function classLanguage(slot) {

    if (slot.program !== 2) {
        return '';
    }

    if (slot.mode === 'private') {
        return t('English / Spanish', 'Inglés / Español');
    }

    return slot.day % 2 === 0
        ? t('English', 'Inglés')
        : t('Spanish', 'Español');
}

function generateSlots() {

    const slots = [];

    for (let day = 0; day < 7; day++) {

        if (day === 6) {
            continue;
        }

        const mode = day < 4
            ? 'group'
            : 'private';

        if (
            state.mode !== 'all'
            && state.mode !== mode
        ) {
            continue;
        }

        config.times.forEach((time, index) => {

            const program = mode === 'group'
                ? config.schedule[day][index]
                : state.program === 'all'
                    ? null
                    : Number(state.program);

            const timestamp = classTimestamp(day, time);

            slots.push({

                key: slotKey(mode, timestamp),

                day,

                program,

                mode,

                timestamp,

                price: mode === 'private'
                    ? config.privatePrice
                    : config.groupPrice,

                remaining: availableSeats(
                    mode,
                    timestamp
                )

            });
        });
    }

    return slots;
}

let currentSlots = [];

/* Calendar rendering */

function renderCalendar() {

    const grid = $('#calendar-grid');

    $('#calendar-date').textContent = weekLabel();

    $('#previous-week').disabled = state.week <= 0;

    currentSlots = generateSlots();

    grid.replaceChildren();

    for (let day = 0; day < 7; day++) {

        const date = calendarDate(day);

        const column = document.createElement('div');

        column.className = 'calendar-day';

        const heading = document.createElement('div');

        heading.className = 'day-heading';

        const weekday = new Intl.DateTimeFormat(
            state.language,
            {
                timeZone: 'UTC',
                weekday: 'short'
            }
        ).format(date);

        heading.innerHTML = `
            <span>${escapeHTML(weekday)}</span>
            <strong>${date.getUTCDate()}</strong>
        `;

        column.append(heading);

        const dailySlots = currentSlots.filter(
            slot => slot.day === day
        );

        if (!dailySlots.length) {

            const empty = document.createElement('div');

            empty.className = 'calendar-empty';

            empty.textContent = t(
                'No classes',
                'Sin clases'
            );

            column.append(empty);
        }

        dailySlots.forEach(slot => {

            const button = document.createElement('button');

            const past = slot.timestamp <= Date.now();

            const full = slot.remaining <= 0;

            const limited =
                slot.remaining <= 3
                && slot.mode === 'group'
                && !full;

            button.type = 'button';
            button.className = 'calendar-slot';
            if (slot.mode === 'private') {
                button.classList.add('private');
            }
            button.dataset.slot = slot.key;

            if (past || full) {

                button.classList.add('unavailable');
                button.disabled = true;

            } else if (limited) {

                button.classList.add('limited');
            }

            const selected =
                state.selected?.key === slot.key;

            if (selected) {
                button.classList.add('selected');
            }

            button.setAttribute(
                'aria-pressed',
                String(selected)
            );

            const availability = past
                ? t('Past class', 'Clase pasada')
                : full
                    ? t('FULLY BOOKED', 'CUPO AGOTADO')
                    : limited
                        ? t('Limited', 'Disponibilidad limitada')
                        : t('Available', 'Disponible');

            const language = classLanguage(slot);

            button.innerHTML = `
            <strong>
                ${escapeHTML(timeRange(slot.timestamp))}
            </strong>
        
            <span class="slot-type">
                ${escapeHTML(modeName(slot.mode))}
            </span>
        
            <span>
                ${escapeHTML(
                    slot.program === null
                        ? t('Choose your program', 'Elige tu programa')
                        : programName(slot.program)
                )}
            </span>
        
            ${language
                ? `<small>${escapeHTML(language)}</small>`
                : ''
            }
        
            <small>
                ${escapeHTML(availability)}
            </small>
        `;

                    button.setAttribute(
                'aria-label',
                [
                    modeName(slot.mode),
                    slot.program === null
                        ? t('Choose your program', 'Elige tu programa')
                        : programName(slot.program),
                    formatDate(slot.timestamp),
                    timeRange(slot.timestamp),
                    money(slot.price),
                    availability
                ].join(', ')
            );

            column.append(button);
        });

        grid.append(column);
    }
}
            
        function renderSelection() {
        
            const container = $('#selected-class');
        
            if (!state.selected) {
        
                container.innerHTML = `
                    <p>
                        ${t(
                            'Select an available class to continue.',
                            'Selecciona una clase disponible para continuar.'
                        )}
                    </p>
                `;
        
                $('#continue-enrollment').disabled = true;
        
                return;
            }

    const slot = state.selected;

    container.innerHTML = `
        <p>
            <strong>
                ${escapeHTML(programName(slot.program))}
            </strong>
        </p>

        <p>
            ${escapeHTML(modeName(slot.mode))}
            · ${escapeHTML(formatDate(slot.timestamp))}
        </p>

        <p>
            ${escapeHTML(timeRange(slot.timestamp))}
            · <strong>${money(slot.price)}</strong>
        </p>

        <p>
            ${escapeHTML(classLanguage(slot))}
        </p>
    `;

    $('#continue-enrollment').disabled = false;
}

function updateContinueButton() {

    $('#continue-enrollment').textContent =
        state.rescheduling
            ? t(
                'Confirm new schedule →',
                'Confirmar nuevo horario →'
            )
            : t(
                'Continue enrollment →',
                'Continuar inscripción →'
            );
}

function clearSelection() {

    state.selected = null;

    renderCalendar();
    renderSelection();
}

function selectSlot(key) {

    const slot = currentSlots.find(
        item => item.key === key
    );

    if (
        !slot
        || slot.timestamp <= Date.now()
        || availableSeats(
            slot.mode,
            slot.timestamp
        ) <= 0
    ) {
        return;
    }

    state.selected = { ...slot };

if (
    slot.mode === 'private'
    && slot.program === null
) {

    const choice = window.prompt(
        t(
            'Choose your program:\n1. Spanish\n2. English\n3. Financial Education',
            'Elige tu programa:\n1. Español\n2. Inglés\n3. Educación financiera'
        )
    );

    if (!['1', '2', '3'].includes(choice)) {
        state.selected = null;
        renderCalendar();
        renderSelection();
        return;
    }

    state.selected.program = Number(choice) - 1;
}

    renderCalendar();
    renderSelection();
}

/* Enrollment navigation */

function showView(view) {

    state.view = view;

    const views = [
        'schedule',
        'checkout',
        'confirmation'
    ];

    views.forEach(name => {

        $(`#${name}-view`).hidden =
            name !== view;
    });

    const activeStep = views.indexOf(view) + 1;

    $$('.booking-step').forEach(element => {

        const step = Number(element.dataset.step);

        element.classList.toggle(
            'active',
            step === activeStep
        );

        element.classList.toggle(
            'completed',
            step < activeStep
        );

        if (step === activeStep) {

            element.setAttribute(
                'aria-current',
                'step'
            );

        } else {

            element.removeAttribute('aria-current');
        }
    });
}

function startEnrollment(program = 'all', mode = 'all') {

    state.program = String(program);
    state.mode = mode;
    state.selected = null;
    state.rescheduling = null;
    state.week = 1;

    $('#program-select').value = state.program;
    $('#class-type').value = state.mode;

    $('#enrollment-form').reset();

    state.method = 'card';

    showView('schedule');
    renderCalendar();
    renderSelection();
    updateContinueButton();

    scrollToBooking();
}

function continueEnrollment() {

    if (!state.selected) {
        return;
    }

    if (
        state.selected.timestamp <= Date.now()
        || availableSeats(
            state.selected.mode,
            state.selected.timestamp
        ) <= 0
    ) {

        notify(
            t(
                'This class is no longer available.',
                'Esta clase ya no está disponible.'
            )
        );

        clearSelection();

        return;
    }

    if (state.rescheduling) {

        confirmReschedule();

        return;
    }

    showView('checkout');
    renderCheckout();
    scrollToBooking();
}

/* Checkout */

function renderCheckout() {

    if (!state.selected) {
        return;
    }

    const slot = state.selected;

    $('#checkout-summary').innerHTML = `
        <h4>
            ${escapeHTML(programName(slot.program))}
        </h4>

        <p>
            ${escapeHTML(modeName(slot.mode))}
        </p>

        <p>
            ${escapeHTML(formatDate(slot.timestamp))}
        </p>

        <p>
            ${escapeHTML(timeRange(slot.timestamp))}
        </p>

        <p>
            ${escapeHTML(classLanguage(slot))}
        </p>
    `;

    $('#payment-total').textContent =
        money(slot.price);

    renderPaymentDetails();
}

function appendZellePanel(container) {

    const template = $('#zelle-template');

    const content = template.content.cloneNode(true);

    translate(content);

    container.append(content);
}

function renderPaymentDetails() {

    const container = $('#payment-details');

    container.replaceChildren();

    if (state.method === 'zelle') {

        appendZellePanel(container);

        const notice = document.createElement('p');

        notice.className = 'payment-notice';

        notice.textContent = t(
            'This is a demonstration enrollment. Do not send money to test it.',
            'Esta inscripción es una demostración. No envíes dinero para probarla.'
        );

        container.append(notice);

        return;
    }

    const message = document.createElement('p');

    message.className = 'demo-notice';

    message.textContent = t(
    'Credit card processing is not connected. No card information is required.',
    'El procesamiento de tarjetas no está conectado. No se requiere información de tarjeta.'
    );

    container.append(message);
}

function submitEnrollment(event) {

    event.preventDefault();

    const error = $('#checkout-error');

    error.textContent = '';

    if (!state.selected) {
        return;
    }

    const name = $('#student-name').value.trim();

    const email = $('#student-email').value.trim();

    if (!name || !email) {

        error.textContent = t(
            'Please complete all required fields.',
            'Completa todos los campos obligatorios.'
        );

        return;
    }

    if (!$('#policy-agree').checked) {

        error.textContent = t(
            'Please accept the cancellation policy.',
            'Acepta la política de cancelación.'
        );

        return;
    }

    const slot = state.selected;

    if (
        slot.timestamp <= Date.now()
        || availableSeats(
            slot.mode,
            slot.timestamp
        ) <= 0
    ) {

        error.textContent = t(
            'This class is no longer available.',
            'Esta clase ya no está disponible.'
        );

        return;
    }

    const booking = {
        ...slot,
        id: createBookingID(),
        name,
        email,
        method: state.method,
        status: 'demo',
        paymentStatus: 'not-processed',
        createdAt: Date.now()
    };

    state.bookings.push(booking);

    if (!saveBookings()) {

        state.bookings.pop();

        error.textContent = t(
            'Unable to save the demonstration booking.',
            'No se pudo guardar la reserva de demostración.'
        );

        return;
    }

    state.lastBooking = booking;

    showView('confirmation');

    renderConfirmation();

    launchConfetti();

    scrollToBooking();
}

/* Confirmation */

function renderConfirmation() {

    const booking = state.lastBooking;

    if (!booking) {
        return;
    }

    $('#confirmation-title').textContent = t(
        'Demo enrollment completed!',
        '¡Inscripción de demostración completada!'
    );

    $('#confirmation-details').innerHTML = `
        <p>
            <strong>
                ${escapeHTML(booking.name)}
            </strong>
        </p>

        <p>
            ${escapeHTML(programName(booking.program))}
        </p>

        <p>
            ${escapeHTML(modeName(booking.mode))}
        </p>

        <p>
            ${escapeHTML(formatDate(booking.timestamp))}
        </p>

        <p>
            ${escapeHTML(timeRange(booking.timestamp))}
        </p>

        <p>
            ${escapeHTML(paymentName(booking.method))}
            · ${money(booking.price)}
        </p>

        <p>
            <strong>
                ${t('Booking reference', 'Referencia de reserva')}:
            </strong>

            ${escapeHTML(booking.id)}
        </p>

        <p class="demo-notice">
            ${t(
                'Demonstration only. No payment was processed and no real reservation was confirmed.',
                'Solo demostración. No se procesó ningún pago ni se confirmó una reserva real.'
            )}
        </p>
    `;

    const payment = $('#confirmation-payment');

    payment.replaceChildren();

    if (booking.method === 'zelle') {

        appendZellePanel(payment);

        const notice = document.createElement('p');

        notice.className = 'payment-notice';

        notice.textContent = t(
            'Do not send payment for a demonstration booking.',
            'No envíes dinero por una reserva de demostración.'
        );

        payment.append(notice);
    }
}

/* Booking management */

function renderBookings() {

    const container = $('#booking-management');

    container.replaceChildren();

    if (!state.bookings.length) {

        container.textContent = t(
            'No demonstration bookings found on this device.',
            'No se encontraron reservas de demostración en este dispositivo.'
        );

        return;
    }

    const records = [...state.bookings].reverse();

    records.forEach(booking => {

        const card = document.createElement('article');

        card.className = 'booking-record';

        const active = booking.status === 'demo';

        const future = booking.timestamp > Date.now();

        const status = !active
            ? t('Cancelled', 'Cancelada')
            : future
                ? t('Demo reservation', 'Reserva de demostración')
                : t('Past demo reservation', 'Reserva de demostración pasada');

        card.innerHTML = `
            <h3>
                ${escapeHTML(programName(booking.program))}
            </h3>

            <p>
                ${escapeHTML(booking.name)}
            </p>

            <p>
                ${escapeHTML(modeName(booking.mode))}
            </p>

            <p>
                ${escapeHTML(formatDate(booking.timestamp))}
            </p>

            <p>
                ${escapeHTML(timeRange(booking.timestamp))}
            </p>

            <p>
                ${money(booking.price)}
                · ${escapeHTML(status)}
            </p>

            <p>
                ${escapeHTML(booking.id)}
            </p>

            <p class="demo-notice">
                ${t(
                    'No payment processed.',
                    'Ningún pago procesado.'
                )}
            </p>

            ${active && future ? `

                <div class="booking-record-actions">

                    <button type="button"
                            class="button button-dark"
                            data-reschedule="${escapeHTML(booking.id)}">

                        ${t('Reschedule', 'Reprogramar')}

                    </button>

                    <button type="button"
                            class="cancel-button"
                            data-cancel="${escapeHTML(booking.id)}">

                        ${t('Cancel', 'Cancelar')}

                    </button>

                </div>

            ` : ''}
        `;

        container.append(card);
    });
}

function openBookings() {

    renderBookings();

    openDialog('booking-dialog');
}

function cancelBooking(id) {

    const booking = state.bookings.find(
        item => item.id === id
    );

    if (
        !booking
        || booking.status !== 'demo'
        || booking.timestamp <= Date.now()
    ) {
        return;
    }

    const hoursRemaining =
        (booking.timestamp - Date.now()) / 3600000;

    const fee = hoursRemaining <= 24
        ? booking.price * .5
        : 0;

    const refund = booking.price - fee;

    const message = t(
        `Cancel this demonstration booking?\n\nSimulated cancellation fee: ${money(fee)}\nSimulated refund: ${money(refund)}\n\nNo actual money will be refunded.`,
        `¿Cancelar esta reserva de demostración?\n\nCargo simulado: ${money(fee)}\nReembolso simulado: ${money(refund)}\n\nNo se realizará ningún reembolso real.`
    );

    if (!window.confirm(message)) {
        return;
    }

    booking.status = 'cancelled';
    booking.cancelledAt = Date.now();
    booking.simulatedFee = fee;
    booking.simulatedRefund = refund;

    if (!saveBookings()) {

        booking.status = 'demo';

        return;
    }

    renderBookings();
    renderCalendar();

    notify(
        t(
            'Demonstration booking cancelled.',
            'Reserva de demostración cancelada.'
        )
    );
}

function startReschedule(id) {

    const booking = state.bookings.find(
        item => item.id === id
    );

    if (
        !booking
        || booking.status !== 'demo'
        || booking.timestamp <= Date.now()
    ) {
        return;
    }

    state.rescheduling = booking.id;
    state.program = String(booking.program);
    state.mode = booking.mode;
    state.selected = null;
    state.week = 1;

    $('#program-select').value = state.program;
    $('#class-type').value = state.mode;

    closeDialog('booking-dialog');

    showView('schedule');

    renderCalendar();
    renderSelection();
    updateContinueButton();

    scrollToBooking();

    notify(
        t(
            'Choose a new time for your class.',
            'Elige un nuevo horario para tu clase.'
        )
    );
}

function confirmReschedule() {

    const booking = state.bookings.find(
        item => item.id === state.rescheduling
    );

    if (!booking || !state.selected) {
        return;
    }

    const slot = state.selected;

    if (
        booking.status !== 'demo'
        || booking.timestamp <= Date.now()
        || slot.timestamp <= Date.now()
        || slot.program !== booking.program
        || slot.mode !== booking.mode
        || availableSeats(
            slot.mode,
            slot.timestamp
        ) <= 0
    ) {

        notify(
            t(
                'Select an available time for the same program and class type.',
                'Selecciona un horario disponible para el mismo programa y tipo de clase.'
            )
        );

        return;
    }

    const previous = { ...booking };

    Object.assign(booking, {
        ...slot,
        rescheduledAt: Date.now()
    });

    if (!saveBookings()) {

        Object.assign(booking, previous);

        return;
    }

    state.lastBooking = booking;
    state.rescheduling = null;

    updateContinueButton();

    showView('confirmation');

    renderConfirmation();

    $('#confirmation-title').textContent = t(
        'Demo class rescheduled!',
        '¡Clase de demostración reprogramada!'
    );

    launchConfetti();

    scrollToBooking();
}

/* Dialog management */

function openDialog(id) {

    const dialog = document.getElementById(id);

    if (!dialog || dialog.open) {
        return;
    }

    dialog.showModal();
}

function closeDialog(id) {

    const dialog = document.getElementById(id);

    if (dialog?.open) {
        dialog.close();
    }
}

$$('dialog').forEach(dialog => {

    dialog.addEventListener('click', event => {

        if (event.target !== dialog) {
            return;
        }

        const bounds = dialog.getBoundingClientRect();

        const outside =
            event.clientX < bounds.left
            || event.clientX > bounds.right
            || event.clientY < bounds.top
            || event.clientY > bounds.bottom;

        if (outside) {
            dialog.close();
        }
    });
});

/* Zelle payment */

async function copyZelleNumber() {

    try {

        await navigator.clipboard.writeText(
            config.zelleNumber
        );

        const message = t(
            'Payment number copied!',
            '¡Número de pago copiado!'
        );

        $('#copy-status').textContent = message;

        notify(message);

    } catch (error) {

        const message = t(
            'Copy this number manually: (505) 692-8033',
            'Copia este número manualmente: (505) 692-8033'
        );

        $('#copy-status').textContent = message;

        window.prompt(
            message,
            config.zelleNumber
        );
    }
}

/* Mobile navigation */

function closeMenu() {

    $('#navigation').classList.remove('is-open');

    $('#menu-toggle').setAttribute(
        'aria-expanded',
        'false'
    );
}

function toggleMenu() {

    const opened = $('#navigation')
        .classList.toggle('is-open');

    $('#menu-toggle').setAttribute(
        'aria-expanded',
        String(opened)
    );
}

$('#menu-toggle').addEventListener(
    'click',
    toggleMenu
);

$('#navigation').addEventListener('click', event => {

    if (event.target.closest('a, button')) {
        closeMenu();
    }
});

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {
        closeMenu();
    }
});

window.addEventListener('resize', () => {

    if (window.innerWidth > 980) {
        closeMenu();
    }
});

/* Scroll animations */

function revealElement(element) {

    element.classList.remove('is-pending');

    element.classList.add('is-revealed');

    revealObserver?.unobserve(element);
}

function initializeAnimations() {

    revealObserver?.disconnect();

    const elements = $$('[data-reveal]');

    if (
        reducedMotion.matches
        || !('IntersectionObserver' in window)
    ) {

        elements.forEach(element => {

            element.classList.remove(
                'is-pending',
                'is-revealed'
            );
        });

        return;
    }

    revealObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    revealElement(entry.target);
                }
            });
        },
        {
            root: null,
            rootMargin: '0px 0px -30px 0px',
            threshold: 0
        }
    );

    elements.forEach((element, index) => {

        if (element.classList.contains('is-revealed')) {
            return;
        }

        const delay =
            element.dataset.reveal === 'course'
            && window.innerWidth > 700
                ? index * 180
                : 0;

        element.style.setProperty(
            '--reveal-delay',
            `${delay}ms`
        );

        element.classList.add('is-pending');

        revealObserver.observe(element);
    });
}

document.addEventListener('focusin', event => {

    const pending = event.target.closest('.is-pending');

    if (pending) {
        revealElement(pending);
    }
});

if (reducedMotion.addEventListener) {

    reducedMotion.addEventListener(
        'change',
        initializeAnimations
    );

} else {

    reducedMotion.addListener(
        initializeAnimations
    );
}

/* Confetti */

function launchConfetti() {

    if (reducedMotion.matches) {
        return;
    }

    const container = $('#confetti');

    container.replaceChildren();

    const colors = [
        '#008b45',
        '#ffdb32',
        '#5425b5',
        '#ffffff',
        '#b8d2c1'
    ];

    for (let index = 0; index < 65; index++) {

        const piece = document.createElement('span');

        piece.className = 'confetti-piece';

        piece.style.setProperty(
            '--x',
            `${Math.random() * 100}%`
        );

        piece.style.setProperty(
            '--confetti-color',
            colors[index % colors.length]
        );

        piece.style.setProperty(
            '--duration',
            `${1.5 + Math.random() * 1.5}s`
        );

        piece.style.setProperty(
            '--delay',
            `${Math.random() * .7}s`
        );

        piece.style.setProperty(
            '--drift',
            `${Math.random() * 200 - 100}px`
        );

        container.append(piece);
    }

    setTimeout(() => {
        container.replaceChildren();
    }, 4000);
}

/* Calendar controls */

$('#program-select').addEventListener(
    'change',
    event => {

        if (state.rescheduling) {

            event.target.value = state.program;

            notify(
                t(
                    'Keep the original program when rescheduling.',
                    'Mantén el programa original al reprogramar.'
                )
            );

            return;
        }

        state.program = event.target.value;

        clearSelection();
    }
);

$('#class-type').addEventListener(
    'change',
    event => {

        if (state.rescheduling) {

            event.target.value = state.mode;

            notify(
                t(
                    'Keep the original class type when rescheduling.',
                    'Mantén el tipo de clase original al reprogramar.'
                )
            );

            return;
        }

        state.mode = event.target.value;

        if (
            state.mode === 'private'
            && state.program === 'all'
        ) {

            state.program = '0';

            $('#program-select').value = '0';
        }

        clearSelection();
    }
);

$('#timezone-select').addEventListener(
    'change',
    event => {

        state.zone = event.target.value;

        renderCalendar();
        renderSelection();
    }
);

$('#previous-week').addEventListener('click', () => {

    if (state.week > 0) {

        state.week--;

        clearSelection();
    }
});

$('#next-week').addEventListener('click', () => {

    state.week++;

    clearSelection();
});

$('#continue-enrollment').addEventListener(
    'click',
    continueEnrollment
);

/* Language control */

$('#language-toggle').addEventListener('click', () => {

    state.language =
        state.language === 'en' ? 'es' : 'en';

    updateLanguage();
});

/* Payment controls */

$$('input[name="paymentMethod"]').forEach(input => {

    input.addEventListener('change', event => {

        state.method = event.target.value;

        renderPaymentDetails();
    });
});

$('#enrollment-form').addEventListener(
    'submit',
    submitEnrollment
);

/* Global interaction controller */

document.addEventListener('click', event => {

    const element = event.target.closest(
        '[data-action], [data-course], [data-slot], '
        + '[data-close], [data-cancel], [data-reschedule]'
    );

    if (!element || element.disabled) {
        return;
    }

    if (element.dataset.close) {

        closeDialog(element.dataset.close);

        return;
    }

    if (element.dataset.course !== undefined) {

        startEnrollment(
            element.dataset.course,
            'all'
        );

        return;
    }

    if (element.dataset.slot) {

        selectSlot(element.dataset.slot);

        return;
    }

    if (element.dataset.cancel) {

        cancelBooking(element.dataset.cancel);

        return;
    }

    if (element.dataset.reschedule) {

        startReschedule(element.dataset.reschedule);

        return;
    }

    switch (element.dataset.action) {

        case 'zelle':

            $('#copy-status').textContent = '';

            openDialog('zelle-dialog');

            break;

        case 'copy-zelle':

            copyZelleNumber();

            break;

        case 'manage':

            openBookings();

            break;

        case 'private':

            startEnrollment('0', 'private');

            break;

        case 'back-calendar':

            showView('schedule');

            renderCalendar();
            renderSelection();

            scrollToBooking();

            break;

        case 'new-booking':

            startEnrollment('all', 'all');

            break;
    }
});

/* Initialize website */

function initializeWebsite() {

    loadBookings();

    try {

        const savedLanguage = localStorage.getItem(
            'hoi-v2-language'
        );

        if (
            savedLanguage === 'en'
            || savedLanguage === 'es'
        ) {
            state.language = savedLanguage;
        }

    } catch (error) {

        state.language = 'en';
    }

    const browserZone =
        Intl.DateTimeFormat().resolvedOptions().timeZone;

    const supportedZones =
        [...$('#timezone-select').options]
            .map(option => option.value);

    if (supportedZones.includes(browserZone)) {

        state.zone = browserZone;
    }

    $('#timezone-select').value = state.zone;

    $('#program-select').value = state.program;

    $('#class-type').value = state.mode;

    $('#current-year').textContent =
        new Date().getFullYear();

    showView('schedule');

    updateLanguage();

    initializeAnimations();
}

initializeWebsite();
