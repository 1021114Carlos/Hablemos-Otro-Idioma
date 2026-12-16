
'use strict';

const r = document.getElementById('hoi10');

/* ========================================
   APPLICATION STATE
======================================== */

let L = 'en';
let week = 1;
let zone = Intl.DateTimeFormat()
    .resolvedOptions().timeZone || 'America/Denver';

let step = 'calendar';
let selected = null;
let booking = null;
let moving = false;
let records = [];
let payment = 'card';
let studentName = '';
let studentEmail = '';
let accepted = false;
let message = '';
let wait = null;

const revealed = new Set();

const motion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let observer = null;

const t = (en, es) => L === 'en' ? en : es;

const subjects = () => [
    t('Conversational Spanish', 'Español conversacional'),
    t('Conversational English', 'Inglés conversacional'),
    t('Financial Education', 'Educación financiera')
];

/* ========================================
   WEBSITE CONFIGURATION
======================================== */

const config = {

    groupPrice: 15,

    privatePrice: 35,

    groupCapacity: 5,

    privateCapacity: 1,

    baseTimeZone: 'America/Denver',

    playlists: {

        spanish: '',

        english: '',

        financeEnglish: '',

        financeSpanish: ''

    },

    linkedin: '',

    substack: ''

};

/* ========================================
   CLASS SCHEDULE
======================================== */

const times = [
    '08:30',
    '10:00',
    '11:30',
    '13:00',
    '14:30',
    '16:00',
    '17:30'
];

const schedule = [
    [1, 0, 1, 0, 1, 0, 2],
    [0, 1, 0, 1, 0, 1, 2],
    [1, 0, 1, 0, 1, 0, 2],
    [0, 1, 0, 1, 0, 1, 2]
];

const anchor = new Date();

anchor.setHours(12, 0, 0, 0);

anchor.setDate(
    anchor.getDate() -
    (anchor.getDay() + 6) % 7
);

function date(day, w = week) {

    const result = new Date(anchor);

    result.setDate(
        result.getDate() + w * 7 + day
    );

    return result;
}

function instant(hour, day, w = week) {

    const d = date(day, w);

    const [h, m] = hour.split(':').map(Number);

    const target = Date.UTC(
        d.getFullYear(),
        d.getMonth(),
        d.getDate(),
        h,
        m
    );

    let result = target;

    for (let i = 0; i < 3; i++) {

        const parts = Object.fromEntries(

            new Intl.DateTimeFormat('en-US', {

                timeZone: config.baseTimeZone,

                year: 'numeric',

                month: 'numeric',

                day: 'numeric',

                hour: 'numeric',

                minute: 'numeric',

                hourCycle: 'h23'

            }).formatToParts(new Date(result))
              .map(p => [p.type, p.value])

        );

        result += target - Date.UTC(

            +parts.year,

            +parts.month - 1,

            +parts.day,

            +parts.hour,

            +parts.minute

        );
    }

    return result;
}

function formatTime(hour, day, w = week) {

    const start = instant(hour, day, w);

    const formatter = new Intl.DateTimeFormat(

        L === 'en' ? 'en-US' : 'es',

        {

            timeZone: zone,

            hour: 'numeric',

            minute: '2-digit',

            hourCycle: 'h23'

        }

    );

    return formatter.format(new Date(start))
        + ' – ' +
        formatter.format(new Date(start + 3600000));
}

function sessionKey(mode, day, w, index) {

    return [mode, day, w, index].join('-');
}

function availability(mode, day, w, index) {

    const initial = mode === 'private'

        ? ((index + day + w) % 5 === 1 ? 1 : 0)

        : [0, 1, 3, 5, 0][(index + day + w) % 5];

    return initial + records.filter(record =>

        record.key === sessionKey(
            mode, day, w, index
        )

        && record.status === 'confirmed'

    ).length;
}

function summary(item) {

    if (!item) return '';

    const dayLabel = new Intl.DateTimeFormat(L, {

        timeZone: zone,

        weekday: 'long',

        month: 'long',

        day: 'numeric'

    }).format(

        new Date(
            instant(item.hour, item.day, item.week)
        )

    );

    const language = item.subject === 2
        && item.mode === 'group'

        ? ' · ' + (

            item.day % 2 === 0

                ? t('English', 'Inglés')

                : t('Spanish', 'Español')

        )

        : '';

    return subjects()[item.subject]

        + language

        + ' · '

        + dayLabel

        + ' · '

        + formatTime(
            item.hour,
            item.day,
            item.week
        );
}

/* ========================================
   GENERAL HELPERS
======================================== */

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

function button(action, label, style = 'light') {

    return `

        <button
            type="button"
            class="${style}"
            data-action="${action}"
        >
            ${label}
        </button>

    `;
}

function money(amount) {

    return new Intl.NumberFormat('en-US', {

        style: 'currency',

        currency: 'USD'

    }).format(amount);
}

function scrollToSection(id) {

    document.getElementById(id)?.scrollIntoView({

        behavior: motion.matches ? 'instant' : 'smooth',

        block: 'start'

    });
}

function resetEnrollment() {

    step = 'calendar';

    selected = null;

    booking = null;

    moving = false;

    message = '';

    wait = null;

    accepted = false;
}

