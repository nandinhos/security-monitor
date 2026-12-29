import { Head, Link } from '@inertiajs/react';
import { Bell, Check, Copy, RefreshCw, ShieldCheck, Terminal } from 'lucide-react';
import { useState } from 'react';

interface AlertItem {
    id: string;
    title: string;
    severity: 'critical' | 'high' | 'medium';
    score: string;
    stack: string;
    summary: string;
    command?: string;
}

const INITIAL_ALERTS: AlertItem[] = [
    {
        id: 'CVE-2026-109618',
        title: 'PHP 8.4.1 local abaixo do patch seguro',
        severity: 'critical',
        score: '9.2',
        stack: 'PHP',
        summary: 'Atualizações mínimas: PHP 8.5.12, 8.4.27, 8.3.36 ou 8.2.35 (junto com CVE-2026-109619).',
        command: 'php -v',
    },
    {
        id: 'CVE-2025-55182',
        title: 'React2Shell · RCE em Next.js / React 19',
        severity: 'critical',
        score: '10.0',
        stack: 'Next.js',
        summary: 'Revisar estoque_teste (^15.1.4), nexus (14.2.0) e pdf-web-nando (14.2.15).',
        command: 'npm install next@latest react@latest react-dom@latest',
    },
    {
        id: 'GHSA-cj62',
        title: 'Livewire 4.3.2–4.4.13 · RCE em paginação',
        severity: 'critical',
        score: '9.8',
        stack: 'Livewire',
        summary: 'Versão corrigida: 4.4.14. Projetos em Livewire 3.x não são afetados.',
        command: 'composer update livewire/livewire:^4.4.14',
    },
    {
        id: 'Laravel-2026',
        title: 'Advisories Laravel 2026 acumulados',
        severity: 'high',
        score: '8.1',
        stack: 'Laravel',
        summary: 'Mínimos seguros: 13.46.0 ou 12.77.0. Projeto nexus ainda está em ^11.0.',
        command: 'composer update laravel/framework',
    },
    {
        id: 'CVE-2026-48500',
        title: 'Filament · upload temporário e ações',
        severity: 'medium',
        score: '6.5',
        stack: 'Filament',
        summary: '17 projetos detectados. Revisar mínimos 4.17.1+ ou 5.12.1+.',
    },
];

const SEVERITY_MAP: Record<AlertItem['severity'], { label: string; bg: string; color: string; dot: string }> = {
    critical: { label: 'Crítica', bg: 'rgba(217, 45, 66, 0.12)', color: '#b41f36', dot: '#e12d47' },
    high: { label: 'Alta', bg: 'rgba(226, 109, 14, 0.13)', color: '#a84a06', dot: '#eb7211' },
    medium: { label: 'Média', bg: 'rgba(202, 148, 0, 0.14)', color: '#805c00', dot: '#d49b00' },
};

