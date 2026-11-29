import React, { FormEventHandler, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    Lock,
    KeyRound,
    ShieldCheck,
    Eye,
    EyeOff,
    Save,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { Input } from '@/Components/ui/Input';
import { Label } from '@/Components/ui/Label';
import { Button } from '@/Components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/Card';

export default function UpdatePasswordForm({
    className = '',
}: {
    className?: string;
}) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errs) => {
                if (errs.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errs.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <Card className={`border-slate-200/90 dark:border-zinc-800 dark:bg-zinc-950 shadow-xs ${className}`}>
            <CardHeader className="border-b border-slate-100 dark:border-zinc-800/80 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
                        <KeyRound size={16} />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                            Keamanan &amp; Kata Sandi
                        </CardTitle>
                        <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">
                            Perbarui kata sandi akun secara berkala untuk menjaga keamanan akses sistem.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-5">
                <form onSubmit={updatePassword} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Current Password */}
                        <div className="space-y-1.5">
                            <Label htmlFor="current_password" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                Kata Sandi Saat Ini
                            </Label>
                            <Input
                                id="current_password"
                                ref={currentPasswordInput}
                                type={showCurrentPassword ? 'text' : 'password'}
                                value={data.current_password}
                                onChange={(e) => setData('current_password', e.target.value)}
                                autoComplete="current-password"
                                placeholder="Kata sandi saat ini..."
                                leftIcon={<Lock size={14} />}
                                rightIcon={
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                                        tabIndex={-1}
                                        title={showCurrentPassword ? 'Sembunyikan' : 'Tampilkan'}
                                    >
                                        {showCurrentPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                                    </button>
                                }
                                error={Boolean(errors.current_password)}
                            />
                            {errors.current_password && (
                                <p className="text-[11px] font-medium text-red-500 flex items-center gap-1 mt-1">
                                    <AlertCircle size={12} />
                                    <span>{errors.current_password}</span>
                                </p>
                            )}
                        </div>

                        {/* New Password */}
                        <div className="space-y-1.5">
                            <Label htmlFor="password" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                Kata Sandi Baru
                            </Label>
                            <Input
                                id="password"
                                ref={passwordInput}
                                type={showNewPassword ? 'text' : 'password'}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoComplete="new-password"
                                placeholder="Minimal 8 karakter..."
                                leftIcon={<KeyRound size={14} />}
                                rightIcon={
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                                        tabIndex={-1}
                                        title={showNewPassword ? 'Sembunyikan' : 'Tampilkan'}
                                    >
                                        {showNewPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                                    </button>
                                }
                                error={Boolean(errors.password)}
                            />
                            {errors.password && (
                                <p className="text-[11px] font-medium text-red-500 flex items-center gap-1 mt-1">
                                    <AlertCircle size={12} />
                                    <span>{errors.password}</span>
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1.5">
                            <Label htmlFor="password_confirmation" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                                Konfirmasi Kata Sandi
                            </Label>
                            <Input
                                id="password_confirmation"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                autoComplete="new-password"
                                placeholder="Ulangi kata sandi baru..."
                                leftIcon={<ShieldCheck size={14} />}
                                rightIcon={
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                                        tabIndex={-1}
                                        title={showConfirmPassword ? 'Sembunyikan' : 'Tampilkan'}
                                    >
                                        {showConfirmPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                                    </button>
                                }
                                error={Boolean(errors.password_confirmation)}
                            />
                            {errors.password_confirmation && (
                                <p className="text-[11px] font-medium text-red-500 flex items-center gap-1 mt-1">
                                    <AlertCircle size={12} />
                                    <span>{errors.password_confirmation}</span>
                                </p>
                            )}
                        </div>
                    </div>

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
                            <span>Perbarui Kata Sandi</span>
                        </Button>

                        {recentlySuccessful && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in duration-200">
                                <CheckCircle2 size={13} />
                                <span>Kata sandi berhasil diperbarui.</span>
                            </span>
                        )}
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