function beginEnrollment(subject = null, mode = null) {

    resetEnrollment();

    week = 1;

    render();

    scrollToSection('book');

    if (subject !== null || mode !== null) {

        message = subject !== null

            ? t(
                'Choose an available session for ',
                'Elige una sesión disponible de '
            ) + subjects()[subject] + '.'

            : t(
                'Private classes are available on Fridays and Saturdays.',
                'Las clases privadas están disponibles los viernes y sábados.'
            );

        render();
    }
}

/* ========================================
   YOUTUBE VIDEOS
======================================== */

function youtubePlayer(id, title, language) {

    const valid = /^[A-Za-z0-9_-]+$/.test(id);

    return `

        <div class="program-video">

            <div class="video-title">
                ${title}
            </div>

            <div class="video-language">
                ${language}
            </div>

            <div class="video-frame">

                ${valid ? `

                    <iframe
                        src="https://www.youtube-nocookie.com/embed/videoseries?list=${id}"
                        title="${title}"
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture; fullscreen"
                        allowfullscreen>
                    </iframe>

                ` : `

                    <div class="video-placeholder">

                        <svg
                            viewBox="0 0 68 48"
                            width="54"
                            height="38"
                            aria-hidden="true">

                            <rect
                                width="68"
                                height="48"
                                rx="11"
                                fill="#ff0000"
                            />

                            <path
                                d="M27 13 L45 24 L27 35 Z"
                                fill="#ffffff"
                            />

                        </svg>

                        <span>
                            ${t(
                                'Videos coming soon',
                                'Videos próximamente'
                            )}
                        </span>

                    </div>

                `}

            </div>

        </div>

    `;
}

/* ========================================
   PROGRAM CARDS
======================================== */

function programCards() {

    const programs = [

        {

            style: 'spanish',

            greeting: '¡Hola!',

            title: subjects()[0],

            description: t(

                'Build confidence speaking Spanish through practical conversations and real-life situations.',

                'Desarrolla confianza al hablar español mediante conversaciones prácticas y situaciones reales.'

            ),

            video: youtubePlayer(

                config.playlists.spanish,

                'Learn Spanish',

                'Videos in English'

            )

        },

        {

            style: 'english',

            greeting: 'Hello!',

            title: subjects()[1],

            description: t(

                'Improve your English communication skills for work, travel, and everyday life.',

                'Mejora tu comunicación en inglés para el trabajo, los viajes y la vida cotidiana.'

            ),

            video: youtubePlayer(

                config.playlists.english,

                'Aprende Inglés',

                'Videos en español'

            )

        },

        {

            style: 'finance',

            greeting: '↗ %',

            title: subjects()[2],

            description: t(

                'Understand money, budgeting, saving, and essential financial concepts for a more confident future.',

                'Comprende el dinero, los presupuestos, el ahorro y los conceptos financieros esenciales para un futuro con mayor confianza.'

            ),

            video: youtubePlayer(

                L === 'en'

                    ? config.playlists.financeEnglish

                    : config.playlists.financeSpanish,

                t(
                    'Financial Education',
                    'Educación Financiera'
                ),

                t(
                    'Videos in English',
                    'Videos en español'
                )

            )

        }

    ];

    return programs.map((program, index) => `

        <article
            class="course ${program.style}"
            data-reveal="course-${index}"
            style="--delay:${index * 140}ms"
        >

            <div class="greeting">

                ${program.greeting}

            </div>

            <div class="course-tag">

                ${t('LEARN WITH US', 'APRENDE CON NOSOTROS')}

            </div>

            <h3>${program.title}</h3>

            <p>${program.description}</p>

            ${program.video}

            <div class="course-price">

                <strong>
                    ${money(config.groupPrice)}
                </strong>

                <span>
                    / ${t('class', 'clase')}
                </span>

            </div>

            <button
                type="button"
                data-course="${index}"
            >

                ${t('Explore classes', 'Explorar clases')}

                <span>→</span>

            </button>

        </article>

    `).join('');
}

/* ========================================
   WEEKLY CALENDAR
======================================== */

