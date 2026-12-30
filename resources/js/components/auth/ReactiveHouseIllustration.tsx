import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { useId } from 'react';
import type {
    AuthMode,
    LoginHouseState,
    RegisterHouseState,
} from './AuthContext';

const INK = '#102B46';
const PAPER = '#F4F2EB';
const MINT = '#BDE8D5';
const FOREST = '#16785F';
const ROOF_RED = '#C44832';
const ROOF_DARK = '#8E3B32';
const WALL_NIGHT = '#E4DDD0';
const WALL_TRIM = '#CDB892';
const SLAB = '#D6CFC0';
const WINDOW_LIT = '#F6C15A';
const WINDOW_OFF = '#18324C';
const WINDOW_OFF_GLAZE = '#204060';
const DOOR_FILL = '#3B5C4E';
const BLUEPRINT_STROKE = '#8EB8CA';
const BLUEPRINT_FILL = '#0E2842';
const WARM = '#E8A16C';
const BLUE = '#3478D4';
const CURTAIN = '#C46444';
const CURTAIN_SHADOW = '#9E4B32';

const STARS: Array<[number, number, number, number]> = [
    [74, 72, 1.5, 0.85],
    [136, 128, 1.1, 0.6],
    [224, 56, 1.7, 0.9],
    [306, 98, 1.2, 0.55],
    [474, 48, 1.4, 0.8],
    [562, 86, 1.6, 0.7],
    [648, 44, 1.2, 0.65],
    [728, 108, 1.5, 0.85],
    [388, 72, 1.1, 0.5],
    [684, 158, 1.2, 0.6],
    [102, 210, 1.0, 0.45],
    [710, 232, 1.1, 0.5],
];

type ReactiveHouseIllustrationProps = {
    mode: AuthMode;
    loginState: LoginHouseState;
    registerState: RegisterHouseState;
    reducedMotion: boolean;
    compact?: boolean;
    className?: string;
};

