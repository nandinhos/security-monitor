import { Head, router } from '@inertiajs/react';
import {
    Bell,
    Check,
    Copy,
    ExternalLink,
    FolderGit2,
    LogOut,
    RefreshCw,
    Search,
    ShieldAlert,
    ShieldCheck,
    Terminal,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface AlertItem {
    id: number;
    external_id: string;
    project_name: string;
    stack: string;
    package_name: string;
    detected_version: string | null;
    fixed_version: string | null;
    severity: 'critical' | 'high' | 'medium' | 'low';
    cvss_score: number | null;
    title: string;
    summary: string;
    remediation_command: string | null;
    source_url: string | null;
    status: 'open' | 'acknowledged' | 'resolved';
    notified_at: string | null;
}

interface ProjectRow {
    id: number;
    name: string;
    stacks: string[];
    primary_versions: Record<string, string>;
    docker_images: string[];
    has_critical: boolean;
    open_alerts_count: number;
    resolved_alerts_count: number;
    last_scanned_at: string | null;
}

interface StackVersionItem {
    package: string;
    version: string;
    count: number;
    at_risk_projects: number;
}

interface DashboardProps {
    stats: {
        total_dirs: number;
        classified: number;
        laravel: number;
        react_next: number;
        docker: number;
        critical_open: number;
    };
    alerts: AlertItem[];
    projects: ProjectRow[];
    stackVersions: StackVersionItem[];
    lastRun: {
        status: string;
        summary: string;
        emails_sent: number;
        finished_at: string | null;
    } | null;
    mailpitUrl: string;
}

const SEVERITY_MAP: Record<AlertItem['severity'], { label: string; bg: string; color: string; dot: string }> = {
    critical: { label: 'Crítica', bg: 'rgba(217, 45, 66, 0.12)', color: '#b41f36', dot: '#e12d47' },
    high: { label: 'Alta', bg: 'rgba(226, 109, 14, 0.13)', color: '#a84a06', dot: '#eb7211' },
    medium: { label: 'Média', bg: 'rgba(202, 148, 0, 0.14)', color: '#805c00', dot: '#d49b00' },
    low: { label: 'Baixa', bg: 'rgba(8, 105, 232, 0.11)', color: '#0753b8', dot: '#0869e8' },
};

export default function Dashboard({ stats, alerts, projects, stackVersions, lastRun, mailpitUrl }: DashboardProps) {
    const [activeTab, setActiveTab] = useState<'alerts' | 'projects'>('alerts');
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');
    const [search, setSearch] = useState('');
    const [projectSearch, setProjectSearch] = useState('');
    const [onlyAtRisk, setOnlyAtRisk] = useState(false);
    const [showResolved, setShowResolved] = useState(false);
    const [autoEmail, setAutoEmail] = useState(true);
    const [manualOnly, setManualOnly] = useState(true);
    const [scanning, setScanning] = useState(false);

    const visibleAlerts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return alerts.filter((a) => {
            if (!showResolved && a.status === 'resolved') return false;
            if (filter !== 'all' && a.severity !== filter) return false;
            if (!q) return true;
            return (
                a.external_id.toLowerCase().includes(q) ||
                a.project_name.toLowerCase().includes(q) ||
                a.stack.toLowerCase().includes(q) ||
                a.title.toLowerCase().includes(q)
            );
        });
    }, [alerts, filter, search, showResolved]);

    const visibleProjects = useMemo(() => {
        const q = projectSearch.trim().toLowerCase();
        return projects.filter((p) => {
            if (onlyAtRisk && p.open_alerts_count === 0) return false;
            if (!q) return true;
            const versionText = Object.entries(p.primary_versions)
                .map(([k, v]) => `${k} ${v}`)
                .join(' ')
                .toLowerCase();
            return (
                p.name.toLowerCase().includes(q) ||
                p.stacks.join(' ').toLowerCase().includes(q) ||
                versionText.includes(q)
            );
        });
    }, [projects, projectSearch, onlyAtRisk]);

    const runScan = () => {
        setScanning(true);
        router.post(
            route('scans.store'),
            {},
            {
                preserveScroll: true,
                onFinish: () => setScanning(false),
            },
        );
    };

    const copyCommand = async (id: number, command: string) => {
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
            <Head title="Painel · Sentinel CVE" />

            <main className="mx-auto w-[91%] max-w-[1220px] py-8 pb-20">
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

                    <div className="sg-inset inline-flex gap-1 rounded-full p-1" role="tablist" aria-label="Abas do painel">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'alerts'}
                            onClick={() => setActiveTab('alerts')}
                            className={`sg-pill-tab inline-flex items-center gap-1.5 px-4 py-1.5 text-[12.5px] font-semibold ${
                                activeTab === 'alerts' ? 'sg-active' : 'text-[#616c81] hover:text-[#171e32]'
                            }`}
                        >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Alertas
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'projects'}
                            onClick={() => setActiveTab('projects')}
                            className={`sg-pill-tab inline-flex items-center gap-1.5 px-4 py-1.5 text-[12.5px] font-semibold ${
                                activeTab === 'projects' ? 'sg-active' : 'text-[#616c81] hover:text-[#171e32]'
                            }`}
                        >
                            <FolderGit2 className="h-3.5 w-3.5" />
                            Projetos &amp; Stacks
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <a
                            href={mailpitUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="sg-btn sg-btn-raised h-9 px-3.5 text-[12.5px] no-underline"
                        >
                            Mailpit
                            <ExternalLink className="h-3.5 w-3.5 text-[#075fce]" />
                        </a>
                        <button
                            type="button"
                            onClick={() => router.post(route('logout'))}
                            className="sg-btn sg-btn-raised h-9 px-4 text-[13px]"
                        >
                            <LogOut className="h-3.5 w-3.5 text-[#075fce]" />
                            Sair
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 gap-7 lg:grid-cols-3 lg:gap-[5%]">
                    <section className="flex flex-col gap-6">
                        <div className="sg-raised p-6">
                            <p className="text-[11px] font-bold tracking-[0.11em] text-[#075fce] uppercase">Panorama local</p>
                            <h1 className="mt-1 text-[28px] leading-tight font-[660] tracking-[-0.03em] text-[#171e32]">
                                Monitor de CVEs
                            </h1>
                            <p className="mt-2 text-[13.5px] text-[#616c81]">
                                Leitura somente em modo seguro (<code>:ro</code>). Alertas só viram resolvidos quando a <strong>varredura real</strong> confirma a atualização.
                            </p>

                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#616c81]">Laravel</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em]">{stats.laravel}</strong>
                                </div>
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#616c81]">React / Next</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em]">{stats.react_next}</strong>
                                </div>
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#616c81]">Docker</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em]">{stats.docker}</strong>
                                </div>
                                <div className="sg-inset p-3.5">
                                    <span className="block text-[11.5px] text-[#b41f36]">Críticos abertos</span>
                                    <strong className="mt-1 block text-[26px] font-[630] tracking-[-0.04em] text-[#b41f36]">
                                        {stats.critical_open}
                                    </strong>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={runScan}
                                disabled={scanning}
                                className="sg-btn sg-btn-primary mt-5 h-11 w-full text-[13.5px]"
                            >
                                <RefreshCw className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
                                {scanning ? 'Varrendo projetos...' : 'Reverificar workspace'}
                            </button>

                            {lastRun && (
                                <p className="mt-3 text-[12px] text-[#616c81]">
                                    Última execução {lastRun.finished_at ?? 'agora'}: {lastRun.summary}
                                </p>
                            )}
                        </div>

                        <div className="sg-raised p-6">
                            <h2 className="text-[15px] font-[660]">Regras e filtros</h2>
                            <div className="mt-4 flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-[13.5px] font-semibold">Alerta por e-mail</div>
                                        <div className="text-[12px] text-[#616c81]">Mailpit ativo no Sail (:13825)</div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-label="Ativar alerta por e-mail"
                                        aria-checked={autoEmail}
                                        onClick={() => setAutoEmail((v) => !v)}
                                        className="sg-switch"
                                    >
                                        <span className="sg-switch-thumb" />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-[#72829e26] pt-3">
                                    <div>
                                        <div className="text-[13.5px] font-semibold">Trava manual</div>
                                        <div className="text-[12px] text-[#616c81]">Zero falso positivo no botão</div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-label="Manter atualizações manuais"
                                        aria-checked={manualOnly}
                                        onClick={() => setManualOnly((v) => !v)}
                                        className="sg-switch"
                                    >
                                        <span className="sg-switch-thumb" />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-[#72829e26] pt-3">
                                    <div>
                                        <div className="text-[13.5px] font-semibold">Exibir resolvidos</div>
                                        <div className="text-[12px] text-[#616c81]">Cards em verde claro</div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-label="Exibir alertas resolvidos"
                                        aria-checked={showResolved}
                                        onClick={() => setShowResolved((v) => !v)}
                                        className="sg-switch"
                                    >
                                        <span className="sg-switch-thumb" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="flex flex-col gap-5 lg:col-span-2">
                        {activeTab === 'alerts' ? (
                            <div className="sg-raised p-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-bold tracking-[0.11em] text-[#075fce] uppercase">
                                            PostgreSQL · Resolução apenas via varredura
                                        </p>
                                        <h2 className="text-[20px] font-[660] tracking-[-0.02em]">
                                            Alertas no workspace ({visibleAlerts.length})
                                        </h2>
                                    </div>

                                    <div className="sg-inset inline-flex gap-1 rounded-full p-1">
                                        {(['all', 'critical', 'high', 'medium'] as const).map((key) => (
                                            <button
                                                key={key}
                                                type="button"
                                                onClick={() => setFilter(key)}
                                                className={`sg-pill-tab px-3 py-1.5 text-[12px] font-semibold ${
                                                    filter === key ? 'sg-active' : 'text-[#616c81] hover:text-[#171e32]'
                                                }`}
                                            >
                                                {key === 'all' ? 'Todos' : SEVERITY_MAP[key].label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="sg-inset mt-4 flex h-11 items-center gap-2.5 rounded-full px-4 focus-within:ring-2 focus-within:ring-[#148bff80]">
                                    <Search className="h-4 w-4 shrink-0 text-[#616c81]" />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Filtrar por projeto, stack ou ID de CVE..."
                                        className="w-full border-0 bg-transparent text-[13.5px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                                    />
                                </div>

                                <div className="mt-5 flex flex-col gap-3.5">
                                    {visibleAlerts.length === 0 ? (
                                        <div className="sg-inset rounded-[20px] p-8 text-center text-[13.5px] text-[#616c81]">
                                            Nenhum alerta encontrado para os filtros atuais.
                                        </div>
                                    ) : (
                                        visibleAlerts.map((alert) => {
                                            const sev = SEVERITY_MAP[alert.severity] ?? SEVERITY_MAP.low;
                                            const isResolved = alert.status === 'resolved';
                                            return (
                                                <article
                                                    key={alert.id}
                                                    className={`sg-small-raised sg-alert-card rounded-[20px] p-4 ${
                                                        isResolved ? 'sg-alert-resolved' : ''
                                                    }`}
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="font-mono text-[11.5px] font-bold text-[#075fce]">
                                                                    {alert.external_id}
                                                                </span>
                                                                <span className="text-[11.5px] font-semibold text-[#3b465e]">
                                                                    · {alert.project_name}
                                                                </span>
                                                                <span className="text-[11.5px] text-[#616c81]">· {alert.stack}</span>
                                                            </div>
                                                            <h3 className="mt-0.5 text-[15px] font-[660] text-[#171e32]">{alert.title}</h3>
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {isResolved ? (
                                                                <span
                                                                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                                                                    style={{ backgroundColor: 'var(--sg-ok-bg)', color: 'var(--sg-ok-ink)' }}
                                                                >
                                                                    <span
                                                                        className="h-1.5 w-1.5 rounded-full"
                                                                        style={{ backgroundColor: 'var(--sg-ok-dot)' }}
                                                                    />
                                                                    Resolvido na varredura
                                                                </span>
                                                            ) : (
                                                                <span
                                                                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                                                                    style={{ backgroundColor: sev.bg, color: sev.color }}
                                                                >
                                                                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: sev.dot }} />
                                                                    {alert.cvss_score ? `${alert.cvss_score.toFixed(1)} ` : ''}
                                                                    {sev.label}
                                                                </span>
                                                            )}

                                                            {alert.source_url && (
                                                                <a
                                                                    href={alert.source_url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="sg-pill-tab sg-small-raised inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#075fce] no-underline"
                                                                >
                                                                    Ver correção
                                                                    <ExternalLink className="h-3 w-3" />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <p className="mt-2 text-[13px] text-[#4b566e]">{alert.summary}</p>

                                                    {alert.remediation_command && (
                                                        <div className="sg-small-raised mt-3 flex items-center justify-between gap-3 rounded-full px-4 py-2">
                                                            <code className="flex items-center gap-2 overflow-x-auto text-[12px] text-[#171e32]">
                                                                <Terminal className="h-3.5 w-3.5 shrink-0 text-[#075fce]" />
                                                                {alert.remediation_command}
                                                            </code>
                                                            <button
                                                                type="button"
                                                                onClick={() => copyCommand(alert.id, alert.remediation_command!)}
                                                                className="sg-pill-tab inline-flex shrink-0 items-center gap-1 px-2.5 py-1 text-[11.5px] font-bold text-[#075fce] hover:bg-[#0869e814]"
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
                                        })
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="sg-raised p-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-bold tracking-[0.11em] text-[#075fce] uppercase">
                                            Inventário completo · Versões exatas
                                        </p>
                                        <h2 className="text-[20px] font-[660] tracking-[-0.02em]">
                                            Projetos &amp; Stacks ({visibleProjects.length})
                                        </h2>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setOnlyAtRisk((v) => !v)}
                                        className={`sg-pill-tab px-3.5 py-1.5 text-[12px] font-semibold ${
                                            onlyAtRisk ? 'sg-active' : 'sg-small-raised text-[#3b465e]'
                                        }`}
                                    >
                                        {onlyAtRisk ? 'Mostrando só com alertas' : 'Filtrar só com alertas'}
                                    </button>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {stackVersions.slice(0, 12).map((sv) => (
                                        <button
                                            key={`${sv.package}-${sv.version}`}
                                            type="button"
                                            onClick={() => setProjectSearch(sv.version)}
                                            className="sg-pill-tab sg-small-raised inline-flex items-center gap-1.5 px-3 py-1 text-[11.5px] font-semibold text-[#171e32]"
                                        >
                                            <span className="text-[#075fce]">{sv.package.split('/').pop()}</span>
                                            <code className="font-mono text-[11px] text-[#3b465e]">{sv.version}</code>
                                            <span className="rounded-full bg-[#0869e817] px-1.5 py-0.5 text-[10.5px] font-bold text-[#075fce]">
                                                {sv.count}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <div className="sg-inset mt-4 flex h-11 items-center gap-2.5 rounded-full px-4 focus-within:ring-2 focus-within:ring-[#148bff80]">
                                    <Search className="h-4 w-4 shrink-0 text-[#616c81]" />
                                    <input
                                        type="search"
                                        value={projectSearch}
                                        onChange={(e) => setProjectSearch(e.target.value)}
                                        placeholder="Buscar projeto, stack ou versão (ex.: 14.2.0, ^11.0, livewire)..."
                                        className="w-full border-0 bg-transparent text-[13.5px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                                    />
                                </div>

                                <div className="mt-5 flex flex-col gap-3">
                                    {visibleProjects.map((proj) => {
                                        const hasAlerts = proj.open_alerts_count > 0;
                                        return (
                                            <article
                                                key={proj.id}
                                                className={`sg-small-raised sg-alert-card rounded-[20px] p-4 ${
                                                    !hasAlerts && proj.resolved_alerts_count > 0 ? 'sg-alert-resolved' : ''
                                                }`}
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <h3 className="text-[15px] font-[660] text-[#171e32]">{proj.name}</h3>
                                                        <div className="mt-1 flex flex-wrap gap-1.5">
                                                            {proj.stacks.map((s) => (
                                                                <span
                                                                    key={s}
                                                                    className="rounded-full bg-[#e4ebf7] px-2 py-0.5 text-[11px] font-semibold text-[#3b465e]"
                                                                >
                                                                    {s}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {hasAlerts ? (
                                                        <span
                                                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                                                            style={{
                                                                backgroundColor: proj.has_critical
                                                                    ? 'rgba(217, 45, 66, 0.12)'
                                                                    : 'rgba(226, 109, 14, 0.13)',
                                                                color: proj.has_critical ? '#b41f36' : '#a84a06',
                                                            }}
                                                        >
                                                            <span
                                                                className="h-1.5 w-1.5 rounded-full"
                                                                style={{ backgroundColor: proj.has_critical ? '#e12d47' : '#eb7211' }}
                                                            />
                                                            {proj.open_alerts_count} alerta{proj.open_alerts_count > 1 ? 's' : ''}
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                                                            style={{ backgroundColor: 'var(--sg-ok-bg)', color: 'var(--sg-ok-ink)' }}
                                                        >
                                                            <span
                                                                className="h-1.5 w-1.5 rounded-full"
                                                                style={{ backgroundColor: 'var(--sg-ok-dot)' }}
                                                            />
                                                            Sem alertas abertos
                                                        </span>
                                                    )}
                                                </div>

                                                {Object.keys(proj.primary_versions).length > 0 && (
                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {Object.entries(proj.primary_versions).map(([pkg, ver]) => (
                                                            <code
                                                                key={pkg}
                                                                className="rounded-lg bg-white/60 px-2 py-0.5 font-mono text-[11px] text-[#171e32]"
                                                            >
                                                                {pkg}: <strong>{ver}</strong>
                                                            </code>
                                                        ))}
                                                    </div>
                                                )}
                                            </article>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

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
                                        Variáveis reservadas em <code>config/sentinel.php</code> para plugar Bot API após e-mail.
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