function calendar() {

    const zones = [...new Set([

        zone,

        'America/Denver',

        'America/New_York',

        'America/Chicago',

        'America/Los_Angeles',

        'America/Mexico_City',

        'America/Tegucigalpa',

        'America/Bogota',

        'America/Sao_Paulo',

        'Europe/Madrid',

        'Europe/London',

        'Asia/Tokyo',

        'Australia/Sydney',

        'UTC'

    ])];

    const weekdays = L === 'en'

        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

        : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

    const headers = weekdays.map((label, day) => `

        <div class="week-head">

            ${label}

            <strong>
                ${date(day).getDate()}
            </strong>

        </div>

    `).join('');

    const tiles = times.map((hour, index) =>

        Array.from({length: 7}, (_, day) => {

            if (day === 6) {

                return `

                    <div class="week-closed">

                        ${index === 0

                            ? t('Closed', 'Cerrado')

                            : '—'

                        }

                    </div>

                `;
            }

            const mode = day < 4 ? 'group' : 'private';

            const subject = mode === 'group'

                ? schedule[day][index]

                : null;

            const count = availability(

                mode, day, week, index

            );

            const capacity = mode === 'group'

                ? config.groupCapacity

                : config.privateCapacity;

            const full = count >= capacity;

            const past = instant(hour, day) < Date.now();

            const same = moving && booking

                && booking.key === sessionKey(

                    mode, day, week, index

                );

            const blocked = moving && booking && (

                mode !== booking.mode

                || (

                    mode === 'group'

                    && subject !== booking.subject

                )

            );

            const disabled = full || past || same || blocked;

            const status = disabled

                ? 'unavailable'

                : mode === 'group' && count >= 2

                    ? 'limited'

                    : 'available';

            const active = selected

                && selected.day === day

                && selected.index === index

                && selected.week === week;

            const label = mode === 'private'

                ? t('Private', 'Privada')

                : [

                    t('Spanish', 'Español'),

                    t('English', 'Inglés'),

                    t('Finance', 'Finanzas')

                ][subject];

            return `

                <div class="week-cell">

                    <button

                        type="button"

                        class="slot ${status} ${active ? 'selected' : ''}"

                        data-slot="${index}"

                        data-day="${day}"

                        ${disabled ? 'disabled' : ''}

                    >

                        <b>${formatTime(hour, day)}</b>

                        <small>${label}</small>

                        ${subject === 2 ? `

                            <small>

                                ${day % 2 === 0

                                    ? t('English', 'Inglés')

                                    : t('Spanish', 'Español')

                                }

                            </small>

                        ` : ''}

                    </button>

                    ${full && !past && !blocked
                        && !same && mode === 'group'

                        ? `

                            <button
                                type="button"
                                class="wait"
                                data-wait="${index}"
                                data-day="${day}"
                            >

                                ${t(
                                    'Notify me',
                                    'Avísame'
                                )}

                            </button>

                        `

                        : ''

                    }

                </div>

            `;

        }).join('')

    ).join('');

    const first = date(0).toLocaleDateString(L, {

        month: 'short',

        day: 'numeric'

    });

    const last = date(6).toLocaleDateString(L, {

        month: 'short',

        day: 'numeric',

        year: 'numeric'

    });

    return `

        <div class="eyebrow green">

            ${moving

                ? t('RESCHEDULE YOUR CLASS', 'REPROGRAMA TU CLASE')

                : t('ENROLLMENT', 'INSCRIPCIÓN')

            }

        </div>

        <h2 class="calendar-title">

            ${t('Find your next class', 'Encuentra tu próxima clase')}

        </h2>

        <label for="zone">

            ${t('Your time zone', 'Tu zona horaria')}

        </label>

        <select id="zone">

            ${zones.map(z => `

                <option
                    value="${escapeHTML(z)}"
                    ${z === zone ? 'selected' : ''}
                >

                    ${escapeHTML(z)}

                </option>

            `).join('')}

        </select>

        <div class="calendar-toolbar">

            <button
                type="button"
                class="calendar-arrow"
                data-action="previous"
                aria-label="${t('Previous week', 'Semana anterior')}"
                ${week === 0 ? 'disabled' : ''}
            >

                ‹

            </button>

            <strong>${first} — ${last}</strong>

            <button
                type="button"
                class="calendar-arrow"
                data-action="next"
                aria-label="${t('Next week', 'Semana siguiente')}"
            >

                ›

            </button>

        </div>

        <div
            class="calendar-reveal"
            data-reveal="calendar"
        >

            <div class="week-scroll">

                <div class="week-grid">

                    ${headers}

                    ${tiles}

                </div>

            </div>

            <div
                class="calendar-roll"
                aria-hidden="true"
            ></div>

        </div>

        <div class="calendar-legend">

            <span>
                <i class="legend-dot available"></i>
                ${t('Available', 'Disponible')}
            </span>

            <span>
                <i class="legend-dot limited"></i>
                ${t('Limited', 'Limitada')}
            </span>

            <span>
                <i class="legend-dot unavailable"></i>
                ${t('Unavailable', 'No disponible')}
            </span>

        </div>

        ${selected && selected.mode === 'private' && !moving

            ? `

                <label for="private-subject">

                    ${t('Select your subject', 'Selecciona tu materia')}

                </label>

                <select id="private-subject">

                    <option value="">

                        ${t('Choose a subject', 'Elige una materia')}

                    </option>

                    ${subjects().map((name, index) => `

                        <option

                            value="${index}"

                            ${selected.subject === index ? 'selected' : ''}

                        >

                            ${name}

                        </option>

                    `).join('')}

                </select>

            `

            : ''

        }

        ${selected && selected.subject !== null

            ? `

                <div class="notice selected-summary">

                    <strong>${summary(selected)}</strong>

                    <p>${money(selected.price)}</p>

                </div>

            `

            : ''

        }

        ${message

            ? `<div class="notice">${escapeHTML(message)}</div>`

            : ''

        }

        ${wait ? `

            <div class="notice">

                <strong>${summary(wait)}</strong>

                <p>

                    ${t(

                        'Enter your email to request a notification if a spot becomes available.',

                        'Ingresa tu correo para solicitar una notificación si se libera un cupo.'

                    )}

                </p>

                <label for="wait-email">Email</label>

                <input
                    id="wait-email"
                    type="email"
                    placeholder="student@example.com"
                >

                ${button(

                    'send-wait',

                    t('Request notification', 'Solicitar aviso'),

                    'light full'

                )}

            </div>

        ` : ''}

        <button

            type="button"

            class="yellow full"

            data-action="continue"

            ${!selected || selected.subject === null ? 'disabled' : ''}

        >

            ${moving

                ? t('Review rescheduling', 'Revisar cambio')

                : t('Continue to enrollment', 'Continuar inscripción')

            }

            →

        </button>

    `;
}

