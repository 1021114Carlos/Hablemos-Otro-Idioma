'use strict';

const r = document.getElementById('hoi10');

let L = 'en',
    mode = 'group',
    subject = 'all',
    day = 0,
    week = 1,
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Denver',
    step = 'calendar',
    sel = null,
    records = [],
    booking = null,
    moving = false,
    method = 'card',
    name = '',
    email = '',
    agree = false,
    msg = '',
    wait = null,
    feedback = false;

const t = (a, b) => L === 'en' ? a : b;

const names = () => [
    t('Conversational Spanish', 'Español conversacional'),
    t('Conversational English', 'Inglés conversacional'),
    t('Financial Education', 'Educación financiera')
];

const gt = ['09:00', '10:30', '12:00', '14:00', '15:30'];
const pt = ['09:00', '10:15', '11:30', '12:45', '14:00'];

const schedule = [
    [0, 1, 0, 1, 2],
    [1, 0, 0, 0, 2],
    [0, 1, 0, 1, 2],
    [1, 0, 0, 0, 2]
];

const anchor = new Date();

anchor.setHours(12, 0, 0, 0);
anchor.setDate(anchor.getDate() - (anchor.getDay() + 6) % 7);

// Calendar and time zone functions

function date(d, w = week) {
    let n = new Date(anchor);
    n.setDate(n.getDate() + 7 * w + d);
    return n;
}

function instant(h, d, w) {
    let n = date(d, w);
    let [a, b] = h.split(':').map(Number);

    let target = Date.UTC(
        n.getFullYear(),
        n.getMonth(),
        n.getDate(),
        a,
        b
    );

    let u = target;

    for (let i = 0; i < 3; i++) {
        let p = Object.fromEntries(
            new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/Denver',
                year: 'numeric',
                month: 'numeric',
                day: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
                hourCycle: 'h23'
            }).formatToParts(new Date(u))
              .map(x => [x.type, x.value])
        );

        u += target - Date.UTC(
            +p.year,
            +p.month - 1,
            +p.day,
            +p.hour,
            +p.minute
        );
    }

    return u;
}

function time(h, d, w = week) {
    let u = instant(h, d, w);

    let f = new Intl.DateTimeFormat(L, {
        timeZone: zone,
        hour: 'numeric',
        minute: '2-digit'
    });

    return f.format(new Date(u)) +
        ' – ' +
        f.format(new Date(u + 3600000));
}

function key(m, d, w, i) {
    return [m, d, w, i].join('-');
}

function count(m, d, w, i) {
    const simulated = m === 'private'
        ? ((i + d + w) % 5 === 1 ? 1 : 0)
        : [0, 1, 3, 5, 0][(i + d + w) % 5];

    return simulated + records.filter(b =>
        b.key === key(m, d, w, i) &&
        b.status === 'confirmed'
    ).length;
}

function summary(b) {
    return names()[b.s] +
        (b.s === 2 && b.mode === 'group'
            ? (b.d % 2 === 0 ? ' · EN' : ' · ES')
            : '') +
        ' · ' +
        new Intl.DateTimeFormat(L, {
            timeZone: zone,
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        }).format(new Date(instant(b.h, b.d, b.w))) +
        ' · ' +
        time(b.h, b.d, b.w);
}

function jump() {
    r.querySelector('#book')?.scrollIntoView({
        block: 'start'
    });
}

function start(s = 'all', m = 'group', scroll = true) {
    subject = String(s);
    mode = m;
    day = m === 'group' ? 0 : 4;
    week = 1;
    step = 'calendar';
    sel = null;
    moving = false;
    msg = '';
    wait = null;

    render();

    if (scroll) jump();
}

// Dynamic confetti for all enrollment types

