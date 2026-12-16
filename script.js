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


/* ========================================
   CLASS SCHEDULE
======================================== */

const gt = [
    '08:30',
    '10:00',
    '11:30',
    '13:00',
    '14:30',
    '16:00',
    '17:30'
];

const pt = gt;

// 0 = Spanish
// 1 = English
// 2 = Financial Education

const schedule = [
    [1, 0, 1, 0, 1, 0, 2],
    [0, 1, 0, 1, 0, 1, 2],
    [1, 0, 1, 0, 1, 0, 2],
    [0, 1, 0, 1, 0, 1, 2]
];

const anchor = new Date();

anchor.setHours(12, 0, 0, 0);

anchor.setDate(
    anchor.getDate() - (anchor.getDay() + 6) % 7
);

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
            })
            .formatToParts(new Date(u))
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

    let f = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone,
        hour: 'numeric',
        minute: '2-digit',
        hourCycle: 'h23'
    });

    return f.format(new Date(u)).replace(/^0/, '')
        + ' – '
        + f.format(new Date(u + 3600000)).replace(/^0/, '');
}

function key(m, d, w, i) {

    return [m, d, w, i].join('-');
}

function count(m, d, w, i) {

    const initial = m === 'private'
        ? ((i + d + w) % 5 === 1 ? 1 : 0)
        : [0, 1, 3, 5, 0][(i + d + w) % 5];

    return initial + records.filter(
        b => b.key === key(m, d, w, i)
        && b.status === 'confirmed'
    ).length;
}

