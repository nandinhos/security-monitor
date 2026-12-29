import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Lock, Mail, User } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import AuthLayout from '@/layouts/auth-layout';

interface RegisterForm {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title="Criar conta" description="Configure seu acesso local ao Monitor de CVEs">
            <Head title="Criar conta · Sentinel CVE" />

            <form className="flex flex-col gap-4" onSubmit={submit}>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="name" className="text-[12.5px] font-semibold text-[#171e32]">
                        Nome
                    </label>
                    <div className="sg-inset flex h-12 items-center gap-2.5 rounded-full px-4 focus-within:ring-2 focus-within:ring-[#148bff80]">
                        <User className="h-4 w-4 shrink-0 text-[#616c81]" />
                        <input
                            id="name"
                            type="text"
                            required
                            autoFocus
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Seu nome"
                            className="w-full border-0 bg-transparent text-[14px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                        />
                    </div>
                    <InputError message={errors.name} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-[12.5px] font-semibold text-[#171e32]">
                        E-mail
                    </label>
                    <div className="sg-inset flex h-12 items-center gap-2.5 rounded-full px-4 focus-within:ring-2 focus-within:ring-[#148bff80]">
                        <Mail className="h-4 w-4 shrink-0 text-[#616c81]" />
                        <input
                            id="email"
                            type="email"
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="voce@exemplo.com"
                            className="w-full border-0 bg-transparent text-[14px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                        />
                    </div>
                    <InputError message={errors.email} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="password" className="text-[12.5px] font-semibold text-[#171e32]">
                        Senha
                    </label>
                    <div className="sg-inset flex h-12 items-center gap-2.5 rounded-full px-4 focus-within:ring-2 focus-within:ring-[#148bff80]">
                        <Lock className="h-4 w-4 shrink-0 text-[#616c81]" />
                        <input
                            id="password"
                            type="password"
                            required
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Mínimo 8 caracteres"
                            className="w-full border-0 bg-transparent text-[14px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                        />
                    </div>
                    <InputError message={errors.password} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="password_confirmation" className="text-[12.5px] font-semibold text-[#171e32]">
                        Confirmar senha
                    </label>
                    <div className="sg-inset flex h-12 items-center gap-2.5 rounded-full px-4 focus-within:ring-2 focus-within:ring-[#148bff80]">
                        <Lock className="h-4 w-4 shrink-0 text-[#616c81]" />
                        <input
                            id="password_confirmation"
                            type="password"
                            required
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Repita a senha"
                            className="w-full border-0 bg-transparent text-[14px] text-[#171e32] placeholder:text-[#616c81] focus:outline-none"
                        />
                    </div>
                    <InputError message={errors.password_confirmation} />
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="sg-btn sg-btn-primary mt-2 h-12 w-full text-[14px]"
                >
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Criar conta
                </button>

                <p className="mt-2 text-center text-[13px] text-[#616c81]">
                    Já tem conta?{' '}
                    <Link href={route('login')} className="font-semibold text-[#075fce] hover:underline">
                        Entrar
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