function celebrate() {
    const box = r.querySelector('#celebration');

    if (!box) return;

    box.scrollIntoView({ block: 'center' });

    box.querySelectorAll('.confetti')
        .forEach(x => x.remove());

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const layer = document.createElement('div');

    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');

    box.appendChild(layer);

    const w = box.clientWidth;
    const h = box.clientHeight;

    const colors = [
        '#ffdb32',
        '#50ef9b',
        '#ff3876',
        '#5794ff',
        '#ff7518',
        '#c9b5ff',
        '#ffffff'
    ];

    for (let i = 0; i < 150; i++) {
        const p = document.createElement('span');

        p.className = 'particle';

        const size = 6 + Math.random() * 8;
        const side = i % 2 === 0 ? 1 : -1;
        const x = side === 1 ? 0 : w;
        const y = h * .8;
        const dx = side * (w * .15 + Math.random() * w * .8);
        const rise = h * (.6 + Math.random() * .8);
        const spin = (Math.random() - .5) * 1500;

        p.style.cssText = `
            width: ${size}px;
            height: ${size * 1.4}px;
            background: ${colors[i % 7]};
            border-radius: ${i % 4 === 0 ? '50%' : '1px'};
        `;

        layer.appendChild(p);

        p.animate([
            {
                transform: `translate(${x}px, ${y}px) rotate(0deg)`,
                opacity: 1,
                offset: 0
            },
            {
                transform: `translate(${x + dx * .55}px, ${y - rise}px) rotate(${spin * .4}deg)`,
                opacity: 1,
                offset: .35
            },
            {
                transform: `translate(${x + dx}px, ${h + 30}px) rotate(${spin}deg)`,
                opacity: 0,
                offset: 1
            }
        ], {
            duration: 2400 + Math.random() * 1400,
            delay: Math.random() * 450,
            fill: 'both',
            easing: 'linear'
        });
    }

    setTimeout(() => layer.remove(), 4400);
}

const btn = (a, label, cls = 'light') =>
    `<button class="${cls}" data-a="${a}">${label}</button>`;

// Enrollment calendar

function calendar() {
    const n = names();

    return `
        <div class="eyebrow green">
            ${moving
                ? t('RESCHEDULE YOUR CLASS', 'REPROGRAMA TU CLASE')
                : t('ENROLLMENT', 'INSCRIPCIÓN')}
        </div>

        <div class="tabs">
            ${['group', 'private'].map(m => `
                <button
                    data-mode="${m}"
                    class="${mode === m ? 'active' : ''}"
                    ${moving ? 'disabled' : ''}
                >
                    ${m === 'group'
                        ? t('Group · $20', 'Grupal · $20')
                        : t('Private · $40', 'Privada · $40')}
                </button>
            `).join('')}
        </div>

        <label>${t('Subject', 'Materia')}</label>

        <select id="subject" ${moving ? 'disabled' : ''}>
            <option value="all">
                ${t('All subjects', 'Todas las materias')}
            </option>

            ${n.map((s, i) => `
                <option value="${i}"
                    ${subject === String(i) ? 'selected' : ''}>
                    ${s}
                </option>
            `).join('')}
        </select>

        <label>${t('Your time zone', 'Tu zona horaria')}</label>

        <select id="zone">
            ${[...new Set([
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
            ])].map(z => `
                <option ${z === zone ? 'selected' : ''}>
                    ${z}
                </option>
            `).join('')}
        </select>

        <div class="row" style="margin-top:16px">
            <button class="light" data-a="prev"
                ${week === 0 ? 'disabled' : ''}>‹</button>

            <b>
                ${date(0).toLocaleDateString(L, {
                    month: 'short',
                    day: 'numeric'
                })}
                –
                ${date(5).toLocaleDateString(L, {
                    month: 'short',
                    day: 'numeric'
                })}
            </b>

            ${btn('next', '›')}
        </div>

        <div class="tabs">
            ${(mode === 'group' ? [0, 1, 2, 3] : [4, 5])
                .map(d => `
                    <button data-day="${d}"
                        class="${day === d ? 'active' : ''}">
                        ${date(d).toLocaleDateString(L, {
                            weekday: 'short'
                        })}
                        ${date(d).getDate()}
                    </button>
                `).join('')}
        </div>

        <div class="slots">
            ${(mode === 'group' ? gt : pt).map((h, i) => {

                let s = mode === 'group'
                    ? schedule[day][i]
                    : Number(subject);

                if (
                    mode === 'group' &&
                    subject !== 'all' &&
                    s !== Number(subject)
                ) return '';

                let c = count(mode, day, week, i);
                let full = c >= (mode === 'group' ? 5 : 1);
                let past = instant(h, day, week) < Date.now();

                let same = moving &&
                    booking.key === key(mode, day, week, i);

                return `
                    <div>
                        <button
                            class="slot
                                ${full || past || same
                                    ? 'unavailable'
                                    : mode === 'group' && c >= 2
                                        ? 'limited'
                                        : ''}
                                ${sel && sel.i === i
                                    ? 'selected'
                                    : ''}"
                            data-slot="${i}"
                            ${full || past || same ? 'disabled' : ''}
                        >
                            <b>${time(h, day)}</b>

                            <small>
                                ${mode === 'private'
                                    ? t('Private class', 'Clase privada')
                                    : n[s] + (
                                        s === 2
                                            ? (day % 2 === 0
                                                ? ' · EN'
                                                : ' · ES')
                                            : ''
                                    )}
                            </small>

                            <small>
                                ${past
                                    ? t('Past session', 'Sesión pasada')
                                    : same
                                        ? t('Current booking', 'Reserva actual')
                                        : full
                                            ? t('Fully booked', 'Sin cupos')
                                            : c >= 2
                                                ? t('Limited availability', 'Disponibilidad limitada')
                                                : t('Available', 'Disponible')}
                            </small>
                        </button>

                        ${full && !past && !same && mode === 'group'
                            ? `
                                <button class="light wait"
                                    data-wait="${i}">
                                    ${t(
                                        'Notify me when a spot opens',
                                        'Avísame cuando haya un cupo disponible'
                                    )}
                                </button>
                            `
                            : ''}
                    </div>
                `;
            }).join('') ||
                t('No matching classes today.',
                  'No hay clases disponibles hoy.')}
        </div>

        <div class="muted">
            🟢 ${t('Available', 'Disponible')} ·
            🟡 ${t('Limited', 'Limitada')} ·
            ⚪ ${t('Unavailable', 'No disponible')}
        </div>

        ${msg ? `<div class="notice">${msg}</div>` : ''}

        ${wait ? `
            <div class="notice">
                <b>${summary(wait)}</b>

                <p>
                    ${t(
                        'Enter your email to receive a notification if a spot becomes available in this session.',
                        'Ingresa tu correo electrónico para recibir una notificación si se libera un cupo en esta sesión.'
                    )}
                </p>
            </div>

            <label>Email</label>
            <input id="waitemail" type="email">

            ${btn(
                'sendwait',
                t('Request notification', 'Solicitar aviso'),
                'light full'
            )}
        ` : ''}

        <button
            class="${sel ? 'yellow' : 'light'} full"
            data-a="continue"
            ${sel ? '' : 'disabled'}
        >
            ${moving
                ? t('Review rescheduling', 'Revisar cambio')
                : t('Continue to enrollment', 'Continuar inscripción')}
            →
        </button>
    `;
}