/* ========================================
   SELECT CALENDAR SESSION
======================================== */

function selectSession(index, day) {

    const mode = day < 4 ? 'group' : 'private';

    selected = {

        index,

        day,

        week,

        mode,

        hour: times[index],

        subject: mode === 'group'

            ? schedule[day][index]

            : moving && booking

                ? booking.subject

                : null,

        price: mode === 'group'

            ? config.groupPrice

            : config.privatePrice,

        key: sessionKey(mode, day, week, index)

    };

    message = '';

    wait = null;

    render();
}

/* ========================================
   CHECKOUT
======================================== */

function checkout() {

    return `

        ${button('back', t('← Calendar', '← Calendario'))}

        <div class="eyebrow green checkout-heading">

            ${t('YOUR NEXT STEP', 'TU SIGUIENTE PASO')}

        </div>

        <h2>

            ${t('Complete enrollment', 'Completa tu inscripción')}

        </h2>

        <div class="notice">

            <strong>${summary(selected)}</strong>

        </div>

        <form id="enrollment-form">

            <label for="student-name">

                ${t('Full name', 'Nombre completo')}

            </label>

            <input

                id="student-name"

                name="name"

                autocomplete="name"

                value="${escapeHTML(studentName)}"

                required

            >

            <label for="student-email">Email</label>

            <input

                id="student-email"

                name="email"

                type="email"

                autocomplete="email"

                value="${escapeHTML(studentEmail)}"

                required

            >

            <label>

                ${t('Payment method', 'Método de pago')}

            </label>

            <div class="tabs">

                ${[

                    ['card', t('Credit card', 'Tarjeta de crédito')],

                    ['ach', 'ACH'],

                    ['zelle', 'Zelle']

                ].map(([key, label]) => `

                    <button

                        type="button"

                        data-payment="${key}"

                        class="${payment === key ? 'active' : ''}"

                    >

                        ${label}

                    </button>

                `).join('')}

            </div>

            <div class="notice">

                ${payment === 'zelle'

                    ? t(

                        'Bank-issued Zelle QR code pending configuration.',

                        'Código QR bancario pendiente de configuración.'

                    )

                    : t(

                        'Stripe secure checkout — demonstration only.',

                        'Pago seguro Stripe — solo demostración.'

                    )

                }

            </div>

            <div class="notice">

                <strong>

                    ${t('Cancellation policy', 'Política de cancelación')}

                </strong>

                <p>

                    ${t(

                        'Cancel more than 24 hours before class for a full refund. Cancellations within 24 hours incur a 50% fee.',

                        'Cancela con más de 24 horas de anticipación para un reembolso completo. Dentro de las 24 horas se aplica un cargo del 50%.'

                    )}

                </p>

            </div>

            <label class="checkbox-label">

                <input

                    type="checkbox"

                    id="policy-agree"

                    ${accepted ? 'checked' : ''}

                    required

                >

                ${t(

                    'I accept the cancellation policy.',

                    'Acepto la política de cancelación.'

                )}

            </label>

            <div class="total-row">

                <strong>Total</strong>

                <strong class="total">

                    ${money(selected.price)}

                </strong>

            </div>

            <div class="error" role="alert">

                ${escapeHTML(message)}

            </div>

            <button
                type="submit"
                class="yellow full"
            >

                ${t(

                    'Simulate payment & enrollment',

                    'Simular pago e inscripción'

                )}

            </button>

            <p class="muted">

                ${t(

                    'Demo only. Use sample details. No money is collected.',

                    'Solo demostración. Usa datos ficticios. No se cobra dinero.'

                )}

            </p>

        </form>

    `;
}

/* ========================================
   BOOKING MANAGEMENT
======================================== */

