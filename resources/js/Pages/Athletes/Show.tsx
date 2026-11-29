import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageHeader from '@/Components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/Card';
import { Button } from '@/Components/ui/Button';
import { Badge } from '@/Components/ui/Badge';
import {
    ArrowLeft,
    Edit3,
    PlusCircle,
    Activity,
    Shield,
    ChevronRight,
    AlertCircle,
    User,
    Trash2,
} from 'lucide-react';

import AthleteTrainingCalendar from '@/Components/AthleteTrainingCalendar';
import { TrainingProgram } from '@/types';

interface Compensation {
    id: number;
    name: string;
    category: string;
    checkpoint: string;
}

interface Detail {
    id: number;
    severity: 'Mild' | 'Moderate' | 'Severe';
    side: 'Left' | 'Right' | 'Bilateral';
    specific_note?: string;
    compensation: Compensation;
}

interface Assessment {
    id: number;
    assessment_date: string;
    current_height_cm?: number;
    current_weight_kg?: number;
    notes?: string;
    assessor?: {
        name: string;
    };
    details: Detail[];
}

interface Athlete {
    id: number;
    athlete_code: string;
    full_name: string;
    gender: 'L' | 'P';
    age?: number;
    calculated_age?: number;
    height_cm?: number;
    weight_kg?: number;
    bmi?: number;
    bmi_category?: string;
    dominant_side: 'R' | 'L' | 'Bilateral';
    injury_history?: string;
    phone_number?: string;
    is_active: boolean;
    dpa_assessments: Assessment[];
    training_programs?: TrainingProgram[];
}