// Checkout

function checkout() {
    return `
        ${btn('back', t('← Calendar', '← Calendario'))}

        <h2 style="margin-top:16px">
            ${t('Complete enrollment', 'Completa tu inscripción')}
        </h2>

        <p><b>${summary(sel)}</b></p>

        <label for="student-name">
            ${t('Full name', 'Nombre completo')}
        </label>

        <input id="student-name"
            placeholder="${t('Sample name', 'Nombre ficticio')}">

        <label for="student-email">Email</label>

        <input id="student-email"
            type="email"
            placeholder="student@example.com">

        <label>${t('Payment method', 'Método de pago')}</label>

        <div class="tabs">
            ${[
                ['card', t('Credit card', 'Tarjeta de crédito')],
                ['ach', 'ACH'],
                ['zelle', 'Zelle']
            ].map(([k, v]) => `
                <button data-pay="${k}"
                    class="${method === k ? 'active' : ''}">
                    ${v}
                </button>
            `).join('')}
        </div>

        <div class="notice">
            ${method === 'zelle'
                ? t(
                    'Bank-issued Zelle QR code pending configuration.',
                    'Código QR bancario pendiente de configuración.'
                )
                : t(
                    'Stripe secure checkout — demonstration only.',
                    'Pago seguro Stripe — solo demostración.'
                )}
        </div>

        <div class="notice">
            <b>${t('Cancellation policy', 'Política de cancelación')}</b>
            <br>

            ${t(
                'Cancel more than 24 hours before class for a full refund. Cancellations within 24 hours incur a 50% fee.',
                'Cancela con más de 24 horas de anticipación para un reembolso completo. Dentro de las 24 horas se aplica un cargo del 50%.'
            )}
        </div>

        <label>
            <input type="checkbox"
                id="policy-agree"
                ${agree ? 'checked' : ''}>

            ${t(
                'I accept the cancellation policy.',
                'Acepto la política de cancelación.'
            )}
        </label>

        <div class="row">
            <b>Total</b>
            <strong class="total">$${sel.price}.00</strong>
        </div>

        <div class="error"
            id="checkout-error"
            role="alert"></div>

        <button type="button"
            class="yellow full"
            id="confirm-enrollment">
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
    `;
}

