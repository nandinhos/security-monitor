import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="sg-body flex min-h-svh flex-col items-center justify-center px-4 py-10">
            <div className="w-full max-w-[440px]">
                <div className="mb-6 flex flex-col items-center gap-3 text-center">
                    <Link
                        href={route('home')}
                        className="sg-active grid h-14 w-14 place-items-center rounded-[20px] transition hover:-translate-y-0.5"
                        aria-label="Sentinel CVE"
                    >
                        <ShieldCheck className="h-7 w-7" />
                    </Link>
                    <div>
                        <strong className="block text-[19px] font-[660] tracking-[-0.025em] text-[#171e32]">
                            Sentinel CVE
                        </strong>
                        <span className="block text-[12.5px] text-[#616c81]">
                            Monitoramento de segurança · Soft Glass UI
                        </span>
                    </div>
                </div>

                <div className="sg-raised p-7 sm:p-8">
                    {title && (
                        <div className="mb-6 text-center">
                            <h1 className="text-[22px] font-[660] tracking-[-0.025em] text-[#171e32]">{title}</h1>
                            {description && (
                                <p className="mt-1.5 text-[13.5px] text-[#616c81]">{description}</p>
                            )}
                        </div>
                    )}
                    {children}
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 text-[12px] text-[#616c81]">
                    <span className="h-2 w-2 rounded-full bg-[#12a072]" />
                    <span>122 projetos monitorados · Atualizações manuais</span>
                </div>
            </div>
        </div>
    );
}