function summary(b) {

    return names()[b.s]
        + (
            b.s === 2 && b.mode === 'group'
                ? (
                    b.d % 2 === 0
                    ? ' · ' + t('English', 'Inglés')
                    : ' · ' + t('Spanish', 'Español')
                )
                : ''
        )
        + ' · '
        + new Intl.DateTimeFormat(L, {
            timeZone: zone,
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        }).format(new Date(instant(b.h, b.d, b.w)))
        + ' · '
        + time(b.h, b.d, b.w);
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

const btn = (a, label, cls = 'light') =>
    `<button class="${cls}" data-a="${a}">
        ${label}
    </button>`;


/* ========================================
   CONFETTI
======================================== */

function celebrate() {

    const box = r.querySelector('#celebration');

    if (!box) return;

    box.querySelectorAll('.confetti')
        .forEach(x => x.remove());

    box.scrollIntoView({
        block: 'center',
        behavior: 'instant'
    });

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            if (!box.isConnected) return;

            const layer = document.createElement('div');

            layer.className = 'confetti';

            layer.setAttribute('aria-hidden', 'true');

            Object.assign(layer.style, {
                position: 'absolute',
                inset: '0',
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                overflow: 'hidden',
                zIndex: '9999'
            });

            if (getComputedStyle(box).position === 'static') {
                box.style.position = 'relative';
            }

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

                const y = h * 0.8;

                const dx = side * (
                    w * 0.15 + Math.random() * w * 0.8
                );

                const rise = h * (
                    0.6 + Math.random() * 0.8
                );

                const spin = (
                    Math.random() - 0.5
                ) * 1500;

                const duration = 2400 + Math.random() * 1400;

                const delay = Math.random() * 450;

                Object.assign(p.style, {
                    position: 'absolute',
                    display: 'block',
                    left: '0',
                    top: '0',
                    width: `${size}px`,
                    height: `${size * 1.4}px`,
                    background: colors[i % colors.length],
                    borderRadius: i % 4 === 0 ? '50%' : '1px',
                    pointerEvents: 'none',
                    opacity: '0',
                    willChange: 'transform, opacity'
                });

                layer.appendChild(p);

                const frames = [
                    {
                        transform: `translate(${x}px, ${y}px) rotate(0deg)`,
                        opacity: 1,
                        offset: 0
                    },
                    {
                        transform: `translate(${x + dx * 0.55}px, ${y - rise}px) rotate(${spin * 0.4}deg)`,
                        opacity: 1,
                        offset: 0.35
                    },
                    {
                        transform: `translate(${x + dx}px, ${h + 30}px) rotate(${spin}deg)`,
                        opacity: 0,
                        offset: 1
                    }
                ];

                if (typeof p.animate === 'function') {

                    p.animate(frames, {
                        duration: duration,
                        delay: delay,
                        fill: 'both',
                        easing: 'linear'
                    });

                } else {

                    const startTime = performance.now() + delay;

                    function animateParticle(now) {

                        if (!p.isConnected) return;

                        if (now < startTime) {
                            requestAnimationFrame(animateParticle);
                            return;
                        }

                        const progress = Math.min(
                            (now - startTime) / duration,
                            1
                        );

                        let px;
                        let py;
                        let rotation;
                        let opacity;

                        if (progress <= 0.35) {

                            const phase = progress / 0.35;

                            px = x + dx * 0.55 * phase;
                            py = y - rise * phase;
                            rotation = spin * 0.4 * phase;
                            opacity = 1;

                        } else {

                            const phase = (
                                progress - 0.35
                            ) / 0.65;

                            px = x + dx * (
                                0.55 + 0.45 * phase
                            );

                            py = y - rise + (
                                h + 30 - y + rise
                            ) * phase;

                            rotation = spin * (
                                0.4 + 0.6 * phase
                            );

                            opacity = 1 - phase;
                        }

                        p.style.transform =
                            `translate(${px}px, ${py}px) rotate(${rotation}deg)`;

                        p.style.opacity = String(opacity);

                        if (progress < 1) {
                            requestAnimationFrame(animateParticle);
                        }
                    }

                    requestAnimationFrame(animateParticle);
                }
            }

            setTimeout(() => {
                layer.remove();
            }, 4600);

        });

    });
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
        ? ['M', 'T', 'W', 'Th', 'F', 'S', 'Su']
        : ['L', 'M', 'Mi', 'J', 'V', 'S', 'D'];

    const headers = weekdays.map((x, d) => `
        <div class="week-head">
            ${x}
            <small>${date(d).getDate()}</small>
        </div>
    `).join('');

    const tiles = gt.map((h, i) =>
        Array.from({ length: 7 }, (_, d) => {

            if (d === 6) {

                return `
                    <div class="week-closed">
                        ${i === 0 ? t('Closed', 'Cerrado') : '—'}
                    </div>
                `;
            }

            const m = d < 4 ? 'group' : 'private';

            const sub = d < 4
                ? schedule[d][i]
                : null;

            const c = count(m, d, week, i);

            const full = c >= (m === 'group' ? 5 : 1);

            const past = instant(h, d, week) < Date.now();

            const same = moving
                && booking.key === key(m, d, week, i);

            const blocked = moving && (
                m !== booking.mode
                || (m === 'group' && sub !== booking.s)
            );

            const disabled = full || past || same || blocked;

            const label = m === 'private'
                ? t('Private', 'Privada')
                : sub === 0
                    ? t('Spanish', 'Español')
                    : sub === 1
                        ? t('English', 'Inglés')
                        : t('Finance', 'Finanzas');

            const availability = disabled
                ? 'unavailable'
                : m === 'group' && c >= 2
                    ? 'limited'
                    : '';

            const selected = sel
                && sel.d === d
                && sel.i === i
                    ? 'selected'
                    : '';

            return `
                <div class="week-cell">

                    <button
                        class="slot ${availability} ${selected}"
                        data-slot="${i}"
                        data-date="${d}"
                        ${disabled ? 'disabled' : ''}
                    >

                        <b>${time(h, d)}</b>

                        <small>${label}</small>

                        ${
                            sub === 2 && m === 'group'
                                ? `<small>${
                                    d % 2 === 0
                                        ? t('English', 'Inglés')
                                        : t('Spanish', 'Español')
                                }</small>`
                                : ''
                        }

                    </button>

                    ${
                        full && !past && !blocked
                        && !same && m === 'group'
                        ? `
                            <button
                                class="light wait"
                                data-wait="${i}"
                                data-date="${d}"
                            >
                                ${t(
                                    'Notify me when a spot opens',
                                    'Avísame cuando haya un cupo disponible'
                                )}
                            </button>
                        `
                        : ''
                    }

                </div>
            `;

        }).join('')
    ).join('');

    const privateSelection =
        sel && sel.mode === 'private' && !moving
        ? `
            <label>
                ${t('Select your subject', 'Selecciona tu materia')}
            </label>

            <select id="private-subject">

                <option value="all"
                    ${sel.s === null ? 'selected' : ''}>
                    ${t('Choose a subject', 'Elige una materia')}
                </option>

                ${names().map((n, i) => `
                    <option value="${i}"
                        ${sel.s === i ? 'selected' : ''}>
                        ${n}
                    </option>
                `).join('')}

            </select>
        `
        : '';

    const ready = sel && sel.s !== null;

    return `
        <div class="eyebrow green">
            ${moving
                ? t('RESCHEDULE YOUR CLASS', 'REPROGRAMA TU CLASE')
                : t('ENROLLMENT', 'INSCRIPCIÓN')}
        </div>

        <label>
            ${t('Your time zone', 'Tu zona horaria')}
        </label>

        <select id="zone">
            ${zones.map(z => `
                <option ${z === zone ? 'selected' : ''}>
                    ${z}
                </option>
            `).join('')}
        </select>

        <div class="row" style="margin-top:16px">

            <button class="light" data-a="prev"
                ${week === 0 ? 'disabled' : ''}>
                ‹
            </button>

            <b>
                ${date(0).toLocaleDateString(L, {
                    month: 'short',
                    day: 'numeric'
                })}
                –
                ${date(6).toLocaleDateString(L, {
                    month: 'short',
                    day: 'numeric'
                })}
            </b>

            ${btn('next', '›')}

        </div>

        <div class="week-scroll">

            <div class="week-grid">

                ${headers}

                ${tiles}

            </div>

        </div>

        <div class="muted">
            🟢 ${t('Available', 'Disponible')}
            · 🟡 ${t('Limited', 'Limitada')}
            · ⚪ ${t('Unavailable', 'No disponible')}
        </div>

        ${privateSelection}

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
            class="${ready ? 'yellow' : 'light'} full"
            data-a="continue"
            ${ready ? '' : 'disabled'}
        >
            ${moving
                ? t('Review rescheduling', 'Revisar cambio')
                : t('Continue to enrollment', 'Continuar inscripción')}
            →
        </button>
    `;
}


