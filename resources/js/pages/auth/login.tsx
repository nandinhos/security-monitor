import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Lock, Mail } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import AuthLayout from '@/layouts/auth-layout';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            title="Acesse o painel"
            description="Entre com suas credenciais para acompanhar os alertas de CVE"
        >
            <Head title="Entrar · Sentinel CVE" />

            {status && (
                <div className="mb-4 rounded-2xl bg-[#1094681f] px-4 py-2.5 text-center text-[13px] font-semibold text-[#0b6e4e]">
                    {status}
                </div>
            )}

            <form className="flex flex-col gap-4" onSubmit={submit}>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-[12.5px] font-semibold text-[#171e32]">
                        E-mail
                    </label>
                    <div className="sg-inset flex h-12 items-center gap-2.5 rounded-full px-4 transition-all focus-within:ring-2 focus-within:ring-[#148bff80]">
                        <Mail className="h-4 w-4 shrink-0 text-[#616c81]" />
                        <input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="voce@exemplo.com"
                            className="w-full border-0 bg-transparent text-[14px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                        />
                    </div>
                    <InputError message={errors.email} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label htmlFor="password" className="text-[12.5px] font-semibold text-[#171e32]">
                            Senha
                        </label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-[12px] font-semibold text-[#075fce] hover:underline"
                                tabIndex={5}
                            >
                                Esqueci minha senha
                            </Link>
                        )}
                    </div>
                    <div className="sg-inset flex h-12 items-center gap-2.5 rounded-full px-4 transition-all focus-within:ring-2 focus-within:ring-[#148bff80]">
                        <Lock className="h-4 w-4 shrink-0 text-[#616c81]" />
                        <input
                            id="password"
                            type="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Sua senha"
                            className="w-full border-0 bg-transparent text-[14px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                        />
                    </div>
                    <InputError message={errors.password} />
                </div>

                <label htmlFor="remember" className="mt-1 flex cursor-pointer items-center gap-2.5 select-none">
                    <input
                        id="remember"
                        name="remember"
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        tabIndex={3}
                        className="h-4 w-4 accent-[#0869e8]"
                    />
                    <span className="text-[13px] font-medium text-[#3b465e]">Lembrar de mim</span>
                </label>

                <button
                    type="submit"
                    tabIndex={4}
                    disabled={processing}
                    className="sg-btn sg-btn-primary mt-2 h-12 w-full text-[14px]"
                >
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Entrar no Sentinel
                </button>

                <p className="mt-2 text-center text-[13px] text-[#616c81]">
                    Ainda não tem conta?{' '}
                    <Link href={route('register')} className="font-semibold text-[#075fce] hover:underline" tabIndex={6}>
                        Criar conta
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