// Booking management

function bookingView() {
    switch (step) {

        case 'calendar':
            return calendar();

        case 'checkout':
            return checkout();

        case 'confirmed':
            return `
                <div class="success" id="celebration">
                    <div class="tick">✓</div>

                    <h2 style="margin-top:18px;color:#50ef9b;font-size:32px">
                        ${t("You're enrolled!", "¡Ya estás inscrito!")}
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
                        'Your demo reservation is confirmed. The live website will email your class and booking management links.',
                        'Tu reserva de demostración está confirmada. El sitio real enviará los enlaces de clase y gestión por correo.'
                    )}
                </div>

                ${btn(
                    'replay',
                    t('Replay confetti — prototype test',
                      'Repetir confeti — prueba'),
                    'light full'
                )}

                ${btn(
                    'manage',
                    t('Manage my booking', 'Gestionar mi reserva'),
                    'yellow full'
                )}

                ${btn(
                    'enroll',
                    t('Enroll in another class', 'Inscribirme en otra clase'),
                    'light full'
                )}
            `;

        case 'manage':
            return `
                <h2>${t('My bookings', 'Mis reservas')}</h2>

                ${records.length
                    ? records.map((b, i) => `
                        <div class="notice">
                            <b>${summary(b)}</b>
                            <br>

                            $${b.price}.00 ·
                            ${b.status === 'confirmed'
                                ? t('Confirmed', 'Confirmada')
                                : t('Cancelled', 'Cancelada')}

                            ${b.status === 'confirmed'
                                ? `
                                    <div class="tabs">
                                        <button data-move="${i}">
                                            ${t('Reschedule', 'Reprogramar')}
                                        </button>

                                        <button class="danger"
                                            data-cancel="${i}">
                                            ${t('Cancel', 'Cancelar')}
                                        </button>
                                    </div>
                                `
                                : `
                                    <br>
                                    ${t('Refund', 'Reembolso')}:
                                    $${b.refund.toFixed(2)}
                                `}
                        </div>
                    `).join('')
                    : `
                        <p>
                            ${t(
                                'No demo reservations yet.',
                                'No hay reservas de demostración.'
                            )}
                        </p>
                    `}

                ${btn(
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

                <p>${summary(booking)}</p>

                <p>
                    <b>${t('New session', 'Nueva sesión')}</b>
                    <br>
                    ${summary(sel)}
                </p>

                <div class="notice">
                    ${t(
                        'Rescheduling fee policy pending. Demo rescheduling has no fee.',
                        'Política de cargos pendiente. La reprogramación de prueba no aplica cargos.'
                    )}
                </div>

                ${btn(
                    'confirmmove',
                    t('Confirm rescheduling', 'Confirmar cambio'),
                    'yellow full'
                )}

                ${btn(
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
                        ${t(
                            'Successfully rescheduled!',
                            '¡Cambio confirmado!'
                        )}
                    </h2>

                    <p>${summary(booking)}</p>
                </div>

                ${btn(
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
                    ${t('Cancellation fee', 'Cargo por cancelación')}:
                    $${booking.fee.toFixed(2)}

                    <br>

                    <strong>
                        ${t('Refund', 'Reembolso')}:
                        $${(booking.price - booking.fee).toFixed(2)}
                    </strong>
                </div>

                ${btn(
                    'confirmcancel',
                    t('Confirm cancellation', 'Confirmar cancelación'),
                    'danger full'
                )}

                ${btn(
                    'manage',
                    t('Keep my reservation', 'Mantener mi reserva'),
                    'light full'
                )}
            `;
    }
}

// Main website rendering