/* ========================================
   ENROLLMENT AND PAYMENT
======================================== */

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

        <input
            id="student-name"
            placeholder="${t('Sample name', 'Nombre ficticio')}"
        >

        <label for="student-email">Email</label>

        <input
            id="student-email"
            type="email"
            placeholder="student@example.com"
        >

        <label>
            ${t('Payment method', 'Método de pago')}
        </label>

        <div class="tabs">
            ${[
                ['card', t('Credit card', 'Tarjeta de crédito')],
                ['ach', 'ACH'],
                ['zelle', 'Zelle']
            ].map(([k, v]) => `
                <button
                    data-pay="${k}"
                    class="${method === k ? 'active' : ''}"
                >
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

            <b>
                ${t('Cancellation policy', 'Política de cancelación')}
            </b>

            <br>

            ${t(
                'Cancel more than 24 hours before class for a full refund. Cancellations within 24 hours incur a 50% fee.',
                'Cancela con más de 24 horas de anticipación para un reembolso completo. Dentro de las 24 horas se aplica un cargo del 50%.'
            )}

        </div>

        <label>

            <input
                type="checkbox"
                id="policy-agree"
                ${agree ? 'checked' : ''}
            >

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
            role="alert">
        </div>

        <button
            type="button"
            class="yellow full"
            id="confirm-enrollment"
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
    `;
}


/* ========================================
   BOOKING MANAGEMENT
======================================== */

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

                    <h2 class="green"
                        style="margin-top:18px;font-size:32px">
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
                    'manage',
                    t('Manage my booking', 'Gestionar mi reserva'),
                    'yellow full'
                )}

                ${btn(
                    'enroll',
                    t('Enroll in another class',
                      'Inscribirme en otra clase'),
                    'light full'
                )}
            `;

        case 'manage':

            return `
                <h2>
                    ${t('My bookings', 'Mis reservas')}
                </h2>

                ${records.length
                    ? records.map((b, i) => `
                        <div class="notice">

                            <b>${summary(b)}</b>

                            <br>

                            $${b.price}.00 · ${
                                b.status === 'confirmed'
                                    ? t('Confirmed', 'Confirmada')
                                    : t('Cancelled', 'Cancelada')
                            }

                            ${b.status === 'confirmed'
                                ? `
                                    <div class="tabs">

                                        <button data-move="${i}">
                                            ${t('Reschedule', 'Reprogramar')}
                                        </button>

                                        <button
                                            class="danger"
                                            data-cancel="${i}"
                                        >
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


/* ========================================
   YOUTUBE PLAYLIST CONFIGURATION
======================================== */

const youtubePlaylists = {
    conversationalSpanish: "",
    conversationalEnglish: "",
    financeEnglish: "",
    financeSpanish: ""
};

function youtubePlayer(playlistId, title, language) {

    const validId = /^[A-Za-z0-9_-]+$/.test(playlistId);

    return `
        <div class="program-video">

            <div class="video-title">
                ${title}
            </div>

            <div class="video-language">
                ${language}
            </div>

            <div class="video-frame">

                ${validId ? `

                    <iframe
                        src="https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}"
                        title="${title}"
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture; fullscreen"
                        allowfullscreen>
                    </iframe>

                ` : `

                    <div class="video-placeholder">

                        <div class="youtube-play-icon">

                            <svg
                                viewBox="0 0 68 48"
                                width="54"
                                height="38"
                                aria-hidden="true"
                            >

                                <rect
                                    width="68"
                                    height="48"
                                    rx="11"
                                    fill="#FF0000"
                                />

                                <path
                                    d="M27 13 L45 24 L27 35 Z"
                                    fill="#FFFFFF"
                                />

                            </svg>

                        </div>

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

function programVideos(i) {

    if (i === 0) {

        return youtubePlayer(
            youtubePlaylists.conversationalSpanish,
            "Learn Spanish",
            "Videos in English"
        );
    }

    if (i === 1) {

        return youtubePlayer(
            youtubePlaylists.conversationalEnglish,
            "Aprende Inglés",
            "Videos en español"
        );
    }

    if (i === 2) {

        return L === "en"
            ? youtubePlayer(
                youtubePlaylists.financeEnglish,
                "Financial Education",
                "Videos in English"
            )
            : youtubePlayer(
                youtubePlaylists.financeSpanish,
                "Educación Financiera",
                "Videos en español"
            );
    }

    return "";
}


/* ========================================
   COMPLETE WEBSITE
======================================== */

function render() {

    document.documentElement.lang = L;

    const n = names();

    const descriptions = [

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

    ];

    r.innerHTML = `

        <header>

            <div class="logo">
                Hablemos
                <span class="green">Otro Idioma</span>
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


        <!-- HERO -->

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
                    t('Enroll in a class', 'Inscríbete en una clase')
                        + ' →',
                    'yellow'
                )}

            </div>

            <div class="art">

                <div class="bubble">¡Hablemos!</div>

                <div class="bubble english">Let's talk.</div>

                <div class="bubble finance">↗ Money & life.</div>

            </div>

        </div>


        <!-- METRICS -->

        <div class="metrics">

            <div>

                <b>5:1</b>

                <small>
                    ${t('Small groups', 'Grupos pequeños')}
                </small>

            </div>

            <div>

                <b>60 min</b>

                <small>
                    ${t('Live classes', 'Clases en vivo')}
                </small>

            </div>

            <div>

                <b>$20</b>

                <small>
                    ${t('Per person', 'Por persona')}
                </small>

            </div>

        </div>


        <!-- PROGRAMS -->

        <div class="section" id="program-section">

            <h2 id="program-heading">
                ${t(
                    'What would you like to learn?',
                    '¿Qué quieres aprender?'
                )}
            </h2>

            <div class="cards">

                ${descriptions.map((p, i) => `

                    <div class="course ${
                        ['spanish', 'english', 'finance'][i]
                    }">

                        <div class="greeting">
                            ${['¡Hola!', 'Hello!', '↗ %'][i]}
                        </div>

                        <h3>${n[i]}</h3>

                        <p>${p}</p>

                        ${programVideos(i)}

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


        <!-- PRIVATE CLASSES -->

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
                    t('Book private class', 'Reserva clase privada')
                        + ' →',
                    'yellow'
                )}

            </div>

        </div>


        <!-- ENROLLMENT -->

        <div class="section booking" id="book">

            <h2>
                ${t('Find your next class', 'Encuentra tu próxima clase')}
            </h2>

            <div class="panel">

                ${bookingView()}

            </div>

        </div>


        <!-- INSTRUCTOR -->

        <div class="section">

            <div class="eyebrow green">
                ${t('MEET YOUR INSTRUCTOR', 'CONOCE A TU INSTRUCTOR')}
            </div>

            <h2 style="margin-top:12px">
                ${t('Learning through connection.', 'Aprender conectando.')}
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
                    'English–Spanish Interpreting — Immigration Justice Campaign',
                    'Interpretación inglés–español — Immigration Justice Campaign'
                )}

                <br>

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

                Securities Industry Essentials - FINRA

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


        <!-- FOOTER -->

        <footer>

            <div class="row">

                <div>

                    <strong style="font-size:19px">
                        Hablemos Otro Idioma LLC
                    </strong>

                    <p>
                        ${t(
                            'Learn without borders.',
                            'Aprende sin fronteras.'
                        )}
                    </p>

                </div>


                <!-- SOCIAL MEDIA LINKS -->

                <div class="row social-links">

                    <!-- LINKEDIN -->

                    <a
                        class="social-icon linkedin-icon"
                        href="https://www.linkedin.com/in/jcarlos-diaznm"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                        title="LinkedIn"
                    >

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >

                            <path d="M5.3 7.9a2.2 2.2 0 1 0 0-4.4
                                     2.2 2.2 0 0 0 0 4.4z
                                     M3.5 9.5h3.6V21H3.5z
                                     M9.5 9.5H13v1.6h.1
                                     c.5-.9 1.7-1.9 3.5-1.9
                                     3.8 0 4.4 2.5 4.4 5.7
                                     V21h-3.6v-5.5
                                     c0-1.3 0-3-1.8-3
                                     s-2.1 1.4-2.1 2.9V21h-4z"/>

                        </svg>

                    </a>


                    <!-- SUBSTACK -->

                    <a
                        class="social-icon substack-icon"
                        href="https://substack.com/@carlosdiazhn"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Substack"
                        title="Substack"
                    >

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >

                            <path d="M2 3h20v2H2z
                                     M2 7h20v2H2z
                                     M2 11h20v12l-10-6-10 6z"/>

                        </svg>

                    </a>

                </div>

            </div>


            <button
                style="background:transparent;
                       color:#fff;
                       text-decoration:underline;
                       padding-left:0"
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


        <!-- MOBILE ENROLLMENT -->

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

    initializeVisualAnimations();
}


