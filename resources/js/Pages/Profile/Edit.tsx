import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import PageHeader from '@/Components/PageHeader';
import {
    User as UserIcon,
    KeyRound,
    AlertTriangle,
    ShieldCheck,
    Mail,
    Building2,
    Calendar,
    ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/Components/ui/Card';
import { Badge } from '@/Components/ui/Badge';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import DeleteUserForm from './Partials/DeleteUserForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const user = usePage().props.auth.user;
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'danger'>('profile');
    const [avatarError, setAvatarError] = useState(false);

    const initials = user.name
        ? user.name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()
        : 'AD';

    return (
        <AuthenticatedLayout>
            <Head title="Pengaturan Profil - Athlete DPA" />

            <div className="space-y-6 pb-16 w-full">
                {/* Page Header */}
                <PageHeader
                    icon={UserIcon}
                    title={
                        <>
                            Pengaturan <span className="text-emerald-600 dark:text-emerald-400">Akun &amp; Profil</span>
                        </>
                    }
                    description="Kelola informasi identitas akun administrator, pembaruan kata sandi, dan preferensi keamanan sistem."
                />

                {/* 2-Column Settings Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* LEFT COLUMN: User Card & Navigation Tabs */}
                    <div className="lg:col-span-4 xl:col-span-3 space-y-4">
                        {/* Profile Summary Card */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden shadow-xs">
                            <div className="p-5 flex flex-col items-center text-center border-b border-slate-100 dark:border-zinc-800/80">
                                {/* Avatar */}
                                <div className="relative mb-3">
                                    {user.avatar_url && !avatarError ? (
                                        <img
                                            src={user.avatar_url}
                                            alt={user.name}
                                            onError={() => setAvatarError(true)}
                                            className="w-16 h-16 rounded-full object-cover aspect-square border-2 border-emerald-500/40 shadow-xs"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-extrabold text-xl flex items-center justify-center border-2 border-emerald-500/30 shadow-xs aspect-square">
                                            {initials}
                                        </div>
                                    )}
                                    <span
                                        className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950 flex items-center justify-center"
                                        title="Akun Aktif"
                                    />
                                </div>

                                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                                    {user.name}
                                </h2>
                                <p className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                    @{user.username || 'admin'}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 truncate max-w-full">
                                    {user.email}
                                </p>

                                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap justify-center">
                                    <Badge
                                        variant="outline"
                                        className="text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                                    >
                                        Administrator Sistem
                                    </Badge>
                                </div>
                            </div>

                            {/* Navigation Tabs Menu */}
                            <div className="p-2 space-y-1 bg-slate-50/50 dark:bg-zinc-900/30">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('profile')}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                                        activeTab === 'profile'
                                            ? 'bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-slate-200/80 dark:border-zinc-800 font-bold'
                                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100/70 dark:hover:bg-zinc-900/50 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <UserIcon size={14} className={activeTab === 'profile' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-500'} />
                                        <span>Informasi Profil</span>
                                    </div>
                                    <ChevronRight size={13} className={activeTab === 'profile' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveTab('security')}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                                        activeTab === 'security'
                                            ? 'bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-slate-200/80 dark:border-zinc-800 font-bold'
                                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100/70 dark:hover:bg-zinc-900/50 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <KeyRound size={14} className={activeTab === 'security' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-500'} />
                                        <span>Kata Sandi &amp; Keamanan</span>
                                    </div>
                                    <ChevronRight size={13} className={activeTab === 'security' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveTab('danger')}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                                        activeTab === 'danger'
                                            ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 shadow-2xs border border-red-200/80 dark:border-red-900/60 font-bold'
                                            : 'text-slate-600 dark:text-zinc-400 hover:bg-red-50/50 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-400'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <AlertTriangle size={14} className={activeTab === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-slate-400 dark:text-zinc-500'} />
                                        <span>Zona Bahaya</span>
                                    </div>
                                    <ChevronRight size={13} className={activeTab === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-slate-400'} />
                                </button>
                            </div>

                            {/* Institution Footer */}
                            <div className="p-3 border-t border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 text-[10.5px] text-slate-500 dark:text-zinc-400 space-y-1">
                                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-300">
                                    <Building2 size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>PKO Unesa x Olympus Training Surabaya</span>
                                </div>
                                <p className="leading-tight text-slate-400 dark:text-zinc-500 pl-4">
                                    Sistem Informasi Dynamic Postural Assessment
                                </p>
                            </div>
                        </Card>
                    </div>

                    {/* RIGHT COLUMN: Active Form Panels */}
                    <div className="lg:col-span-8 xl:col-span-9 space-y-6">
                        {activeTab === 'profile' && (
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                            />
                        )}

                        {activeTab === 'security' && (
                            <UpdatePasswordForm />
                        )}

                        {activeTab === 'danger' && (
                            <DeleteUserForm />
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