export function ReactiveHouseIllustration({
    mode,
    loginState,
    registerState,
    reducedMotion,
    compact = false,
    className,
}: ReactiveHouseIllustrationProps) {
    const uid = useId().replace(/:/g, '');
    const skyGradId = `auth-sky-${uid}`;
    const lampGlowId = `auth-lamp-glow-${uid}`;
    const winGlowId = `auth-win-glow-${uid}`;
    const doorGlowId = `auth-door-glow-${uid}`;

    const isLogin = mode === 'login';
    const isRegister = mode === 'register';

    // Derived visual states — Login
    const firstWindowLit = isLogin && loginState.emailFilled;
    const secondWindowLit = isLogin && loginState.passwordFilled;
    const curtainsClosed =
        isLogin && loginState.passwordFilled && !loginState.passwordVisible;
    const curtainsOpen =
        isLogin && loginState.passwordFilled && loginState.passwordVisible;
    const loginDoorOpen = isLogin && loginState.succeeded;
    const loginProcessing = isLogin && loginState.processing;
    const loginError = isLogin && loginState.hasError;

    // Derived visual states — Register
    const showNameplate = isRegister && registerState.nameValid;
    const showMailbox = isRegister && registerState.emailValid;
    const showDoorAndKey = isRegister && registerState.passwordValid;
    const houseSolid =
        isLogin || (isRegister && registerState.passwordConfirmed);
    const porchLightOn =
        (isLogin && (loginState.emailFilled || loginState.succeeded)) ||
        (isRegister && registerState.passwordConfirmed);
    const registerProcessing = isRegister && registerState.processing;
    const registerError = isRegister && registerState.hasError;

    const processing = loginProcessing || registerProcessing;
    const hasError = loginError || registerError;
    const succeeded =
        (isLogin && loginState.succeeded) ||
        (isRegister && registerState.succeeded);

    const transitionFast = reducedMotion
        ? { duration: 0 }
        : { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const };
    const transitionSmooth = reducedMotion
        ? { duration: 0 }
        : { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };

    const viewBox = compact ? '90 190 620 570' : '0 0 800 810';

    const dashedProps = houseSolid
        ? { stroke: INK, strokeDasharray: 'none' }
        : { stroke: BLUEPRINT_STROKE, strokeDasharray: '9 6' };

    return (
        <motion.div
            className={cn(
                'relative flex h-full w-full items-center justify-center overflow-hidden select-none',
                className,
            )}
            animate={
                succeeded && !reducedMotion
                    ? { scale: 1.07, y: 12 }
                    : { scale: 1, y: 0 }
            }
            transition={
                reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
            }
            aria-hidden="true"
        >
            <svg
                viewBox={viewBox}
                className="h-full w-full"
                preserveAspectRatio={
                    compact ? 'xMidYMax slice' : 'xMidYMax slice'
                }
                focusable="false"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#071525" />
                        <stop offset="56%" stopColor="#102844" />
                        <stop offset="100%" stopColor="#123044" />
                    </linearGradient>

                    <radialGradient id={lampGlowId} cx="50%" cy="50%" r="50%">
                        <stop
                            offset="0%"
                            stopColor="#FFE196"
                            stopOpacity="0.9"
                        />
                        <stop
                            offset="45%"
                            stopColor={WINDOW_LIT}
                            stopOpacity="0.34"
                        />
                        <stop
                            offset="100%"
                            stopColor={WINDOW_LIT}
                            stopOpacity="0"
                        />
                    </radialGradient>

                    <radialGradient id={winGlowId} cx="50%" cy="50%" r="50%">
                        <stop
                            offset="0%"
                            stopColor={WINDOW_LIT}
                            stopOpacity="0.42"
                        />
                        <stop
                            offset="100%"
                            stopColor={WINDOW_LIT}
                            stopOpacity="0"
                        />
                    </radialGradient>

                    <radialGradient id={doorGlowId} cx="50%" cy="50%" r="50%">
                        <stop
                            offset="0%"
                            stopColor="#FFE8A8"
                            stopOpacity="0.95"
                        />
                        <stop
                            offset="65%"
                            stopColor={WINDOW_LIT}
                            stopOpacity="0.45"
                        />
                        <stop
                            offset="100%"
                            stopColor={WINDOW_LIT}
                            stopOpacity="0"
                        />
                    </radialGradient>
                </defs>

                {/* Midnight Sky */}
                <rect
                    x="0"
                    y="0"
                    width="800"
                    height="810"
                    fill={`url(#${skyGradId})`}
                />

                {/* Subtle Blueprint Grid (register blueprint phase) */}
                <motion.g
                    animate={{ opacity: houseSolid ? 0 : 0.18 }}
                    transition={transitionSmooth}
                    stroke={MINT}
                    strokeWidth="0.7"
                >
                    {[120, 200, 280, 360, 440, 520, 600, 680].map((x) => (
                        <line key={`vx-${x}`} x1={x} y1="120" x2={x} y2="760" />
                    ))}
                    {[200, 280, 360, 440, 520, 600, 680].map((y) => (
                        <line key={`hy-${y}`} x1="80" y1={y} x2="720" y2={y} />
                    ))}
                </motion.g>

                {/* Moon & Stars */}
                <g>
                    <circle
                        cx="166"
                        cy="118"
                        r="26"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2"
                    />
                    <circle cx="156" cy="110" r="4" fill="#D9D3C4" />
                    <circle cx="176" cy="126" r="2.6" fill="#D9D3C4" />
                    {STARS.map(([cx, cy, r, op]) => (
                        <circle
                            key={`${cx}-${cy}`}
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill={PAPER}
                            opacity={op}
                        />
                    ))}
                </g>

                {/* Distant Night Hills */}
                <path
                    d="M0 448 C 140 400, 260 430, 400 412 C 560 390, 680 432, 800 404 L 800 660 L 0 660 Z"
                    fill="#0C1C2C"
                    opacity="0.92"
                />
                <path
                    d="M0 510 L 0 438 L 92 380 L 182 436 L 266 368 L 386 452 L 520 356 L 642 436 L 732 378 L 800 422 L 800 660 L 0 660 Z"
                    fill="#102838"
                    stroke={INK}
                    strokeWidth="2"
                    strokeLinejoin="round"
                />

                {/* Ground / Yard Layers */}
                <path
                    d="M0 640 C 190 612, 360 664, 560 628 C 680 608, 740 644, 800 634 L 800 810 L 0 810 Z"
                    fill={houseSolid ? '#1A3A30' : '#0E2433'}
                    style={{
                        transition: reducedMotion ? 'none' : 'fill 550ms ease',
                    }}
                />
                <path
                    d="M0 706 C 200 676, 420 738, 800 684 L 800 810 L 0 810 Z"
                    fill={houseSolid ? '#10261F' : '#0A1A26'}
                    style={{
                        transition: reducedMotion ? 'none' : 'fill 550ms ease',
                    }}
                />

                {/* Left & Right Trees (matching landing silhouettes) */}
                <motion.g
                    stroke={dashedProps.stroke}
                    strokeWidth="2"
                    strokeDasharray={dashedProps.strokeDasharray}
                    animate={{ opacity: houseSolid ? 1 : 0.45 }}
                    transition={transitionSmooth}
                >
                    <rect
                        x="104"
                        y="518"
                        width="11"
                        height="122"
                        fill={houseSolid ? '#5A3E2A' : 'none'}
                    />
                    <circle
                        cx="109"
                        cy="502"
                        r="36"
                        fill={houseSolid ? '#225D44' : 'none'}
                    />
                    <circle
                        cx="80"
                        cy="516"
                        r="22"
                        fill={houseSolid ? '#194935' : 'none'}
                    />
                    <rect
                        x="684"
                        y="506"
                        width="11"
                        height="134"
                        fill={houseSolid ? '#5A3E2A' : 'none'}
                    />
                    <circle
                        cx="690"
                        cy="486"
                        r="42"
                        fill={houseSolid ? '#225D44' : 'none'}
                    />
                    <circle
                        cx="728"
                        cy="518"
                        r="24"
                        fill={houseSolid ? '#194935' : 'none'}
                    />
                </motion.g>

                {/* Ripple Map Green Connection Lines */}
                <motion.g
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    animate={{
                        opacity:
                            (isLogin && firstWindowLit) ||
                            (isRegister &&
                                (showMailbox ||
                                    showNameplate ||
                                    registerState.passwordConfirmed))
                                ? 1
                                : 0.16,
                    }}
                    transition={transitionSmooth}
                >
                    <motion.path
                        d="M 192 666 C 258 632, 314 606, 356 584"
                        stroke={MINT}
                        strokeWidth="1.8"
                        strokeDasharray="6 5"
                        animate={{
                            opacity:
                                (isRegister && showMailbox) ||
                                (isLogin && loginState.emailFilled)
                                    ? 0.9
                                    : 0.2,
                        }}
                        transition={transitionFast}
                    />
                    <motion.path
                        d="M 356 584 C 314 548, 304 510, 313 460"
                        stroke={FOREST}
                        strokeWidth="2.4"
                        animate={{
                            opacity:
                                (isLogin && firstWindowLit) ||
                                (isRegister && registerState.passwordConfirmed)
                                    ? 0.95
                                    : 0.18,
                        }}
                        transition={transitionFast}
                    />
                    <motion.path
                        d="M 400 526 C 446 508, 476 492, 499 456"
                        stroke={MINT}
                        strokeWidth="2"
                        animate={{
                            opacity:
                                (isLogin && secondWindowLit) ||
                                (isRegister && registerState.passwordConfirmed)
                                    ? 0.85
                                    : 0.14,
                        }}
                        transition={transitionFast}
                    />
                    <circle
                        cx="356"
                        cy="584"
                        r="3.8"
                        fill={porchLightOn ? MINT : PAPER}
                        stroke={INK}
                        strokeWidth="1.4"
                    />
                </motion.g>

                {/* ========================================================= */}
                {/* TWO-STOREY FAMILIV HOUSE                                  */}
                {/* ========================================================= */}
                <g strokeLinejoin="round">
                    {/* Error subtle frame shadow pulse */}
                    <motion.rect
                        x="240"
                        y="394"
                        width="320"
                        height="252"
                        rx="4"
                        fill="none"
                        stroke="#E06A45"
                        strokeWidth="4"
                        animate={{
                            opacity: hasError ? 0.55 : 0,
                        }}
                        transition={transitionFast}
                    />

                    {/* Main House Body */}
                    <motion.path
                        d="M248 398 H552 V640 H248 Z"
                        fill={houseSolid ? WALL_NIGHT : BLUEPRINT_FILL}
                        fillOpacity={houseSolid ? 1 : 0.45}
                        stroke={dashedProps.stroke}
                        strokeWidth="2.5"
                        strokeDasharray={dashedProps.strokeDasharray}
                        transition={transitionSmooth}
                    />

                    {/* Terrace Slab */}
                    <motion.rect
                        x="228"
                        y="636"
                        width="344"
                        height="11"
                        rx="1.5"
                        fill={houseSolid ? SLAB : 'none'}
                        stroke={dashedProps.stroke}
                        strokeWidth="2"
                        strokeDasharray={dashedProps.strokeDasharray}
                    />

                    {/* Chimney */}
                    <motion.rect
                        x="456"
                        y="246"
                        width="24"
                        height="64"
                        fill={houseSolid ? ROOF_DARK : 'none'}
                        stroke={dashedProps.stroke}
                        strokeWidth="2"
                        strokeDasharray={dashedProps.strokeDasharray}
                    />

                    {/* Red Pitched Roof */}
                    <motion.path
                        d="M212 408 L400 212 L588 408 L552 408 L400 262 L248 408 Z"
                        fill={houseSolid ? ROOF_RED : BLUEPRINT_FILL}
                        fillOpacity={houseSolid ? 1 : 0.5}
                        stroke={dashedProps.stroke}
                        strokeWidth="2.6"
                        strokeDasharray={dashedProps.strokeDasharray}
                    />

                    {/* Roof Ridge Lines (solid phase) */}
                    <motion.g
                        stroke={ROOF_DARK}
                        strokeWidth="1.2"
                        animate={{ opacity: houseSolid ? 0.55 : 0 }}
                        transition={transitionSmooth}
                    >
                        <line x1="286" y1="340" x2="514" y2="340" />
                        <line x1="316" y1="306" x2="484" y2="306" />
                        <line x1="348" y1="272" x2="452" y2="272" />
                    </motion.g>

                    {/* Floor Divider Trim */}
                    <motion.rect
                        x="248"
                        y="518"
                        width="304"
                        height="10"
                        fill={houseSolid ? WALL_TRIM : 'none'}
                        stroke={dashedProps.stroke}
                        strokeWidth="2"
                        strokeDasharray={dashedProps.strokeDasharray}
                    />
                    <line
                        x1="400"
                        y1="408"
                        x2="400"
                        y2="518"
                        stroke={dashedProps.stroke}
                        strokeWidth="1.8"
                        strokeDasharray={dashedProps.strokeDasharray}
                        opacity={houseSolid ? 0.75 : 0.55}
                    />

                    {/* Attic Circular Window */}
                    <motion.circle
                        cx="400"
                        cy="352"
                        r="21"
                        fill={
                            houseSolid
                                ? registerState.passwordConfirmed && isRegister
                                    ? WINDOW_LIT
                                    : firstWindowLit && secondWindowLit
                                      ? WINDOW_LIT
                                      : WINDOW_OFF
                                : 'none'
                        }
                        stroke={dashedProps.stroke}
                        strokeWidth="2"
                        strokeDasharray={dashedProps.strokeDasharray}
                        transition={transitionFast}
                    />
                    <path
                        d="M400 331 V373 M379 352 H421"
                        stroke={dashedProps.stroke}
                        strokeWidth="1.5"
                    />

                    {/* ----------------------------------------------------- */}
                    {/* WINDOW 1 — UPSTAIRS LEFT (reacts to Login Email)       */}
                    {/* ----------------------------------------------------- */}
                    <g>
                        {/* Warm exterior light halo */}
                        <motion.circle
                            cx="313"
                            cy="452"
                            r="66"
                            fill={`url(#${winGlowId})`}
                            animate={{
                                opacity:
                                    firstWindowLit ||
                                    (isRegister &&
                                        registerState.passwordConfirmed)
                                        ? 1
                                        : 0,
                            }}
                            transition={transitionFast}
                        />
                        <motion.rect
                            x="274"
                            y="424"
                            width="78"
                            height="54"
                            rx="2"
                            fill={
                                houseSolid
                                    ? firstWindowLit ||
                                      (isRegister &&
                                          registerState.passwordConfirmed)
                                        ? WINDOW_LIT
                                        : WINDOW_OFF
                                    : 'none'
                            }
                            stroke={dashedProps.stroke}
                            strokeWidth="2"
                            strokeDasharray={dashedProps.strokeDasharray}
                            animate={{
                                fill: houseSolid
                                    ? firstWindowLit ||
                                      (isRegister &&
                                          registerState.passwordConfirmed)
                                        ? WINDOW_LIT
                                        : WINDOW_OFF
                                    : 'rgba(14,40,66,0.2)',
                            }}
                            transition={transitionFast}
                        />
                        {/* Subtle pane glaze when off */}
                        <motion.path
                            d="M282 430 L306 430 L282 454 Z"
                            fill={WINDOW_OFF_GLAZE}
                            animate={{
                                opacity:
                                    houseSolid &&
                                    !firstWindowLit &&
                                    !(
                                        isRegister &&
                                        registerState.passwordConfirmed
                                    )
                                        ? 0.6
                                        : 0,
                            }}
                            transition={transitionFast}
                        />
                        {/* Window mullions */}
                        <path
                            d="M313 424 V478 M274 451 H352"
                            stroke={dashedProps.stroke}
                            strokeWidth="1.6"
                        />
                        {/* Window sill */}
                        <rect
                            x="269"
                            y="477"
                            width="88"
                            height="5"
                            rx="1"
                            fill={houseSolid ? SLAB : 'none'}
                            stroke={dashedProps.stroke}
                            strokeWidth="1.5"
                        />
                    </g>

                    {/* ----------------------------------------------------- */}
                    {/* WINDOW 2 — UPSTAIRS RIGHT (Password + Curtain!)        */}
                    {/* ----------------------------------------------------- */}
                    <g>
                        <motion.circle
                            cx="492"
                            cy="452"
                            r="66"
                            fill={`url(#${winGlowId})`}
                            animate={{
                                opacity:
                                    secondWindowLit ||
                                    (isRegister &&
                                        registerState.passwordConfirmed)
                                        ? curtainsClosed
                                            ? 0.55
                                            : 1
                                        : 0,
                            }}
                            transition={transitionFast}
                        />
                        {/* Window Glass */}
                        <motion.rect
                            x="453"
                            y="424"
                            width="78"
                            height="54"
                            rx="2"
                            stroke={dashedProps.stroke}
                            strokeWidth="2"
                            strokeDasharray={dashedProps.strokeDasharray}
                            animate={{
                                fill: houseSolid
                                    ? secondWindowLit ||
                                      (isRegister &&
                                          registerState.passwordConfirmed)
                                        ? WINDOW_LIT
                                        : WINDOW_OFF
                                    : 'rgba(14,40,66,0.2)',
                            }}
                            transition={transitionFast}
                        />
                        {/* Subtle pane glaze when off */}
                        <motion.path
                            d="M461 430 L485 430 L461 454 Z"
                            fill={WINDOW_OFF_GLAZE}
                            animate={{
                                opacity:
                                    houseSolid &&
                                    !secondWindowLit &&
                                    !(
                                        isRegister &&
                                        registerState.passwordConfirmed
                                    )
                                        ? 0.6
                                        : 0,
                            }}
                            transition={transitionFast}
                        />
                        {/* Mullions */}
                        <path
                            d="M492 424 V478 M453 451 H531"
                            stroke={dashedProps.stroke}
                            strokeWidth="1.6"
                        />

                        {/* Left Curtain Panel (slides closed when password filled & hidden, opens when visible) */}
                        <motion.rect
                            x="454"
                            y="425"
                            width="38"
                            height="52"
                            fill={CURTAIN}
                            stroke={CURTAIN_SHADOW}
                            strokeWidth="1.2"
                            style={{ transformOrigin: '454px 451px' }}
                            animate={{
                                scaleX: curtainsClosed
                                    ? 1
                                    : curtainsOpen
                                      ? 0.24
                                      : 0,
                                opacity:
                                    curtainsClosed || curtainsOpen ? 0.96 : 0,
                            }}
                            transition={transitionFast}
                        />
                        {/* Right Curtain Panel */}
                        <motion.rect
                            x="492"
                            y="425"
                            width="38"
                            height="52"
                            fill={CURTAIN}
                            stroke={CURTAIN_SHADOW}
                            strokeWidth="1.2"
                            style={{ transformOrigin: '530px 451px' }}
                            animate={{
                                scaleX: curtainsClosed
                                    ? 1
                                    : curtainsOpen
                                      ? 0.24
                                      : 0,
                                opacity:
                                    curtainsClosed || curtainsOpen ? 0.96 : 0,
                            }}
                            transition={transitionFast}
                        />
                        {/* Curtain Rod */}
                        <motion.line
                            x1="449"
                            y1="422"
                            x2="535"
                            y2="422"
                            stroke={INK}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            animate={{ opacity: houseSolid ? 1 : 0 }}
                            transition={transitionFast}
                        />

                        {/* Window sill */}
                        <rect
                            x="448"
                            y="477"
                            width="88"
                            height="5"
                            rx="1"
                            fill={houseSolid ? SLAB : 'none'}
                            stroke={dashedProps.stroke}
                            strokeWidth="1.5"
                        />
                    </g>

                    {/* Downstairs Left & Right Windows */}
                    <g>
                        <motion.rect
                            x="276"
                            y="552"
                            width="58"
                            height="46"
                            rx="2"
                            stroke={dashedProps.stroke}
                            strokeWidth="2"
                            strokeDasharray={dashedProps.strokeDasharray}
                            animate={{
                                fill: houseSolid
                                    ? loginDoorOpen ||
                                      (isRegister &&
                                          registerState.passwordConfirmed)
                                        ? '#E8C56E'
                                        : WINDOW_OFF
                                    : 'rgba(14,40,66,0.2)',
                            }}
                            transition={transitionFast}
                        />
                        <path
                            d="M305 552 V598 M276 575 H334"
                            stroke={dashedProps.stroke}
                            strokeWidth="1.4"
                        />

                        <motion.rect
                            x="466"
                            y="552"
                            width="58"
                            height="46"
                            rx="2"
                            stroke={dashedProps.stroke}
                            strokeWidth="2"
                            strokeDasharray={dashedProps.strokeDasharray}
                            animate={{
                                fill: houseSolid
                                    ? loginDoorOpen ||
                                      (isRegister &&
                                          registerState.passwordConfirmed)
                                        ? '#E8C56E'
                                        : WINDOW_OFF
                                    : 'rgba(14,40,66,0.2)',
                            }}
                            transition={transitionFast}
                        />
                        <path
                            d="M495 552 V598 M466 575 H524"
                            stroke={dashedProps.stroke}
                            strokeWidth="1.4"
                        />
                    </g>

                    {/* ----------------------------------------------------- */}
                    {/* FRONT DOOR (solid on Register password valid, opens on Login success) */}
                    {/* ----------------------------------------------------- */}
                    <g>
                        {/* Door interior glow (visible when door swings open) */}
                        <rect
                            x="368"
                            y="536"
                            width="64"
                            height="100"
                            fill={`url(#${doorGlowId})`}
                            opacity={loginDoorOpen ? 1 : 0}
                            style={{
                                transition: reducedMotion
                                    ? 'none'
                                    : 'opacity 320ms ease',
                            }}
                        />

                        {/* Door frame */}
                        <rect
                            x="366"
                            y="534"
                            width="68"
                            height="102"
                            fill={
                                houseSolid || showDoorAndKey
                                    ? '#1F362E'
                                    : 'none'
                            }
                            stroke={
                                houseSolid || showDoorAndKey
                                    ? INK
                                    : BLUEPRINT_STROKE
                            }
                            strokeWidth="2.2"
                            strokeDasharray={
                                houseSolid || showDoorAndKey ? 'none' : '8 5'
                            }
                        />

                        {/* Swinging door leaf */}
                        <motion.g
                            style={{ transformOrigin: '368px 586px' }}
                            animate={{
                                scaleX: loginDoorOpen ? 0.28 : 1,
                            }}
                            transition={
                                reducedMotion
                                    ? { duration: 0 }
                                    : {
                                          duration: 0.45,
                                          ease: [0.22, 1, 0.36, 1],
                                      }
                            }
                        >
                            <rect
                                x="368"
                                y="536"
                                width="64"
                                height="100"
                                fill={
                                    houseSolid || showDoorAndKey
                                        ? DOOR_FILL
                                        : 'rgba(14,40,66,0.3)'
                                }
                                stroke={
                                    houseSolid || showDoorAndKey
                                        ? INK
                                        : BLUEPRINT_STROKE
                                }
                                strokeWidth="2"
                                strokeDasharray={
                                    houseSolid || showDoorAndKey
                                        ? 'none'
                                        : '8 5'
                                }
                            />
                            {/* Door panel lines */}
                            <rect
                                x="378"
                                y="548"
                                width="44"
                                height="34"
                                fill="none"
                                stroke={
                                    houseSolid || showDoorAndKey
                                        ? '#264036'
                                        : BLUEPRINT_STROKE
                                }
                                strokeWidth="1.4"
                            />
                            {/* Brass Handle */}
                            <circle
                                cx="418"
                                cy="592"
                                r="3.8"
                                fill={
                                    houseSolid || showDoorAndKey
                                        ? WINDOW_LIT
                                        : 'none'
                                }
                                stroke={
                                    houseSolid || showDoorAndKey
                                        ? INK
                                        : BLUEPRINT_STROKE
                                }
                                strokeWidth="1.4"
                            />
                        </motion.g>
                    </g>

                    {/* ----------------------------------------------------- */}
                    {/* PORCH LAMP (glows on Login email / Register confirmed) */}
                    {/* ----------------------------------------------------- */}
                    <g>
                        <motion.circle
                            cx="352"
                            cy="548"
                            r="34"
                            fill={`url(#${lampGlowId})`}
                            animate={{
                                opacity: processing
                                    ? [0.4, 0.9, 0.4]
                                    : porchLightOn
                                      ? 1
                                      : 0,
                            }}
                            transition={
                                processing && !reducedMotion
                                    ? {
                                          duration: 1.4,
                                          repeat: Infinity,
                                          ease: 'easeInOut',
                                      }
                                    : transitionFast
                            }
                        />
                        <rect
                            x="347"
                            y="542"
                            width="10"
                            height="13"
                            rx="2"
                            fill={
                                porchLightOn || processing
                                    ? WINDOW_LIT
                                    : houseSolid
                                      ? '#5F7285'
                                      : 'none'
                            }
                            stroke={dashedProps.stroke}
                            strokeWidth="1.6"
                        />
                    </g>

                    {/* ----------------------------------------------------- */}
                    {/* NAMEPLATE (Register: valid name)                       */}
                    {/* ----------------------------------------------------- */}
                    <motion.g
                        animate={{
                            opacity: showNameplate ? 1 : 0,
                            scale: showNameplate ? 1 : 0.85,
                        }}
                        style={{ transformOrigin: '454px 552px' }}
                        transition={transitionFast}
                    >
                        <rect
                            x="438"
                            y="542"
                            width="22"
                            height="14"
                            rx="2"
                            fill={WARM}
                            stroke={INK}
                            strokeWidth="1.6"
                        />
                        <line
                            x1="442"
                            y1="547"
                            x2="456"
                            y2="547"
                            stroke={INK}
                            strokeWidth="1.3"
                        />
                        <line
                            x1="442"
                            y1="551"
                            x2="452"
                            y2="551"
                            stroke={INK}
                            strokeWidth="1.3"
                        />
                    </motion.g>

                    {/* ----------------------------------------------------- */}
                    {/* GOLDEN KEY (Register: valid password)                  */}
                    {/* ----------------------------------------------------- */}
                    <motion.g
                        animate={{
                            opacity: showDoorAndKey ? 1 : 0,
                            y: showDoorAndKey ? 0 : 8,
                        }}
                        transition={transitionFast}
                    >
                        <circle
                            cx="422"
                            cy="610"
                            r="7"
                            fill={WINDOW_LIT}
                            stroke={INK}
                            strokeWidth="1.6"
                        />
                        <circle cx="422" cy="610" r="2.2" fill={INK} />
                        <path
                            d="M429 610 H448 M442 610 V616 M447 610 V615"
                            stroke={WINDOW_LIT}
                            strokeWidth="3.2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M429 610 H448 M442 610 V616 M447 610 V615"
                            stroke={INK}
                            strokeWidth="1.1"
                            strokeLinecap="round"
                        />
                    </motion.g>

                    {/* Stepping Stones */}
                    <motion.g
                        fill={houseSolid ? '#D9D2C4' : 'none'}
                        stroke={dashedProps.stroke}
                        strokeWidth="1.4"
                        animate={{ opacity: houseSolid ? 1 : 0.4 }}
                    >
                        <ellipse cx="400" cy="662" rx="22" ry="5" />
                        <ellipse cx="404" cy="678" rx="19" ry="4.5" />
                        <ellipse cx="398" cy="696" rx="17" ry="4" />
                    </motion.g>
                </g>

                {/* ========================================================= */}
                {/* MAILBOX (Register: valid email)                            */}
                {/* ========================================================= */}
                <motion.g
                    animate={{
                        opacity: showMailbox ? 1 : isLogin ? 0.95 : 0,
                        y: showMailbox || isLogin ? 0 : 12,
                    }}
                    transition={transitionFast}
                    stroke={INK}
                    strokeWidth="2"
                    strokeLinejoin="round"
                >
                    {/* Post */}
                    <rect
                        x="184"
                        y="670"
                        width="8"
                        height="60"
                        fill="#6B4A32"
                    />
                    {/* Box Body */}
                    <path
                        d="M162 652 C 162 638, 206 638, 206 652 V674 H162 Z"
                        fill={showMailbox ? MINT : '#40566B'}
                    />
                    <rect
                        x="162"
                        y="652"
                        width="14"
                        height="22"
                        fill={showMailbox ? FOREST : '#22303E'}
                    />
                    {/* Raised Flag */}
                    <line
                        x1="196"
                        y1="654"
                        x2="196"
                        y2={showMailbox ? '630' : '646'}
                        strokeWidth="2"
                    />
                    <rect
                        x="196"
                        y={showMailbox ? '630' : '642'}
                        width="12"
                        height="7"
                        rx="1"
                        fill={ROOF_RED}
                        strokeWidth="1.4"
                    />
                </motion.g>

                {/* ========================================================= */}
                {/* PARKED FAMILY SCOOTER (matching landing hero)              */}
                {/* ========================================================= */}
                <motion.g
                    transform="translate(546, 650)"
                    stroke={dashedProps.stroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    animate={{ opacity: houseSolid ? 1 : 0.35 }}
                    transition={transitionSmooth}
                >
                    <ellipse
                        cx="42"
                        cy="68"
                        rx="44"
                        ry="5"
                        fill={INK}
                        opacity="0.22"
                        stroke="none"
                    />
                    <line x1="38" y1="54" x2="34" y2="68" strokeWidth="2.2" />
                    <circle
                        cx="14"
                        cy="56"
                        r="13"
                        fill={houseSolid ? '#22303E' : 'none'}
                    />
                    <circle
                        cx="14"
                        cy="56"
                        r="5.5"
                        fill={houseSolid ? '#DCE4EC' : 'none'}
                        strokeWidth="1.4"
                    />
                    <circle
                        cx="70"
                        cy="56"
                        r="13"
                        fill={houseSolid ? '#22303E' : 'none'}
                    />
                    <circle
                        cx="70"
                        cy="56"
                        r="5.5"
                        fill={houseSolid ? '#DCE4EC' : 'none'}
                        strokeWidth="1.4"
                    />
                    <path
                        d="M4 46 C 10 34, 28 32, 40 34 L 46 46 H 60 L 66 26 L 74 28 L 69 44 L 76 47 C 70 42, 60 44, 56 54 H 28 C 25 46, 14 42, 4 46 Z"
                        fill={houseSolid ? BLUE : 'none'}
                    />
                    <path
                        d="M12 33 Q 28 28 42 32 L 40 37 H 14 Z"
                        fill={houseSolid ? '#2C3E50' : 'none'}
                    />
                    <line x1="66" y1="26" x2="58" y2="18" strokeWidth="2.4" />
                    <circle
                        cx="73"
                        cy="31"
                        r="3"
                        fill={houseSolid ? WINDOW_LIT : 'none'}
                        strokeWidth="1.4"
                    />
                </motion.g>

                {/* ========================================================= */}
                {/* PICKET FENCE & TERRACOTTA POTS                             */}
                {/* ========================================================= */}
                <motion.g
                    stroke={dashedProps.stroke}
                    strokeLinejoin="round"
                    animate={{ opacity: houseSolid ? 1 : 0.38 }}
                    transition={transitionSmooth}
                >
                    <rect
                        x="18"
                        y="742"
                        width="764"
                        height="7"
                        fill={houseSolid ? SLAB : 'none'}
                        strokeWidth="1.8"
                    />
                    <rect
                        x="18"
                        y="772"
                        width="764"
                        height="7"
                        fill={houseSolid ? SLAB : 'none'}
                        strokeWidth="1.8"
                    />
                    {Array.from({ length: 16 }).map((_, index) => {
                        const x = 32 + index * 46;
                        return (
                            <path
                                key={index}
                                d={`M${x} 728 L${x + 8} 718 L${x + 16} 728 V794 H${x} Z`}
                                fill={houseSolid ? '#D4CFC3' : 'none'}
                                strokeWidth="1.6"
                            />
                        );
                    })}
                </motion.g>

                {/* Potted Terracotta Plants */}
                <motion.g
                    stroke={dashedProps.stroke}
                    strokeWidth="1.6"
                    animate={{ opacity: houseSolid ? 1 : 0.35 }}
                    transition={transitionSmooth}
                >
                    <path
                        d="M312 768 L316 794 H334 L338 768 Z"
                        fill={houseSolid ? '#C45C3E' : 'none'}
                    />
                    <circle
                        cx="325"
                        cy="758"
                        r="12"
                        fill={houseSolid ? '#2C7A5E' : 'none'}
                    />
                    <path
                        d="M462 768 L466 794 H484 L488 768 Z"
                        fill={houseSolid ? '#C45C3E' : 'none'}
                    />
                    <circle
                        cx="475"
                        cy="758"
                        r="11"
                        fill={houseSolid ? '#1F7A56' : 'none'}
                    />
                </motion.g>

                {/* Subtle Foreground Foliage */}
                <motion.g
                    stroke={INK}
                    strokeWidth="1.6"
                    animate={{ opacity: houseSolid ? 1 : 0.25 }}
                    transition={transitionSmooth}
                >
                    <path
                        d="M12 798 C 44 762, 74 776, 66 806 C 48 820, 20 816, 12 798 Z"
                        fill="#2C7A5E"
                    />
                    <path
                        d="M716 802 C 744 762, 782 778, 770 812 C 748 824, 712 818, 716 802 Z"
                        fill="#1F7A56"
                    />
                </motion.g>
            </svg>
        </motion.div>
    );
}