/* ========================================
   FORM VALIDATION
======================================== */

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
        !sel
        || count(sel.mode, sel.d, sel.w, sel.i)
            >= (sel.mode === 'group' ? 5 : 1)
        || instant(sel.h, sel.d, sel.w) < Date.now()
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


/* ========================================
   EVENT HANDLERS
======================================== */

r.addEventListener('change', e => {

    if (e.target.id === 'private-subject' && sel) {

        sel.s = e.target.value === 'all'
            ? null
            : +e.target.value;

        render();
    }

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

        day = +d.date;

        mode = day < 4 ? 'group' : 'private';

        sel = {
            i,
            s: mode === 'group'
                ? schedule[day][i]
                : moving ? booking.s : null,
            h: gt[i],
            d: day,
            w: week,
            mode,
            price: mode === 'group' ? 20 : 40,
            key: key(mode, day, week, i)
        };

        msg = '';

        wait = null;
    }

    if (d.wait !== undefined) {

        let i = +d.wait;

        let dd = +d.date;

        wait = {
            i,
            s: schedule[dd][i],
            h: gt[i],
            d: dd,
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

    if (a === 'continue' && sel && sel.s !== null) {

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
            count(mode, sel.d, sel.w, sel.i)
                >= (mode === 'group' ? 5 : 1)
            || instant(sel.h, sel.d, sel.w) < Date.now()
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
            instant(booking.h, booking.d, booking.w)
            - Date.now() <= 86400000
                ? booking.price / 2
                : 0;

        step = 'cancel';
    }

    if (a === 'confirmcancel') {

        booking.status = 'cancelled';

        booking.refund = booking.price - booking.fee;

        step = 'manage';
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

    if ([
        'continue',
        'confirmmove',
        'confirmcancel'
    ].includes(a)) {

        jump();
    }

});


/* ========================================
   WEBSITE ANIMATION ENGINE
======================================== */

let programsAnimated = false;

let lastCalendarSignature = '';

let animationFrame = null;

let calendarWasPresent = false;


/* ========================================
   VIEWPORT DETECTION
======================================== */

function isInViewport(element) {

    if (!element || !element.isConnected) {

        return false;
    }

    const bounds = element.getBoundingClientRect();

    const viewportHeight =
        window.innerHeight ||
        document.documentElement.clientHeight;

    return (
        bounds.top < viewportHeight * 0.90
        && bounds.bottom > 0
    );
}


/* ========================================
   DIRECT BROWSER ANIMATION
======================================== */

function animateElement(element, frames, options) {

    if (!element || !element.isConnected) {

        return;
    }

    if (typeof element.animate === 'function') {

        try {

            element.animate(frames, {
                ...options,
                fill: 'backwards'
            });

            return;

        } catch (error) {

            console.warn(
                'Using animation fallback:',
                error
            );
        }
    }


    /* FALLBACK FOR OLDER BROWSERS */

    const first = frames[0];

    const last = frames[frames.length - 1];

    element.style.transition = 'none';

    element.style.opacity = String(first.opacity);

    element.style.transform = first.transform;

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            if (!element.isConnected) return;

            element.style.transition =
                `opacity ${options.duration}ms ease-out, ` +
                `transform ${options.duration}ms ease-out`;

            setTimeout(() => {

                if (!element.isConnected) return;

                element.style.opacity =
                    String(last.opacity);

                element.style.transform =
                    last.transform;

                setTimeout(() => {

                    element.style.removeProperty('transition');

                    element.style.removeProperty('opacity');

                    element.style.removeProperty('transform');

                }, options.duration + 50);

            }, options.delay || 0);

        });

    });
}