function render() {

    document.documentElement.lang = L;

    const n = names();

    r.innerHTML = `
        <header>
            <div class="logo">
                Hablemos <span class="green">Otro Idioma</span>
                <small>LLC</small>
            </div>

            <div class="row">
                ${btn('lang', L === 'en' ? 'ES' : 'EN')}

                ${btn(
                    'manage',
                    t('My booking', 'Mi reserva')
                )}

                ${btn(
                    'enroll',
                    t('Enroll now', 'Inscríbete'),
                    'yellow'
                )}
            </div>
        </header>

        <div class="hero">
            <div>
                <div class="eyebrow">
                    ${t('LIVE ONLINE CLASSES', 'CLASES EN VIVO')}
                </div>

                <h1>
                    ${t(
                        'New languages.<br>New possibilities.',
                        'Nuevos idiomas.<br>Nuevas posibilidades.'
                    )}
                </h1>

                <p>
                    ${t(
                        'Speak confidently. Build financial knowledge. Connect with the world.',
                        'Habla con confianza. Desarrolla tus conocimientos financieros. Conecta con el mundo.'
                    )}
                </p>

                ${btn(
                    'enroll',
                    t('Enroll in a class', 'Inscríbete en una clase') + ' →',
                    'yellow'
                )}
            </div>

            <div class="art">
                <div class="bubble">¡Hablemos!</div>
                <div class="bubble english">Let's talk.</div>
                <div class="bubble finance">↗ Money & life.</div>
            </div>
        </div>

        <div class="metrics">
            <div>
                <b>5:1</b>
                <small>${t('Small groups', 'Grupos pequeños')}</small>
            </div>

            <div>
                <b>60 min</b>
                <small>${t('Live classes', 'Clases en vivo')}</small>
            </div>

            <div>
                <b>$20</b>
                <small>${t('Per person', 'Por persona')}</small>
            </div>
        </div>

        <div class="section">
            <h2>
                ${t(
                    'What would you like to learn?',
                    '¿Qué quieres aprender?'
                )}
            </h2>

            <div class="cards">
                ${[
                    t(
                        'Designed for non-Spanish speakers who want to improve their comprehension, communication and conversational skills in Spanish.',
                        'Diseñado para personas que no hablan español y desean mejorar su comprensión, comunicación y habilidades conversacionales en español.'
                    ),
                    t(
                        'Designed for non-English speakers who want to improve their comprehension, communication and conversational skills in English.',
                        'Diseñado para personas que no hablan inglés y desean mejorar su comprensión, comunicación y habilidades conversacionales en inglés.'
                    ),
                    t(
                        'Learn how saving, investing, retirement planning and personal financial strategies work. Develop the knowledge to make informed financial decisions.<br><br>Available in English and Spanish.',
                        'Aprende cómo funcionan el ahorro, las inversiones, la planificación para la jubilación y las estrategias financieras personales. Desarrolla los conocimientos necesarios para tomar decisiones financieras informadas.<br><br>Disponible en inglés y español.'
                    )
                ].map((p, i) => `
                    <div class="course ${['spanish', 'english', 'finance'][i]}">
                        <div class="greeting">
                            ${['¡Hola!', 'Hello!', '↗ %'][i]}
                        </div>

                        <h3>${n[i]}</h3>

                        <p>${p}</p>

                        <button data-course="${i}">
                            ${t('Enroll · $20', 'Inscríbete · $20')} →
                        </button>
                    </div>
                `).join('')}
            </div>

            <p class="muted">
                ${t(
                    'Our goal: help you develop greater confidence in your second language through conversational practice.',
                    'Nuestra meta: ayudarte a desarrollar mayor confianza en tu segundo idioma mediante la práctica conversacional.'
                )}
            </p>
        </div>

        <div class="section private-section">
            <div class="panel row">
                <div>
                    <div class="eyebrow" style="color:#ffdb32">
                        ${t('ONE-ON-ONE', 'CLASES INDIVIDUALES')}
                    </div>

                    <h2 style="margin:10px 0">
                        ${t('Your time. Your pace.', 'Tu tiempo. Tu ritmo.')}
                    </h2>

                    <p>
                        ${t(
                            'Friday & Saturday · $40/hour',
                            'Viernes y sábado · $40/hora'
                        )}
                    </p>
                </div>

                ${btn(
                    'private',
                    t('Book private class', 'Reserva clase privada') + ' →',
                    'yellow'
                )}
            </div>
        </div>

        <div class="section booking" id="book">
            <h2>
                ${t('Find your next class', 'Encuentra tu próxima clase')}
            </h2>

            <div class="panel">
                ${bookingView()}
            </div>
        </div>

        <div class="section">
            <div class="eyebrow green">
                ${t('MEET YOUR INSTRUCTOR', 'CONOCE A TU INSTRUCTOR')}
            </div>

            <h2 style="margin-top:12px">
                ${t(
                    'Learning through connection.',
                    'Aprender conectando.'
                )}
            </h2>

            <p>
                ${t(
                    'Fluent in English and Spanish, with a background in mathematics, data science and finance.',
                    'Fluidez en inglés y español, con formación en matemáticas, ciencia de datos y finanzas.'
                )}
            </p>

            <div class="panel"
                style="line-height:1.9;border-left:5px solid #008b45">

                ${t(
                    'Bachelor of Science in Mathematics',
                    'Licenciatura en Matemáticas'
                )}

                <br>

                ${t(
                    'Data Science Certificate',
                    'Certificado en Ciencia de Datos'
                )}

                <br>

                Securities Industry Essentials (SIE)

                <br>

                Series 65 — Uniform Investment Adviser Law Examination
            </div>

            <p class="muted">
                ${t(
                    'Financial education only. No personalized investment advice.',
                    'Solo educación financiera. No se ofrece asesoría personalizada de inversión.'
                )}
            </p>
        </div>

        <footer>
            <div class="row">
                <div>
                    <strong style="font-size:19px">
                        Hablemos Otro Idioma LLC
                    </strong>

                    <p>
                        ${t('Learn without borders.', 'Aprende sin fronteras.')}
                    </p>
                </div>

                <div class="row">
                    <button class="light"
                        data-a="social"
                        aria-label="LinkedIn">in</button>

                    <button class="light"
                        data-a="social"
                        aria-label="Substack">▤</button>
                </div>
            </div>

            <button
                style="background:transparent;color:#fff;text-decoration:underline;padding-left:0"
                data-a="feedback"
            >
                ${t('Leave feedback', 'Enviar comentarios')}
            </button>

            ${feedback ? `
                <div class="panel">
                    <label>
                        ${t('Your feedback', 'Tus comentarios')}
                    </label>

                    <textarea rows="3"></textarea>

                    ${btn(
                        'sendfeedback',
                        t('Preview submission', 'Simular envío'),
                        'yellow full'
                    )}
                </div>
            ` : ''}

            <p style="font-size:12px">
                © Hablemos Otro Idioma LLC
            </p>
        </footer>

        <div class="sticky">
            ${btn(
                'enroll',
                t('Enroll now', 'Inscríbete ahora') + ' →',
                'yellow'
            )}
        </div>
    `;

    if (step === 'checkout') {

        r.querySelector('#student-name').value = name;
        r.querySelector('#student-email').value = email;

        r.querySelector('#confirm-enrollment').onclick = e => {
            e.stopPropagation();
            confirmEnrollment();
        };
    }
}