function bookingView() {

    switch (step) {

        case 'checkout':

            return checkout();

        case 'confirmed':

            return `

                <div class="success" id="celebration">

                    <div class="tick">✓</div>

                    <h2>

                        ${t("You're enrolled!", '¡Ya estás inscrito!')}

                    </h2>

                    <p>

                        ${t(

                            'A new learning adventure begins.',

                            'Comienza una nueva aventura de aprendizaje.'

                        )}

                    </p>

                    <strong>${summary(booking)}</strong>

                </div>

                <div class="notice">

                    ${t(

                        'Your demo reservation is confirmed. No payment has been collected.',

                        'Tu reserva de demostración está confirmada. No se ha realizado ningún cobro.'

                    )}

                </div>

                ${button(

                    'manage',

                    t('Manage my booking', 'Gestionar mi reserva'),

                    'yellow full'

                )}

                ${button(

                    'enroll',

                    t('Enroll in another class', 'Inscribirme en otra clase'),

                    'light full'

                )}

            `;

        case 'manage':

            return `

                <h2>${t('My bookings', 'Mis reservas')}</h2>

                ${records.length

                    ? records.map((record, index) => `

                        <div class="notice booking-record">

                            <strong>${summary(record)}</strong>

                            <p>

                                ${money(record.price)}

                                ·

                                ${record.status === 'confirmed'

                                    ? t('Confirmed', 'Confirmada')

                                    : t('Cancelled', 'Cancelada')

                                }

                            </p>

                            ${record.status === 'confirmed'

                                ? `

                                    <div class="tabs">

                                        <button

                                            type="button"

                                            data-move="${index}"

                                        >

                                            ${t('Reschedule', 'Reprogramar')}

                                        </button>

                                        <button

                                            type="button"

                                            class="danger"

                                            data-cancel="${index}"

                                        >

                                            ${t('Cancel', 'Cancelar')}

                                        </button>

                                    </div>

                                `

                                : `

                                    <p>

                                        ${t('Refund', 'Reembolso')}:

                                        ${money(record.refund || 0)}

                                    </p>

                                `

                            }

                        </div>

                    `).join('')

                    : `

                        <p>

                            ${t(

                                'No demo reservations yet.',

                                'No hay reservas de demostración.'

                            )}

                        </p>

                    `

                }

                ${button(

                    'enroll',

                    t('Find a class', 'Buscar una clase'),

                    'yellow full'

                )}

            `;

        case 'move':

            return `

                <h2>

                    ${t('Review new session', 'Revisar nueva sesión')}

                </h2>

                <div class="notice">

                    <strong>

                        ${t('Original session', 'Sesión original')}

                    </strong>

                    <p>${summary(booking)}</p>

                </div>

                <div class="notice">

                    <strong>

                        ${t('New session', 'Nueva sesión')}

                    </strong>

                    <p>${summary(selected)}</p>

                </div>

                <p class="muted">

                    ${t(

                        'Demo rescheduling has no fee.',

                        'La reprogramación de prueba no aplica cargos.'

                    )}

                </p>

                ${button(

                    'confirm-move',

                    t('Confirm rescheduling', 'Confirmar cambio'),

                    'yellow full'

                )}

                ${button(

                    'manage',

                    t('Keep original booking', 'Mantener reserva original'),

                    'light full'

                )}

            `;

        case 'moved':

            return `

                <div class="success">

                    <div class="tick">✓</div>

                    <h2>

                        ${t('Successfully rescheduled!', '¡Cambio confirmado!')}

                    </h2>

                    <p>${summary(booking)}</p>

                </div>

                ${button(

                    'manage',

                    t('Manage my booking', 'Gestionar mi reserva'),

                    'yellow full'

                )}

            `;

        case 'cancel':

            return `

                <h2>

                    ${t('Cancel your reservation', 'Cancelar tu reserva')}

                </h2>

                <p>${summary(booking)}</p>

                <div class="notice">

                    <p>

                        ${t('Cancellation fee', 'Cargo por cancelación')}:

                        ${money(booking.fee)}

                    </p>

                    <strong>

                        ${t('Refund', 'Reembolso')}:

                        ${money(booking.price - booking.fee)}

                    </strong>

                </div>

                ${button(

                    'confirm-cancel',

                    t('Confirm cancellation', 'Confirmar cancelación'),

                    'danger full'

                )}

                ${button(

                    'manage',

                    t('Keep my reservation', 'Mantener mi reserva'),

                    'light full'

                )}

            `;

        default:

            return calendar();
    }
}

/* ========================================
   COMPLETE WEBSITE RENDER
======================================== */