/* ========================================
   PROGRAM HEADING AND TILE ANIMATIONS
======================================== */

function animatePrograms() {

    if (programsAnimated) return;

    const section = r.querySelector('#program-section');

    const heading = r.querySelector('#program-heading');

    const cards = section?.querySelectorAll('.course');

    if (!section || !heading || !cards?.length) {

        return;
    }

    if (!isInViewport(heading)) {

        return;
    }

    programsAnimated = true;

    const fadeFrames = [
        {
            opacity: 0,
            transform: 'translateY(30px)'
        },
        {
            opacity: 1,
            transform: 'translateY(0px)'
        }
    ];

    animateElement(
        heading,
        fadeFrames,
        {
            duration: 900,
            easing: 'ease-out'
        }
    );

    cards.forEach((card, index) => {

        animateElement(
            card,
            fadeFrames,
            {
                duration: 1100,
                delay: 200 + index * 250,
                easing: 'cubic-bezier(.22,.61,.36,1)'
            }
        );

    });
}


/* ========================================
   RUBIK'S CUBE CALENDAR ANIMATION
======================================== */

function animateCalendar() {

    const grid = r.querySelector('#book .week-grid');

    if (!grid) {

        calendarWasPresent = false;

        return;
    }

    const signature = [
        week,
        zone,
        L,
        moving
    ].join('|');

    if (
        calendarWasPresent
        && signature === lastCalendarSignature
    ) {

        return;
    }

    if (!isInViewport(grid)) {

        return;
    }

    lastCalendarSignature = signature;

    calendarWasPresent = true;

    grid.style.perspective = '1100px';

    const tiles = Array.from(grid.children);

    tiles.forEach((tile, index) => {

        const column = index % 7;

        const row = Math.floor(index / 7);

        tile.style.transformOrigin = 'left center';

        const cubeFrames = [

            {
                opacity: 0,
                transform:
                    'translateX(-100px) ' +
                    'rotateY(-85deg) ' +
                    'scale(.85)',
                offset: 0
            },

            {
                opacity: 1,
                transform:
                    'translateX(8px) ' +
                    'rotateY(12deg) ' +
                    'scale(1)',
                offset: 0.75
            },

            {
                opacity: 1,
                transform:
                    'translateX(0px) ' +
                    'rotateY(0deg) ' +
                    'scale(1)',
                offset: 1
            }

        ];

        animateElement(
            tile,
            cubeFrames,
            {
                duration: 1000,
                delay: column * 120 + row * 45,
                easing: 'cubic-bezier(.22,.61,.36,1)'
            }
        );

    });
}