// Form validation

function saveFields() {
    if (step === 'checkout') {
        name = r.querySelector('#student-name').value;
        email = r.querySelector('#student-email').value;
        agree = r.querySelector('#policy-agree').checked;
    }
}

function confirmEnrollment() {

    saveFields();

    const err = r.querySelector('#checkout-error');

    if (!name.trim()) {
        err.textContent = t(
            'Please enter your name.',
            'Introduce tu nombre.'
        );
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        err.textContent = t(
            'Please enter a valid email address.',
            'Introduce un correo válido.'
        );
        return;
    }

    if (!agree) {
        err.textContent = t(
            'Please accept the cancellation policy.',
            'Acepta la política de cancelación.'
        );
        return;
    }

    if (
        !sel ||
        count(sel.mode, sel.d, sel.w, sel.i) >=
            (sel.mode === 'group' ? 5 : 1) ||
        instant(sel.h, sel.d, sel.w) < Date.now()
    ) {
        err.textContent = t(
            'Please select an available session.',
            'Selecciona una sesión disponible.'
        );
        return;
    }

    booking = {
        ...sel,
        status: 'confirmed',
        method
    };

    records.push(booking);

    step = 'confirmed';

    render();
    celebrate();
}

// Dropdown events

r.addEventListener('change', e => {

    if (e.target.id === 'subject') {
        subject = e.target.value;
        sel = null;
        msg = '';
        wait = null;
        render();
    }

    if (e.target.id === 'zone') {
        zone = e.target.value;
        render();
    }
});

