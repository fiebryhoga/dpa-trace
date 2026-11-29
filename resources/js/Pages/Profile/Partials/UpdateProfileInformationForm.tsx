import React, { FormEventHandler } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { User as UserIcon, Mail, AtSign, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { Input } from '@/Components/ui/Input';
import { Label } from '@/Components/ui/Label';
import { Button } from '@/Components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/Card';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}: {
    mustVerifyEmail: boolean;
    status?: string;
    className?: string;
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name || '',
            username: user.username || '',
            email: user.email || '',
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <Card className={`border-slate-200/90 dark:border-zinc-800 dark:bg-zinc-950 shadow-xs ${className}`}>
            <CardHeader className="border-b border-slate-100 dark:border-zinc-800/80 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
                        <UserIcon size={16} />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                            Informasi Profil
                        </CardTitle>
                        <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">
                            Perbarui identitas profil pengguna, username login, dan alamat surel resmi.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-5">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Nama Lengkap */}
                        <div className="space-y-1.5">
                            <Label htmlFor="name" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                Nama Lengkap
                            </Label>
                            <Input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                autoComplete="name"
                                placeholder="Masukkan nama lengkap..."
                                leftIcon={<UserIcon size={14} />}
                                error={Boolean(errors.name)}
                            />
                            {errors.name && (
                                <p className="text-[11px] font-medium text-red-500 flex items-center gap-1 mt-1">
                                    <AlertCircle size={12} />
                                    <span>{errors.name}</span>
                                </p>
                            )}
                        </div>

                        {/* Username Login */}
                        <div className="space-y-1.5">
                            <Label htmlFor="username" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                Username Login
                            </Label>
                            <Input
                                id="username"
                                type="text"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''))}
                                required
                                autoComplete="username"
                                placeholder="username_login"
                                leftIcon={<AtSign size={14} />}
                                error={Boolean(errors.username)}
                            />
                            {errors.username && (
                                <p className="text-[11px] font-medium text-red-500 flex items-center gap-1 mt-1">
                                    <AlertCircle size={12} />
                                    <span>{errors.username}</span>
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="space-y-1.5">
                            <Label htmlFor="email" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                Alamat Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoComplete="email"
                                placeholder="nama@email.com"
                                leftIcon={<Mail size={14} />}
                                error={Boolean(errors.email)}
                            />
                            {errors.email && (
                                <p className="text-[11px] font-medium text-red-500 flex items-center gap-1 mt-1">
                                    <AlertCircle size={12} />
                                    <span>{errors.email}</span>
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Email Verification Banner */}
                    {mustVerifyEmail && user.email_verified_at === null && (
                        <div className="p-3 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs space-y-1">
                            <p className="font-semibold">Alamat email Anda belum terverifikasi.</p>
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="underline font-bold hover:text-amber-900 dark:hover:text-amber-200 cursor-pointer text-[11px]"
                            >
                                Klik di sini untuk mengirim ulang email verifikasi.
                            </Link>

                            {status === 'verification-link-sent' && (
                                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                                    Tautan verifikasi baru telah dikirim ke alamat email Anda.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Action Bar */}
                    <div className="pt-2 flex items-center gap-3">
                        <Button
                            type="submit"
                            variant="emerald"
                            size="default"
                            isLoading={processing}
                            className="shadow-xs cursor-pointer"
                        >
                            <Save size={13} className="mr-1.5" />
                            <span>Simpan Perubahan</span>
                        </Button>

                        {recentlySuccessful && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in duration-200">
                                <CheckCircle2 size={13} />
                                <span>Profil berhasil diperbarui.</span>
                            </span>
                        )}
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