/* ========================================
   SCROLL-TRIGGERED ANIMATIONS
======================================== */

function checkVisualAnimations() {

    if (
        window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
    ) {

        return;
    }

    animatePrograms();

    animateCalendar();
}

function scheduleVisualAnimations() {

    if (animationFrame !== null) {

        return;
    }

    animationFrame = requestAnimationFrame(() => {

        animationFrame = null;

        checkVisualAnimations();

    });
}


/* ========================================
   INITIALIZE ANIMATIONS AFTER RENDERING
======================================== */

function initializeVisualAnimations() {

    const grid = r.querySelector('#book .week-grid');

    if (!grid) {

        calendarWasPresent = false;
    }

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            scheduleVisualAnimations();

        });

    });
}


/* ========================================
   DESKTOP AND MOBILE ANIMATION LISTENERS
======================================== */

window.addEventListener(
    'scroll',
    scheduleVisualAnimations,
    { passive: true }
);

document.addEventListener(
    'scroll',
    scheduleVisualAnimations,
    {
        passive: true,
        capture: true
    }
);

window.addEventListener(
    'resize',
    scheduleVisualAnimations
);

window.addEventListener(
    'orientationchange',
    scheduleVisualAnimations
);

window.addEventListener(
    'load',
    scheduleVisualAnimations
);

window.addEventListener(
    'pageshow',
    scheduleVisualAnimations
);


/* ========================================
   INITIALIZE WEBSITE
======================================== */

start('all', 'group', false);

scheduleVisualAnimations();


/* ========================================
   END OF SCRIPT
======================================== */