function render() {

    document.documentElement.lang = L;

    r.innerHTML = `

        <header class="site-header">

            <a class="logo" href="#top">

                <span class="logo-mark">H.</span>

                <span>

                    Hablemos Otro Idioma

                    <small>LEARN · CONNECT · GROW</small>

                </span>

            </a>

            <nav class="navigation">

                ${button(

                    'programs',

                    t('Programs', 'Programas')

                )}

                ${button(

                    'manage',

                    t('My bookings', 'Mis reservas')

                )}

                ${button(

                    'language',

                    L === 'en' ? 'ES' : 'EN'

                )}

                ${button(

                    'enroll',

                    t('Enroll now', 'Inscríbete'),

                    'dark'

                )}

            </nav>

        </header>

        <main id="top">

            <section class="hero">

                <div class="hero-content">

                    <div class="eyebrow hero-label">

                        ${t(

                            'YOUR LEARNING JOURNEY STARTS HERE',

                            'TU CAMINO DE APRENDIZAJE COMIENZA AQUÍ'

                        )}

                    </div>

                    <h1>

                        ${t(

                            'Learn something new.',

                            'Aprende algo nuevo.'

                        )}

                        <span>

                            ${t(

                                'Open new doors.',

                                'Abre nuevas puertas.'

                            )}

                        </span>

                    </h1>

                    <p>

                        ${t(

                            'Discover conversational Spanish, English, and financial education through practical, interactive online classes designed for real life.',

                            'Descubre el español conversacional, el inglés y la educación financiera mediante clases prácticas e interactivas diseñadas para la vida real.'

                        )}

                    </p>

                    <div class="hero-actions">

                        ${button(

                            'programs',

                            t('Explore programs', 'Explorar programas') + ' →',

                            'yellow'

                        )}

                        ${button(

                            'enroll',

                            t('View schedule', 'Ver horarios'),

                            'outline'

                        )}

                    </div>

                </div>

                <div class="art" aria-hidden="true">

                    <div class="art-circle"></div>

                    <div class="art-ring"></div>

                    <div class="bubble spanish">

                        ¡Hola!

                        <small>ES</small>

                    </div>

                    <div class="bubble english">

                        Hello!

                        <small>EN</small>

                    </div>

                    <div class="bubble finance">

                        ${t('Financial confidence', 'Confianza financiera')}

                        <span>↗</span>

                    </div>

                    <div class="art-caption">

                        ${t('A world of possibilities', 'Un mundo de posibilidades')}

                    </div>

                </div>

            </section>

            <section class="metrics">

                <div>

                    <b>3</b>

                    <small>${t('Learning programs', 'Programas educativos')}</small>

                </div>

                <div>

                    <b>5</b>

                    <small>${t('Maximum group size', 'Máximo por grupo')}</small>

                </div>

                <div>

                    <b>100%</b>

                    <small>${t('Online learning', 'Aprendizaje en línea')}</small>

                </div>

            </section>

            <section class="section" id="program-section">

                <div class="eyebrow green">

                    ${t('FIND YOUR PATH', 'ENCUENTRA TU CAMINO')}

                </div>

                <h2 class="section-title">

                    ${t(

                        'What would you like to learn?',

                        '¿Qué te gustaría aprender?'

                    )}

                </h2>

                <p class="section-description">

                    ${t(

                        'Choose the program that matches your goals and take the next step with confidence.',

                        'Elige el programa que se adapte a tus metas y da el siguiente paso con confianza.'

                    )}

                </p>

                <div class="cards">

                    ${programCards()}

                </div>

            </section>

            <section class="section private-section">

                <div class="private-panel">

                    <div>

                        <div class="eyebrow">

                            ${t('PERSONALIZED LEARNING', 'APRENDIZAJE PERSONALIZADO')}

                        </div>

                        <h2>

                            ${t(

                                'Prefer learning one-on-one?',

                                '¿Prefieres aprender individualmente?'

                            )}

                        </h2>

                        <p>

                            ${t(

                                'Private classes offer personalized attention and a learning experience focused on your individual goals.',

                                'Las clases privadas ofrecen atención personalizada y una experiencia enfocada en tus objetivos individuales.'

                            )}

                        </p>

                    </div>

                    <div class="private-action">

                        <strong>${money(config.privatePrice)}</strong>

                        <small>${t('Per private class', 'Por clase privada')}</small>

                        ${button(

                            'private',

                            t('Book a private class', 'Reserva una clase privada'),

                            'yellow'

                        )}

                    </div>

                </div>

            </section>

            <section class="section booking" id="book">

                <div class="eyebrow green">

                    ${t('MAKE TIME FOR YOUR FUTURE', 'DEDICA TIEMPO A TU FUTURO')}

                </div>

                <h2 class="section-title">

                    ${t('Your learning schedule', 'Tu horario de aprendizaje')}

                </h2>

                <p class="section-description">

                    ${t(

                        'Explore available sessions and choose the time that works best for you.',

                        'Explora las sesiones disponibles y elige el horario que mejor se adapte a ti.'

                    )}

                </p>

                <div class="panel booking-panel">

                    ${bookingView()}

                </div>

            </section>

            <section class="section instructor-section">

                <div class="eyebrow green">

                    ${t('OUR APPROACH', 'NUESTRO ENFOQUE')}

                </div>

                <h2 class="section-title">

                    ${t(

                        'Learning that goes beyond the classroom.',

                        'Aprendizaje que va más allá del aula.'

                    )}

                </h2>

                <p class="section-description">

                    ${t(

                        'We believe learning should be practical, accessible, engaging, and connected to your everyday life.',

                        'Creemos que el aprendizaje debe ser práctico, accesible, dinámico y conectado con tu vida cotidiana.'

                    )}

                </p>

                <div class="benefits">

                    <article>

                        <span>01</span>

                        <h3>

                            ${t('Practical learning', 'Aprendizaje práctico')}

                        </h3>

                        <p>

                            ${t(

                                'Develop skills you can apply in real-world situations.',

                                'Desarrolla habilidades que puedas aplicar en situaciones reales.'

                            )}

                        </p>

                    </article>

                    <article>

                        <span>02</span>

                        <h3>

                            ${t('Small groups', 'Grupos pequeños')}

                        </h3>

                        <p>

                            ${t(

                                'Enjoy more opportunities to participate and practice.',

                                'Disfruta de más oportunidades para participar y practicar.'

                            )}

                        </p>

                    </article>

                    <article>

                        <span>03</span>

                        <h3>

                            ${t('Flexible learning', 'Aprendizaje flexible')}

                        </h3>

                        <p>

                            ${t(

                                'Choose online sessions that fit your schedule.',

                                'Elige sesiones en línea que se adapten a tu horario.'

                            )}

                        </p>

                    </article>

                </div>

            </section>

        </main>

        <footer>

            <div class="footer-content">

                <div>

                    <h3>Hablemos Otro Idioma LLC</h3>

                    <p>

                        ${t(

                            'Learn. Connect. Grow.',

                            'Aprende. Conecta. Crece.'

                        )}

                    </p>

                </div>

                <div class="social-links">

                    ${config.linkedin ? `

                        <a
                            href="${escapeHTML(config.linkedin)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="social-icon linkedin-icon"
                            aria-label="LinkedIn"
                        >

                            in

                        </a>

                    ` : ''}

                    ${config.substack ? `

                        <a
                            href="${escapeHTML(config.substack)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="social-icon substack-icon"
                            aria-label="Substack"
                        >

                            ≡

                        </a>

                    ` : ''}

                </div>

            </div>

            <div class="footer-bottom">

                © ${new Date().getFullYear()}

                Hablemos Otro Idioma LLC.

                ${t('All rights reserved.', 'Todos los derechos reservados.')}

            </div>

        </footer>

        <div class="sticky">

            ${button(

                'enroll',

                t('Start learning today →', 'Comienza a aprender hoy →'),

                'yellow'

            )}

        </div>

    `;

    initializeAnimations();
}