export default function Welcome() {
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');
    const [autoEmail, setAutoEmail] = useState(true);
    const [manualOnly, setManualOnly] = useState(true);

    const visibleAlerts = INITIAL_ALERTS.filter((a) => filter === 'all' || a.severity === filter);

    const copyCommand = async (id: string, command: string) => {
        try {
            await navigator.clipboard.writeText(command);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 1800);
        } catch {
            setCopiedId(null);
        }
    };

    return (
        <div className="sg-body min-h-screen">
            <Head title="Sentinel CVE · Soft Glass UI" />

            <main className="mx-auto w-[91%] max-w-[1220px] py-8 pb-20">
                {/* Barra superior em vidro */}
                <header
                    className="sg-glass mb-8 flex flex-wrap items-center justify-between gap-4 rounded-full px-5 py-3"
                    aria-label="Navegação principal"
                >
                    <div className="flex items-center gap-3">
                        <span className="sg-active grid h-10 w-10 place-items-center rounded-2xl">
                            <ShieldCheck className="h-5 w-5" />
                        </span>
                        <div>
                            <strong className="block text-[15px] leading-tight font-[660] tracking-[-0.02em] text-[#171e32]">
                                Sentinel CVE
                            </strong>
                            <span className="block text-[12px] text-[#616c81]">Soft Glass UI · Laravel 12 + React + Sail</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#1094681f] px-3.5 py-1.5 text-[12px] font-semibold text-[#0b6e4e]">
                            <span className="h-2 w-2 rounded-full bg-[#12a072]" />
                            122 projetos mapeados
                        </span>
                        <Link
                            href="/login"
                            className="sg-small-raised rounded-full px-4 py-2 text-[13px] font-semibold text-[#171e32] transition hover:-translate-y-0.5"
                        >
                            Entrar
                        </Link>
                    </div>
                </header>

                {/* Grade oficial 3 colunas (91%, max 1220px, gap 5%) */}
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-3 lg:gap-[5%]">
                    {/* Coluna Esquerda: Controles */}
                    <section className="flex flex-col gap-6">
                        <div className="sg-raised p-6">
                            <p className="text-[11px] font-bold tracking-[0.11em] text-[#075fce] uppercase">Panorama local</p>
                            <h1 className="mt-1 text-[28px] leading-tight font-[660] tracking-[-0.03em] text-[#171e32]">
                                Monitor de CVEs
                            </h1>
                            <p className="mt-2 text-[13.5px] text-[#616c81]">
                                Varredura automática em <code>/home/nandodev/projects</code> até a notificação. Atualizações sempre manuais.
                            </p>

                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#616c81]">Laravel</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em]">58</strong>
                                </div>
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#616c81]">React / Next</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em]">32</strong>
                                </div>
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#616c81]">Docker</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em]">77</strong>
                                </div>
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#b41f36]">Críticos</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em] text-[#b41f36]">3</strong>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="sg-active mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13.5px] font-semibold transition hover:-translate-y-0.5"
                            >
                                <RefreshCw className="h-4 w-4" />
                                Executar nova varredura
                            </button>
                        </div>

                        <div className="sg-raised p-6">
                            <h2 className="text-[15px] font-[660]">Regras de automação</h2>
                            <div className="mt-4 flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-[13.5px] font-semibold">Alerta por e-mail</div>
                                        <div className="text-[12px] text-[#616c81]">Mailpit ativo no Sail (:13825)</div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={autoEmail}
                                        onClick={() => setAutoEmail((v) => !v)}
                                        className={`relative h-7 w-12 rounded-full transition ${autoEmail ? 'sg-active' : 'sg-inset'}`}
                                    >
                                        <span
                                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                                autoEmail ? 'translate-x-6' : 'translate-x-1'
                                            }`}
                                        />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-[#72829e26] pt-3">
                                    <div>
                                        <div className="text-[13.5px] font-semibold">Trava manual</div>
                                        <div className="text-[12px] text-[#616c81]">Sem auto-update nos projetos</div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={manualOnly}
                                        onClick={() => setManualOnly((v) => !v)}
                                        className={`relative h-7 w-12 rounded-full transition ${manualOnly ? 'sg-active' : 'sg-inset'}`}
                                    >
                                        <span
                                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                                manualOnly ? 'translate-x-6' : 'translate-x-1'
                                            }`}
                                        />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Coluna Central: Feed de CVEs */}
                    <section className="flex flex-col gap-5 lg:col-span-2">
                        <div className="sg-raised p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-bold tracking-[0.11em] text-[#075fce] uppercase">
                                        Firecrawl MCP · 1ª varredura
                                    </p>
                                    <h2 className="text-[20px] font-[660] tracking-[-0.02em]">Alertas encontrados no workspace</h2>
                                </div>

                                <div className="sg-inset inline-flex gap-1 rounded-full p-1">
                                    {(['all', 'critical', 'high', 'medium'] as const).map((key) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => setFilter(key)}
                                            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${
                                                filter === key ? 'sg-active' : 'text-[#616c81] hover:text-[#171e32]'
                                            }`}
                                        >
                                            {key === 'all' ? 'Todos' : SEVERITY_MAP[key].label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-5 flex flex-col gap-3.5">
                                {visibleAlerts.map((alert) => {
                                    const sev = SEVERITY_MAP[alert.severity];
                                    return (
                                        <article key={alert.id} className="sg-small-raised rounded-[20px] p-4">
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-[11.5px] font-bold text-[#075fce]">{alert.id}</span>
                                                        <span className="text-[11.5px] text-[#616c81]">· {alert.stack}</span>
                                                    </div>
                                                    <h3 className="mt-0.5 text-[15px] font-[660] text-[#171e32]">{alert.title}</h3>
                                                </div>
                                                <span
                                                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                                                    style={{ backgroundColor: sev.bg, color: sev.color }}
                                                >
                                                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: sev.dot }} />
                                                    {alert.score} {sev.label}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-[13px] text-[#4b566e]">{alert.summary}</p>

                                            {alert.command && (
                                                <div className="sg-small-raised mt-3 flex items-center justify-between gap-3 rounded-full px-4 py-2">
                                                    <code className="flex items-center gap-2 overflow-x-auto text-[12px] text-[#171e32]">
                                                        <Terminal className="h-3.5 w-3.5 shrink-0 text-[#075fce]" />
                                                        {alert.command}
                                                    </code>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyCommand(alert.id, alert.command!)}
                                                        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold text-[#075fce] hover:bg-[#0869e814]"
                                                    >
                                                        {copiedId === alert.id ? (
                                                            <>
                                                                <Check className="h-3.5 w-3.5" />
                                                                Copiado
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3.5 w-3.5" />
                                                                Copiar
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="sg-raised flex flex-wrap items-center justify-between gap-4 p-5">
                            <div className="flex items-center gap-3">
                                <span
                                    className="grid h-10 w-10 place-items-center rounded-2xl text-white"
                                    style={{ background: 'var(--sg-island)' }}
                                >
                                    <Bell className="h-4 w-4 text-[#79c4ff]" />
                                </span>
                                <div>
                                    <strong className="block text-[14px] font-[660]">Backlog: Notificação via Telegram</strong>
                                    <span className="text-[12.5px] text-[#616c81]">
                                        Bot API + fila Redis prontos para plugar após e-mail via Mailpit.
                                    </span>
                                </div>
                            </div>
                            <span className="sg-inset rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#616c81]">
                                Planejado
                            </span>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}
