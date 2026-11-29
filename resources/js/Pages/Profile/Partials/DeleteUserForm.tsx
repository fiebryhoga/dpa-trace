import React, { FormEventHandler, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { AlertTriangle, Trash2, Lock, Eye, EyeOff, X } from 'lucide-react';
import Modal from '@/Components/Modal';
import { Input } from '@/Components/ui/Input';
import { Label } from '@/Components/ui/Label';
import { Button } from '@/Components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/Card';

export default function DeleteUserForm({
    className = '',
}: {
    className?: string;
}) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    return (
        <Card className={`border-red-200/80 dark:border-red-950/70 bg-red-50/20 dark:bg-red-950/10 shadow-xs ${className}`}>
            <CardHeader className="border-b border-red-100 dark:border-red-950/40 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-500/20 shrink-0">
                        <AlertTriangle size={16} />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-bold text-red-900 dark:text-red-300">
                            Zona Bahaya: Hapus Akun
                        </CardTitle>
                        <CardDescription className="text-xs text-red-700/80 dark:text-red-400/80">
                            Tindakan ini permanen. Semua data akun dan kredensial login akan dihapus dari sistem.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-5 space-y-4">
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Setelah akun Anda dihapus, seluruh sumber daya dan data yang terkait akan dinonaktifkan secara permanen. Pastikan Anda telah mengunduh atau mencadangkan seluruh data laporan penting sebelum melanjutkan.
                </p>

                <div>
                    <Button
                        type="button"
                        variant="destructive"
                        size="default"
                        onClick={confirmUserDeletion}
                        className="cursor-pointer"
                    >
                        <Trash2 size={13} className="mr-1.5" />
                        <span>Hapus Akun Ini</span>
                    </Button>
                </div>
            </CardContent>

            {/* Modal Konfirmasi Hapus Akun */}
            <Modal show={confirmingUserDeletion} onClose={closeModal} maxWidth="md">
                <form onSubmit={deleteUser} className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-500/20 shrink-0">
                                <AlertTriangle size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Konfirmasi Hapus Akun
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-zinc-400">
                                    Apakah Anda yakin ingin menghapus akun ini secara permanen?
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={closeModal}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer p-1"
                        >
                            <X size={15} />
                        </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        Masukkan kata sandi akun Anda untuk memvalidasi dan memproses tindakan penghapusan akun administrator.
                    </p>

                    <div className="space-y-1.5 pt-1">
                        <Label htmlFor="delete-account-password" required className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                            Kata Sandi Validasi
                        </Label>
                        <Input
                            id="delete-account-password"
                            ref={passwordInput}
                            type={showPassword ? 'text' : 'password'}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Ketik kata sandi Anda..."
                            leftIcon={<Lock size={14} />}
                            rightIcon={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                                </button>
                            }
                            error={Boolean(errors.password)}
                            autoFocus
                        />
                        {errors.password && (
                            <p className="text-[11px] font-medium text-red-500 mt-1">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
                        <Button
                            type="button"
                            variant="outline"
                            size="default"
                            onClick={closeModal}
                            className="cursor-pointer"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            size="default"
                            disabled={processing}
                            isLoading={processing}
                            className="cursor-pointer"
                        >
                            <Trash2 size={13} className="mr-1.5" />
                            <span>Hapus Akun Sekarang</span>
                        </Button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
}