/* ========================================
   SCROLL-TRIGGERED ANIMATION ENGINE
======================================== */

function showElement(element, immediate = false) {

    if (!element) return;

    const key = element.dataset.reveal;

    revealed.add(key);

    observer?.unobserve(element);

    element.classList.remove('reveal-pending');

    if (immediate || motion.matches) {

        element.classList.remove('reveal-playing');

        return;
    }

    element.classList.add('reveal-playing');

    const finish = event => {

        if (event.target !== element) return;

        element.classList.remove('reveal-playing');

        element.removeEventListener(

            'animationend',

            finish

        );
    };

    element.addEventListener(

        'animationend',

        finish

    );

    setTimeout(() => {

        element.classList.remove('reveal-playing');

    }, 2400);
}

function initializeAnimations() {

    observer?.disconnect();

    const elements = r.querySelectorAll('[data-reveal]');

    if (

        motion.matches

        || !('IntersectionObserver' in window)

    ) {

        elements.forEach(element => {

            showElement(element, true);

        });

        return;
    }

    observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (

                    entry.isIntersecting

                    && entry.target.isConnected

                ) {

                    showElement(entry.target);

                }

            });

        },

        {

            root: null,

            threshold: 0.08,

            rootMargin: '0px 0px -20px 0px'

        }

    );

    elements.forEach(element => {

        if (revealed.has(element.dataset.reveal)) {

            showElement(element, true);

        } else {

            element.classList.add('reveal-pending');

            observer.observe(element);

        }

    ));
}

/* ========================================
   AUTOMATIC CONFETTI
======================================== */

function celebrate() {

    if (motion.matches) return;

    const box = document.getElementById('celebration');

    if (!box) return;

    const layer = document.createElement('div');

    layer.className = 'confetti';

    layer.setAttribute('aria-hidden', 'true');

    box.appendChild(layer);

    const colors = [

        '#ffdb32',

        '#50ef9b',

        '#ff3876',

        '#5794ff',

        '#ff7518',

        '#c9b5ff',

        '#ffffff'

    ];

    const width = box.clientWidth;

    const height = box.clientHeight;

    for (let i = 0; i < 120; i++) {

        const particle = document.createElement('span');

        particle.className = 'particle';

        const size = 5 + Math.random() * 9;

        const side = i % 2 === 0 ? 1 : -1;

        const x = side === 1 ? 0 : width;

        const y = height * .8;

        const dx = side * width * (

            .15 + Math.random() * .8

        );

        const rise = height * (

            .6 + Math.random() * .8

        );

        Object.assign(particle.style, {

            width: `${size}px`,

            height: `${size * 1.4}px`,

            background: colors[i % colors.length],

            borderRadius: i % 4 === 0 ? '50%' : '2px'

        });

        layer.appendChild(particle);

        if (typeof particle.animate === 'function') {

            particle.animate([

                {

                    transform: `translate(${x}px, ${y}px)`,

                    opacity: 1

                },

                {

                    transform: `translate(${x + dx * .5}px, ${y - rise}px) rotate(360deg)`,

                    opacity: 1,

                    offset: .35

                },

                {

                    transform: `translate(${x + dx}px, ${height + 30}px) rotate(900deg)`,

                    opacity: 0

                }

            ], {

                duration: 2200 + Math.random() * 1400,

                delay: Math.random() * 400,

                fill: 'both',

                easing: 'linear'

            });

        }

    }

    setTimeout(() => layer.remove(), 4200);
}

/* ========================================
   CLICK EVENTS
======================================== */