// Button events

r.addEventListener('click', e => {

    let b = e.target.closest('button');

    if (!b || b.disabled) return;

    let d = b.dataset;
    let a = d.a;

    saveFields();

    if (d.course !== undefined) {
        start(d.course);
        return;
    }

    if (a === 'enroll') {
        start();
        return;
    }

    if (a === 'private') {
        start('all', 'private');
        return;
    }

    if (d.mode) {
        start(subject, d.mode);
        return;
    }

    if (a === 'lang') {
        L = L === 'en' ? 'es' : 'en';
    }

    if (a === 'manage') {
        step = 'manage';
        moving = false;
        render();
        jump();
        return;
    }

    if (a === 'replay') {
        celebrate();
        return;
    }

    if (d.day !== undefined) {
        day = +d.day;
        sel = null;
        msg = '';
        wait = null;
    }

    if (a === 'prev' || a === 'next') {
        week = Math.max(
            0,
            week + (a === 'next' ? 1 : -1)
        );

        sel = null;
        msg = '';
        wait = null;
    }

    if (d.slot !== undefined) {

        let i = +d.slot;

        if (mode === 'private' && subject === 'all') {

            msg = t(
                'Select a subject first.',
                'Selecciona una materia primero.'
            );

        } else {

            sel = {
                i,
                s: mode === 'group'
                    ? schedule[day][i]
                    : +subject,
                h: (mode === 'group' ? gt : pt)[i],
                d: day,
                w: week,
                mode,
                price: mode === 'group' ? 20 : 40,
                key: key(mode, day, week, i)
            };

            msg = '';
            wait = null;
        }
    }

    if (d.wait !== undefined) {

        let i = +d.wait;

        wait = {
            i,
            s: schedule[day][i],
            h: gt[i],
            d: day,
            w: week,
            mode: 'group'
        };

        msg = '';
    }

    if (a === 'sendwait') {

        let f = r.querySelector('#waitemail');

        if (f.value && f.checkValidity()) {

            wait = null;

            msg = t(
                'Notification request simulated for this session. No email was sent.',
                'Solicitud de aviso simulada para esta sesión. No se envió correo.'
            );

        } else {

            msg = t(
                'Enter a valid email.',
                'Introduce un correo válido.'
            );
        }
    }

    if (a === 'continue' && sel) {
        step = moving ? 'move' : 'checkout';
        agree = false;
        msg = '';
    }

    if (a === 'back') {
        step = 'calendar';
    }

    if (d.pay) {
        method = d.pay;
    }

    if (d.move !== undefined) {

        booking = records[+d.move];

        mode = booking.mode;
        subject = String(booking.s);
        day = booking.d;
        week = booking.w;
        sel = null;
        moving = true;
        step = 'calendar';
        msg = '';
    }

    if (a === 'confirmmove') {

        if (
            count(mode, sel.d, sel.w, sel.i) >=
                (mode === 'group' ? 5 : 1) ||
            instant(sel.h, sel.d, sel.w) < Date.now()
        ) {

            step = 'calendar';
            sel = null;

            msg = t(
                'Session unavailable.',
                'Sesión no disponible.'
            );

        } else {

            Object.assign(booking, sel);

            moving = false;
            step = 'moved';
        }
    }

    if (d.cancel !== undefined) {

        booking = records[+d.cancel];

        booking.fee =
            instant(booking.h, booking.d, booking.w) - Date.now()
                <= 86400000
                ? booking.price / 2
                : 0;

        step = 'cancel';
    }

    if (a === 'confirmcancel') {

        booking.status = 'cancelled';
        booking.refund = booking.price - booking.fee;

        step = 'manage';
    }

    if (a === 'social') {

        alert(t(
            'Profile link pending.',
            'Enlace pendiente.'
        ));

        return;
    }

    if (a === 'feedback') {
        feedback = !feedback;
    }

    if (a === 'sendfeedback') {

        feedback = false;

        alert(t(
            'Feedback simulated.',
            'Comentarios simulados.'
        ));
    }

    render();

    if (['continue', 'confirmmove', 'confirmcancel'].includes(a)) {
        jump();
    }
});

// Initialize website

start('all', 'group', false);