export default function AthleteShow({ athlete }: { athlete: Athlete }) {
    const handleDelete = () => {
        if (confirm(`Apakah Anda yakin ingin menghapus data atlet "${athlete.full_name}" (${athlete.athlete_code}) beserta seluruh riwayat asesmen DPA miliknya?`)) {
            router.delete(route('athletes.destroy', athlete.athlete_code || athlete.id));
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Athlete Profile: ${athlete.full_name} - Athlete DPA`} />

            <div className="space-y-6">
                <PageHeader
                    icon={User}
                    backUrl={route('athletes.index')}
                    backLabel="Daftar Atlet"
                    title={athlete.full_name}
                    description={
                        <span>
                            <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                {athlete.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                            </strong>
                            {athlete.age && ` • ${athlete.age} Tahun`}
                            {athlete.dominant_side && ` • Dominan: ${athlete.dominant_side === 'R' ? 'Kanan (R)' : athlete.dominant_side === 'L' ? 'Kiri (L)' : 'Bilateral'}`}
                        </span>
                    }
                    actions={
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleDelete}
                                className="gap-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-300 dark:hover:border-rose-800 rounded-md"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Hapus Atlet</span>
                            </Button>
                            <Link href={route('athletes.edit', athlete.athlete_code || athlete.id)}>
                                <Button variant="outline" size="sm" className="gap-1.5 text-xs rounded-md">
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit Profil</span>
                                </Button>
                            </Link>
                            <Link href={route('dpa.athletes.show', athlete.athlete_code || athlete.id)}>
                                <Button size="sm" className="gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black rounded-md">
                                    <Activity className="h-3.5 w-3.5" />
                                    <span>Buka Analisis DPA</span>
                                </Button>
                            </Link>
                        </div>
                    }
                />

                {/* Main Profile Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Anthropometric & Medical Card */}
                    <div className="lg:col-span-4 space-y-4">
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
                            <CardHeader className="pb-3 border-b border-slate-100 dark:border-zinc-800/80">
                                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                    <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    <span>Anthropometry & Biometrics</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 pt-4">
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800">
                                        <span className="text-[10px] text-slate-400 block font-medium">Gender</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            {athlete.gender === 'L' ? 'Male' : 'Female'}
                                        </span>
                                    </div>

                                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800">
                                        <span className="text-[10px] text-slate-400 block font-medium">Age</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            {athlete.calculated_age ? `${athlete.calculated_age} Yrs` : '-'}
                                        </span>
                                    </div>

                                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800">
                                        <span className="text-[10px] text-slate-400 block font-medium">Height</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            {athlete.height_cm ? `${athlete.height_cm} cm` : '-'}
                                        </span>
                                    </div>

                                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800">
                                        <span className="text-[10px] text-slate-400 block font-medium">Weight</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            {athlete.weight_kg ? `${athlete.weight_kg} kg` : '-'}
                                        </span>
                                    </div>

                                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-semibold">Body Mass Index</span>
                                        <span className="text-xs font-bold text-slate-950 dark:text-white">
                                            {athlete.bmi ? `${athlete.bmi} (${athlete.bmi_category})` : '-'}
                                        </span>
                                    </div>

                                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800">
                                        <span className="text-[10px] text-slate-400 block font-medium">Dominant Side</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            {athlete.dominant_side === 'R' ? 'Right (R)' : athlete.dominant_side === 'L' ? 'Left (L)' : 'Bilateral'}
                                        </span>
                                    </div>
                                </div>

                                {athlete.injury_history && (
                                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                                        <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block mb-1 flex items-center gap-1.5">
                                            <AlertCircle className="h-3.5 w-3.5 text-slate-400" />
                                            <span>Medical History / Past Injuries:</span>
                                        </span>
                                        <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed bg-slate-50 dark:bg-zinc-900/50 p-2.5 rounded-md border border-slate-200/70 dark:border-zinc-800">
                                            {athlete.injury_history}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: DPA Assessment History */}
                    <div className="lg:col-span-8 space-y-4">
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800/80">
                                <div>
                                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                                        Dynamic Postural Assessment History
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-0.5">
                                        Recorded kinetic chain evaluations and corrective exercise regimens
                                    </CardDescription>
                                </div>
                                <Link href={route('dpa.athletes.show', athlete.athlete_code || athlete.id)}>
                                    <Button size="sm" className="h-8 text-xs gap-1.5 font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black shadow-xs">
                                        <PlusCircle className="h-3.5 w-3.5" />
                                        <span>Buka Evaluasi DPA</span>
                                    </Button>
                                </Link>
                            </CardHeader>

                            <CardContent className="space-y-4 pt-4">
                                {athlete.dpa_assessments.length === 0 ? (
                                    <div className="text-center py-10 space-y-2 border border-dashed border-emerald-500/30 rounded-lg bg-emerald-500/5">
                                        <Activity className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                                        <p className="text-xs text-slate-500">
                                            Belum ada sesi evaluasi DPA yang tercatat untuk atlet ini.
                                        </p>
                                        <Link href={route('dpa.athletes.show', athlete.athlete_code || athlete.id)}>
                                            <Button size="sm" variant="outline" className="text-xs">
                                                Input Evaluasi Awal
                                            </Button>
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {athlete.dpa_assessments.map((session, index) => {
                                            const totalDeviations = session.details.length;
                                            let riskBadge = <Badge variant="brand" className="font-bold">Low Risk ({totalDeviations} Deviations)</Badge>;

                                            if (totalDeviations >= 5) {
                                                riskBadge = <Badge variant="destructive" className="font-bold">High Risk ({totalDeviations} Deviations)</Badge>;
                                            } else if (totalDeviations >= 3) {
                                                riskBadge = <Badge variant="warning" className="font-bold">Moderate Risk ({totalDeviations} Deviations)</Badge>;
                                            }

                                            return (
                                                <div
                                                    key={session.id}
                                                    className="p-4 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:border-emerald-500/50 transition-all space-y-3 shadow-sm"
                                                >
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                        <div className="space-y-0.5">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs font-extrabold text-slate-900 dark:text-emerald-400">
                                                                    Session #{athlete.dpa_assessments.length - index}
                                                                </span>
                                                                <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                                                                <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                                                                    {new Date(session.assessment_date).toLocaleDateString('id-ID', {
                                                                        weekday: 'long',
                                                                        day: 'numeric',
                                                                        month: 'long',
                                                                        year: 'numeric',
                                                                    })}
                                                                </span>
                                                            </div>
                                                            {session.assessor && (
                                                                <p className="text-[11px] text-slate-400">
                                                                    Assessor: {session.assessor.name}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            {riskBadge}
                                                            <Link href={route('dpa.athletes.show', athlete.athlete_code || athlete.id)}>
                                                                <Button size="sm" variant="outline" className="h-8 text-xs gap-1">
                                                                    <span>Lihat Analisis</span>
                                                                    <ChevronRight className="h-3.5 w-3.5" />
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    </div>

                                                    {/* Detected Compensations Pills */}
                                                    <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap gap-1.5">
                                                        {session.details.map((d) => (
                                                            <span
                                                                key={d.id}
                                                                className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold"
                                                            >
                                                                <span>{d.compensation.name}</span>
                                                                <span className="text-[9px] text-slate-500 dark:text-slate-400">({d.side})</span>
                                                            </span>
                                                        ))}
                                                    </div>

                                                    {session.notes && (
                                                        <p className="text-xs text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-slate-100 dark:border-zinc-800">
                                                            "{session.notes}"
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Athlete Training Program & Calendar Card */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800/80">
                                <div>
                                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <span>Program &amp; Kalender Latihan Korektif</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-0.5">
                                        Jadwal sesi latihan aktif dan kalender progres kepatuhan atlet
                                    </CardDescription>
                                </div>
                                <Link href={route('training-programs.create', { athlete_id: athlete.id })}>
                                    <Button size="sm" className="h-8 text-xs gap-1.5 font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black shadow-xs">
                                        <PlusCircle className="h-3.5 w-3.5" />
                                        <span>Buat Program Baru</span>
                                    </Button>
                                </Link>
                            </CardHeader>

                            <CardContent className="space-y-4 pt-4">
                                {(!athlete.training_programs || athlete.training_programs.length === 0) ? (
                                    <div className="text-center py-8 space-y-2 border border-dashed border-emerald-500/30 rounded-lg bg-emerald-500/5">
                                        <p className="text-xs text-slate-500">
                                            Belum ada program latihan aktif untuk atlet ini.
                                        </p>
                                        <Link href={route('training-programs.create', { athlete_id: athlete.id })}>
                                            <Button size="sm" variant="outline" className="text-xs">
                                                Buat Program Latihan Sekarang
                                            </Button>
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {/* Display Active Program with Calendar */}
                                        {athlete.training_programs.map((tp) => (
                                            <div key={tp.id} className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <Link
                                                            href={route('training-programs.show', tp.slug)}
                                                            className="text-sm font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline"
                                                        >
                                                            {tp.name}
                                                        </Link>
                                                        <div className="text-xs text-slate-400">
                                                            {tp.start_date ? `🗓️ ${new Date(tp.start_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}` : '-'}
                                                        </div>
                                                    </div>
                                                    <Link
                                                        href={route('training-programs.show', tp.slug)}
                                                        className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                                    >
                                                        Buka Detail Lengkap →
                                                    </Link>
                                                </div>

                                                <AthleteTrainingCalendar program={tp} interactive={true} />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