r.addEventListener('click', event => {

    const target = event.target.closest('button');

    if (!target || target.disabled) return;

    if (target.hasAttribute('data-course')) {

        beginEnrollment(+target.dataset.course);

        return;
    }

    if (target.hasAttribute('data-slot')) {

        selectSession(

            +target.dataset.slot,

            +target.dataset.day

        );

        return;
    }

    if (target.hasAttribute('data-payment')) {

        payment = target.dataset.payment;

        render();

        return;
    }

    if (target.hasAttribute('data-wait')) {

        const index = +target.dataset.wait;

        const day = +target.dataset.day;

        wait = {

            index,

            day,

            week,

            hour: times[index],

            subject: schedule[day][index],

            mode: 'group'

        };

        message = '';

        render();

        return;
    }

    if (target.hasAttribute('data-move')) {

        booking = records[+target.dataset.move];

        if (!booking || booking.status !== 'confirmed') {

            return;
        }

        moving = true;

        selected = null;

        week = booking.week;

        step = 'calendar';

        render();

        scrollToSection('book');

        return;
    }

    if (target.hasAttribute('data-cancel')) {

        booking = records[+target.dataset.cancel];

        if (!booking || booking.status !== 'confirmed') {

            return;
        }

        const remaining = instant(

            booking.hour,

            booking.day,

            booking.week

        ) - Date.now();

        booking.fee = remaining > 86400000

            ? 0

            : booking.price * .5;

        step = 'cancel';

        render();

        scrollToSection('book');

        return;
    }

    switch (target.dataset.action) {

        case 'language':

            L = L === 'en' ? 'es' : 'en';

            render();

            break;

        case 'programs':

            scrollToSection('program-section');

            break;

        case 'enroll':

            beginEnrollment();

            break;

        case 'private':

            beginEnrollment(null, 'private');

            break;

        case 'manage':

            moving = false;

            step = 'manage';

            message = '';

            render();

            scrollToSection('book');

            break;

        case 'previous':

            week = Math.max(0, week - 1);

            selected = null;

            wait = null;

            render();

            break;

        case 'next':

            week++;

            selected = null;

            wait = null;

            render();

            break;

        case 'continue':

            if (!selected || selected.subject === null) {

                return;
            }

            step = moving ? 'move' : 'checkout';

            message = '';

            render();

            scrollToSection('book');

            break;

        case 'back':

            step = 'calendar';

            message = '';

            render();

            break;

        case 'send-wait': {

            const input = document.getElementById('wait-email');

            if (!input || !input.value || !input.checkValidity()) {

                input?.reportValidity();

                if (input && !input.value) {

                    input.focus();

                }

                return;
            }

            wait = null;

            message = t(

                'Demo notification request received. No email will be sent.',

                'Solicitud de demostración recibida. No se enviará ningún correo.'

            );

            render();

            break;
        }

        case 'confirm-move':

            if (!booking || !selected) return;

            Object.assign(booking, selected);

            moving = false;

            selected = null;

            step = 'moved';

            render();

            scrollToSection('book');

            break;

        case 'confirm-cancel':

            if (!booking) return;

            booking.status = 'cancelled';

            booking.refund = booking.price - booking.fee;

            step = 'manage';

            render();

            scrollToSection('book');

            break;
    }
});

/* ========================================
   INPUT EVENTS
======================================== */

r.addEventListener('input', event => {

    switch (event.target.id) {

        case 'student-name':

            studentName = event.target.value;

            break;

        case 'student-email':

            studentEmail = event.target.value;

            break;

        case 'policy-agree':

            accepted = event.target.checked;

            break;
    }
});

r.addEventListener('change', event => {

    switch (event.target.id) {

        case 'zone':

            zone = event.target.value;

            render();

            break;

        case 'private-subject':

            if (!selected) return;

            selected.subject = event.target.value === ''

                ? null

                : +event.target.value;

            render();

            break;

        case 'policy-agree':

            accepted = event.target.checked;

            break;
    }
});

/* ========================================
   ENROLLMENT FORM
======================================== */

r.addEventListener('submit', event => {

    if (event.target.id !== 'enrollment-form') return;

    event.preventDefault();

    if (!selected) return;

    if (!studentName.trim()) {

        message = t(

            'Please enter your full name.',

            'Por favor, ingresa tu nombre completo.'

        );

        render();

        return;
    }

    if (!accepted) {

        message = t(

            'Please accept the cancellation policy.',

            'Acepta la política de cancelación.'

        );

        render();

        return;
    }

    const capacity = selected.mode === 'group'

        ? config.groupCapacity

        : config.privateCapacity;

    if (

        availability(

            selected.mode,

            selected.day,

            selected.week,

            selected.index

        ) >= capacity

        || instant(

            selected.hour,

            selected.day,

            selected.week

        ) < Date.now()

    ) {

        step = 'calendar';

        selected = null;

        message = t(

            'This session is no longer available.',

            'Esta sesión ya no está disponible.'

        );

        render();

        return;
    }

    booking = {

        ...selected,

        name: studentName.trim(),

        email: studentEmail.trim(),

        payment,

        status: 'confirmed'

    };

    records.push(booking);

    step = 'confirmed';

    message = '';

    render();

    scrollToSection('celebration');

    celebrate();
});

/* ========================================
   KEYBOARD ACCESSIBILITY
======================================== */

r.addEventListener('focusin', event => {

    const element = event.target.closest(

        '.reveal-pending, .reveal-playing'

    );

    if (element) {

        showElement(element, true);

    }
});

/* ========================================
   REDUCED MOTION SUPPORT
======================================== */

function updateMotionPreference() {

    if (motion.matches) {

        observer?.disconnect();

        r.querySelectorAll('[data-reveal]')

            .forEach(element => {

                showElement(element, true);

            });

    } else {

        initializeAnimations();

    }
}

if (typeof motion.addEventListener === 'function') {

    motion.addEventListener(

        'change',

        updateMotionPreference

    );

} else if (typeof motion.addListener === 'function') {

    motion.addListener(updateMotionPreference);

}

/* ========================================
   INITIALIZE WEBSITE
======================================== */

render();
