import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useTheme } from '@/lib/useTheme';
import { Head, Link } from '@inertiajs/react';
import PageHeader from '@/Components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/Card';
import { Badge } from '@/Components/ui/Badge';
import { Button } from '@/Components/ui/Button';
import {
    Users,
    Activity,
    PlusCircle,
    UserPlus,
    ArrowRight,
    CheckCircle2,
    TrendingUp,
    ShieldAlert,
    AlertTriangle,
    Flame,
    Dumbbell,
    BarChart3,
    PieChart as PieChartIcon,
    Layers,
    Target,
    Zap,
    ChevronRight,
    CalendarCheck,
    FolderKanban,
    Info,
    ExternalLink,
    FileText,
    Sparkles,
    Clock,
    UserCheck,
} from 'lucide-react';
import {
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

interface AssessmentItem {
    id: number;
    assessment_date: string;
    details_count: number;
    athlete: {
        id: number;
        athlete_code: string;
        full_name: string;
        gender: string;
        age?: number;
        photo_path?: string;
    };
    assessor?: {
        name: string;
    };
    details?: Array<{
        id: number;
        compensation?: {
            id: number;
            name: string;
            category: string;
            checkpoint: string;
        };
    }>;
}

interface TopCompensation {
    dpa_compensation_id: number;
    count: number;
    percentage: number;
    compensation: {
        id: number;
        name: string;
        category: string;
        checkpoint: string;
        overactive_muscles?: string;
        underactive_muscles?: string;
    };
}

interface MonthlyTrendItem {
    month: string;
    yearMonth: string;
    assessments: number;
    deviations: number;
}

interface AssessmentTimelineItem {
    sessionNumber: string;
    sessionLabel: string;
    shortDate: string;
    fullDate: string;
    athleteName: string;
    athleteCode: string;
    deviations: number;
    risk: string;
    riskColor: string;
    id: number;
}

interface CheckpointItem {
    checkpoint: string;
    label: string;
    count: number;
}

interface RiskItem {
    name: string;
    count: number;
    color: string;
}

interface MuscleItem {
    muscle: string;
    count: number;
}

interface GenderItem {
    gender: string;
    count: number;
    color: string;
}

interface DashboardProps {
    stats: {
        totalAthletes: number;
        activeAthletes: number;
        totalAssessments: number;
        totalCompensations: number;
        totalExercises: number;
        totalDeviationsDetected: number;
        avgDeviations: number;
        screeningCoverageRate: number;
        totalTrainingPrograms?: number;
        activeTrainingPrograms?: number;
    };
    monthlyTrends?: MonthlyTrendItem[];
    assessmentTimeline?: AssessmentTimelineItem[];
    checkpointDistribution: CheckpointItem[];
    riskDistribution: RiskItem[];
    topCompensations: TopCompensation[];
    topOveractiveMuscles: MuscleItem[];
    topUnderactiveMuscles: MuscleItem[];
    genderDistribution: GenderItem[];
    recentAssessments: AssessmentItem[];
}

export default function Dashboard({
    stats,
    monthlyTrends = [],
    assessmentTimeline = [],
    checkpointDistribution = [],
    riskDistribution = [],
    topCompensations = [],
    topOveractiveMuscles = [],
    topUnderactiveMuscles = [],
    genderDistribution = [],
    recentAssessments = [],
}: DashboardProps) {
    const { isDark } = useTheme();
    const [distributionTab, setDistributionTab] = useState<'risk' | 'screening'>('risk');

    const totalRisksCount = riskDistribution.reduce((acc, curr) => acc + curr.count, 0);

    // Custom Glassmorphism Tooltip for Recharts
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-slate-900/95 dark:bg-zinc-950/95 text-white p-2.5 rounded-md shadow-xl border border-slate-700/80 dark:border-zinc-800 text-[10px] space-y-1 backdrop-blur-xs min-w-[130px]">
                    <p className="font-bold text-slate-200 border-b border-slate-700/80 dark:border-zinc-800 pb-1 text-[10.5px]">
                        {label}
                    </p>
                    {payload.map((entry: any, index: number) => (
                        <div key={index} className="flex items-center justify-between gap-3 pt-0.5">
                            <span className="text-[10px] flex items-center gap-1.5" style={{ color: entry.color }}>
                                <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                                {entry.name}:
                            </span>
                            <span className="font-bold text-slate-100">{entry.value}</span>
                        </div>
                    ))}
                </div>
            );
        }
        return null;
    };

    // Calculate maximum count for checkpoint progress bars
    const maxCheckpointCount = Math.max(1, ...checkpointDistribution.map((c) => c.count));

    return (
        <AuthenticatedLayout>
            <Head title="Pusat Komando Biomekanika DPA - Dashboard" />

            <div className="space-y-5 pb-10">
                {/* ─── 1. PAGE HEADER & QUICK ACTIONS ─── */}
                <PageHeader
                    title={
                        <div className="flex items-center gap-2">
                            <span>Pusat Komando Biomekanika</span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium text-lg">
                                (DPA Analytics)
                            </span>
                        </div>
                    }
                    description="Sistem Terpadu Dynamic Postural Assessment & Preskripsi Latihan Korektif • PKO Unesa x Olympus Training Surabaya"
                    actions={
                        <div className="flex items-center gap-2">
                            <Link href={route('athletes.create')}>
                                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs rounded-md px-3">
                                    <UserPlus className="h-3.5 w-3.5" />
                                    <span>Tambah Atlet</span>
                                </Button>
                            </Link>
                            <Link href={route('training-programs.index')}>
                                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs rounded-md px-3 hidden sm:inline-flex">
                                    <CalendarCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    <span>Program Latihan</span>
                                </Button>
                            </Link>
                            <Link href={route('dpa.index')}>
                                <Button size="sm" className="h-8 gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md px-3.5 shadow-xs transition-colors">
                                    <PlusCircle className="h-3.5 w-3.5" />
                                    <span>Asesmen DPA Baru</span>
                                </Button>
                            </Link>
                        </div>
                    }
                />

                {/* ─── 2. EXECUTIVE KPI CARDS (5 METRIC STRIP) ─── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                    {/* Card 1: Total Atlet */}
                    <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all rounded-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 px-4 pt-3.5">
                            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Total Atlet Terdaftar
                            </span>
                            <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/60">
                                <Users className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-3.5">
                            <div className="flex items-baseline justify-between">
                                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stats.totalAthletes}
                                </div>
                                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-200/60 dark:border-emerald-800/60">
                                    {stats.screeningCoverageRate}% Ter-skrining
                                </span>
                            </div>
                            <div className="mt-2 w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                <div
                                    className="bg-emerald-600 dark:bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(100, Math.max(0, stats.screeningCoverageRate))}%` }}
                                />
                            </div>
                            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80 text-[10px] text-slate-500 dark:text-zinc-400">
                                <span className="flex items-center gap-1">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                                    {stats.activeAthletes} Aktif di Roster
                                </span>
                                <Link href={route('athletes.index')} className="hover:text-emerald-600 dark:hover:text-emerald-400 font-medium">
                                    Kelola →
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card 2: Sesi Evaluasi DPA */}
                    <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all rounded-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 px-4 pt-3.5">
                            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Sesi Evaluasi DPA
                            </span>
                            <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                <Activity className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-3.5">
                            <div className="flex items-baseline justify-between">
                                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stats.totalAssessments}
                                </div>
                                <span className="text-[10px] font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                                    Rata {stats.avgDeviations} deviasi/sesi
                                </span>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80 text-[10px] text-slate-500 dark:text-zinc-400">
                                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Terekam Lengkap
                                </span>
                                <Link href={route('dpa.index')} className="hover:text-emerald-600 dark:hover:text-emerald-400 font-medium">
                                    Buka Sesi →
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card 3: Temuan Deviasi Gerak */}
                    <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-amber-500/50 dark:hover:border-amber-400/60 transition-all rounded-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 px-4 pt-3.5">
                            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Temuan Deviasi Gerak
                            </span>
                            <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                <ShieldAlert className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-3.5">
                            <div className="flex items-baseline justify-between">
                                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stats.totalDeviationsDetected}
                                </div>
                                <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-1.5 py-0.5 rounded border border-amber-200/60 dark:border-amber-800/60">
                                    Rantai Kinetik
                                </span>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80 text-[10px] text-slate-500 dark:text-zinc-400">
                                <span>Dari {stats.totalCompensations} Master Kompensasi</span>
                                <Link href={route('dpa-compensations.index')} className="hover:text-amber-600 dark:hover:text-amber-400 font-medium">
                                    Master →
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card 4: Program Latihan Korektif */}
                    <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-blue-500/50 dark:hover:border-blue-400/60 transition-all rounded-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 px-4 pt-3.5">
                            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Program Korektif
                            </span>
                            <div className="p-1.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                <CalendarCheck className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-3.5">
                            <div className="flex items-baseline justify-between">
                                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stats.totalTrainingPrograms ?? 0}
                                </div>
                                <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-1.5 py-0.5 rounded border border-blue-200/60 dark:border-blue-800/60">
                                    {stats.activeTrainingPrograms ?? 0} Berjalan Aktif
                                </span>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80 text-[10px] text-slate-500 dark:text-zinc-400">
                                <span>4 Fase NASM Kontinu</span>
                                <Link href={route('training-programs.index')} className="hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                                    Jadwal →
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card 5: Bank Latihan Korektif */}
                    <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-purple-500/50 dark:hover:border-purple-400/60 transition-all rounded-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 px-4 pt-3.5">
                            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                                Bank Latihan Korektif
                            </span>
                            <div className="p-1.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                                <Dumbbell className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-3.5">
                            <div className="flex items-baseline justify-between">
                                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stats.totalExercises}
                                </div>
                                <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-1.5 py-0.5 rounded border border-purple-200/60 dark:border-purple-800/60">
                                    Protokol Siap
                                </span>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80 text-[10px] text-slate-500 dark:text-zinc-400">
                                <span className="truncate">SMR • Stretch • Iso • Int</span>
                                <Link href={route('exercises.index')} className="hover:text-purple-600 dark:hover:text-purple-400 font-medium">
                                    Pustaka →
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ─── 3. MAIN ASYMMETRIC BENTO GRID (8 COLS LEFT, 4 COLS RIGHT) ─── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* ════════════════ LEFT COLUMN (8 COLS) ════════════════ */}
                    <div className="lg:col-span-8 space-y-5">
                        {/* Section 1: Sesi Evaluasi Biomekanika Terkini (Recent Assessments) */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-3 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        <span>Sesi Evaluasi Biomekanika Terkini</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-0.5 text-slate-500 dark:text-zinc-400">
                                        Riwayat rekaman evaluasi postur atlet, status deviasi &amp; tindak lanjut
                                    </CardDescription>
                                </div>
                                <Link href={route('dpa.index')}>
                                    <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-slate-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 px-2">
                                        <span>Lihat Semua Sesi</span>
                                        <ChevronRight className="h-3 w-3" />
                                    </Button>
                                </Link>
                            </CardHeader>
                            <CardContent className="p-0">
                                {recentAssessments.length === 0 ? (
                                    <div className="py-12 text-center space-y-2">
                                        <Activity className="h-8 w-8 text-slate-300 dark:text-zinc-700 mx-auto" />
                                        <p className="text-xs text-slate-500 dark:text-zinc-400">Belum ada sesi asesmen DPA yang terekam.</p>
                                        <Link href={route('dpa.index')}>
                                            <Button size="sm" variant="outline" className="h-7 text-xs mt-1">
                                                Mulai Sesi Pertama
                                            </Button>
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                                        {recentAssessments.map((item) => {
                                            const devCount = item.details_count ?? 0;
                                            const isHigh = devCount >= 5;
                                            const isModerate = devCount >= 3 && devCount < 5;
                                            const athleteCode = item.athlete?.athlete_code || item.athlete?.id;

                                            return (
                                                <div
                                                    key={item.id}
                                                    className="p-3.5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-zinc-900/40 transition-colors"
                                                >
                                                    {/* Athlete Info */}
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="h-10 w-10 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center font-bold text-xs text-emerald-700 dark:text-emerald-400 shrink-0 overflow-hidden">
                                                            {item.athlete?.photo_path ? (
                                                                <img
                                                                    src={`/storage/${item.athlete.photo_path}`}
                                                                    alt={item.athlete.full_name}
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                item.athlete?.full_name?.substring(0, 2).toUpperCase() || 'AT'
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                                                                    {item.athlete?.full_name || 'Atlet Tanpa Nama'}
                                                                </span>
                                                                {item.athlete?.athlete_code && (
                                                                    <Badge variant="outline" className="text-[9.5px] px-1.5 py-0 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 font-mono">
                                                                        {item.athlete.athlete_code}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                                                                <span>
                                                                    {new Date(item.assessment_date).toLocaleDateString('id-ID', {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                        year: 'numeric',
                                                                    })}
                                                                </span>
                                                                <span>•</span>
                                                                <span>Asesor: {item.assessor?.name || 'Staf Pelatih'}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Deviations & Risk Badge */}
                                                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                                                        <div className="text-right">
                                                            <div className="flex items-center gap-1.5 justify-end">
                                                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                                    {devCount} Deviasi
                                                                </span>
                                                                <Badge
                                                                    className={`text-[10px] px-2 py-0.5 font-semibold ${
                                                                        isHigh
                                                                            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900'
                                                                            : isModerate
                                                                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-900'
                                                                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900'
                                                                    }`}
                                                                >
                                                                    {isHigh ? 'Risiko Tinggi' : isModerate ? 'Risiko Sedang' : 'Optimal'}
                                                                </Badge>
                                                            </div>
                                                            {/* Display top compensation tags if available */}
                                                            {item.details && item.details.length > 0 && (
                                                                <div className="flex items-center gap-1 mt-1 justify-end max-w-[200px] overflow-hidden">
                                                                    {item.details.slice(0, 2).map((d) => (
                                                                        <span
                                                                            key={d.id}
                                                                            className="text-[9.5px] px-1 py-0 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 truncate"
                                                                        >
                                                                            {d.compensation?.name}
                                                                        </span>
                                                                    ))}
                                                                    {item.details.length > 2 && (
                                                                        <span className="text-[9.5px] text-slate-400">
                                                                            +{item.details.length - 2}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Action link to DPA Athlete Profile */}
                                                        {athleteCode && (
                                                            <Link href={route('dpa.athletes.show', athleteCode)}>
                                                                <Button variant="outline" size="sm" className="h-7 text-xs px-2.5 gap-1 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400">
                                                                    <span>Analisis</span>
                                                                    <ArrowRight className="h-3 w-3" />
                                                                </Button>
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Section 2: Prevalensi Kompensasi Gerak Terbanyak (Top Movement Compensations) */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-3 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        <span>Prevalensi Pola Kompensasi Terbanyak</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-0.5 text-slate-500 dark:text-zinc-400">
                                        Distribusi kelainan pola gerak fungsional teridentifikasi pada atlet
                                    </CardDescription>
                                </div>
                                <Badge variant="outline" className="text-[10px] font-semibold border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400">
                                    Top 6 Pola
                                </Badge>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3.5">
                                {topCompensations.length === 0 ? (
                                    <div className="py-8 text-center text-xs text-slate-400 italic">
                                        Belum ada data kompensasi yang terdeteksi.
                                    </div>
                                ) : (
                                    topCompensations.map((item, idx) => {
                                        const comp = item.compensation;
                                        return (
                                            <div key={item.dpa_compensation_id || idx} className="space-y-1.5 p-2.5 rounded-md bg-slate-50/70 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/70">
                                                <div className="flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="font-bold text-slate-400 dark:text-zinc-500 text-[11px] w-4">
                                                            #{idx + 1}
                                                        </span>
                                                        <span className="font-semibold text-slate-900 dark:text-white truncate">
                                                            {comp?.name || `Kompensasi #${item.dpa_compensation_id}`}
                                                        </span>
                                                        {comp?.checkpoint && (
                                                            <Badge variant="outline" className="text-[9.5px] px-1.5 py-0 border-emerald-200 bg-emerald-50/60 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-400 shrink-0">
                                                                {comp.checkpoint}
                                                            </Badge>
                                                        )}
                                                        {comp?.category && (
                                                            <Badge variant="outline" className="text-[9.5px] px-1.5 py-0 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 shrink-0">
                                                                {comp.category}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="font-bold text-slate-900 dark:text-white">
                                                            {item.count} Kasus
                                                        </span>
                                                        <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                                                            ({item.percentage}%)
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Prevalence Progress Bar */}
                                                <div className="w-full bg-slate-200/80 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-500 ${
                                                            idx === 0
                                                                ? 'bg-rose-500 dark:bg-rose-500'
                                                                : idx === 1
                                                                ? 'bg-amber-500 dark:bg-amber-500'
                                                                : idx === 2
                                                                ? 'bg-emerald-600 dark:bg-emerald-500'
                                                                : 'bg-slate-400 dark:bg-zinc-600'
                                                        }`}
                                                        style={{ width: `${Math.min(100, Math.max(10, item.percentage))}%` }}
                                                    />
                                                </div>

                                                {/* Muscle imbalance hint */}
                                                {(comp?.overactive_muscles || comp?.underactive_muscles) && (
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[10px] text-slate-500 dark:text-zinc-400">
                                                        {comp.overactive_muscles && (
                                                            <span className="truncate max-w-[260px]">
                                                                <strong className="text-rose-600 dark:text-rose-400 font-medium">Tegang:</strong> {comp.overactive_muscles}
                                                            </span>
                                                        )}
                                                        {comp.underactive_muscles && (
                                                            <span className="truncate max-w-[260px]">
                                                                <strong className="text-emerald-600 dark:text-emerald-400 font-medium">Lemah:</strong> {comp.underactive_muscles}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </CardContent>
                        </Card>

                        {/* Section 3: Tren Aktivitas Evaluasi & Volume Deviasi (Monthly Trend Chart) */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-2 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        <span>Tren Volume Sesi &amp; Temuan Deviasi</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-0.5 text-slate-500 dark:text-zinc-400">
                                        Perbandingan jumlah asesmen postur dan temuan kompensasi 6 bulan terakhir
                                    </CardDescription>
                                </div>
                                <div className="flex items-center gap-3 text-xs">
                                    <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                                        Sesi Asesmen
                                    </span>
                                    <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                        Temuan Deviasi
                                    </span>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-4 px-3 pb-3">
                                <div className="h-56 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={monthlyTrends} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorAssessmentsMonthly" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={isDark ? '#10b981' : '#059669'} stopOpacity={0.25} />
                                                    <stop offset="95%" stopColor={isDark ? '#10b981' : '#059669'} stopOpacity={0.0} />
                                                </linearGradient>
                                                <linearGradient id="colorDeviationsMonthly" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="stroke-slate-200/60 dark:stroke-zinc-800/60" />
                                            <XAxis
                                                dataKey="month"
                                                tick={{ fontSize: 10, fill: '#64748b' }}
                                                tickLine={false}
                                                axisLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                            />
                                            <YAxis
                                                tick={{ fontSize: 10, fill: '#64748b' }}
                                                tickLine={false}
                                                axisLine={false}
                                                allowDecimals={false}
                                            />
                                            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3', strokeOpacity: 0.3 }} />
                                            <Area
                                                type="monotone"
                                                dataKey="assessments"
                                                name="Sesi Asesmen"
                                                stroke={isDark ? '#10b981' : '#059669'}
                                                strokeWidth={2}
                                                fillOpacity={1}
                                                fill="url(#colorAssessmentsMonthly)"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="deviations"
                                                name="Temuan Deviasi"
                                                stroke="#f59e0b"
                                                strokeWidth={2}
                                                fillOpacity={1}
                                                fill="url(#colorDeviationsMonthly)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* ════════════════ RIGHT COLUMN (4 COLS) ════════════════ */}
                    <div className="lg:col-span-4 space-y-5">
                        {/* Widget 1: Distribusi Tingkat Risiko & Kesiapan Skrining */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-2 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <PieChartIcon className="h-4 w-4 text-amber-500" />
                                        <span>{distributionTab === 'risk' ? 'Distribusi Tingkat Risiko' : 'Cakupan Skrining Roster'}</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">
                                        {distributionTab === 'risk' ? 'Tingkat keparahan kompensasi atlet' : 'Kesiapan data atlet di roster'}
                                    </CardDescription>
                                </div>
                                <div className="flex items-center p-0.5 bg-slate-100 dark:bg-zinc-800 rounded-md text-[10px] font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => setDistributionTab('risk')}
                                        className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                            distributionTab === 'risk'
                                                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        Risiko
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDistributionTab('screening')}
                                        className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                            distributionTab === 'screening'
                                                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        Skrining
                                    </button>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3">
                                {distributionTab === 'risk' ? (
                                    <>
                                        <div className="h-32 w-full flex items-center justify-center relative">
                                            {totalRisksCount === 0 ? (
                                                <div className="text-xs text-slate-400 italic">Belum ada data evaluasi risiko.</div>
                                            ) : (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={riskDistribution}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={32}
                                                            outerRadius={52}
                                                            paddingAngle={4}
                                                            dataKey="count"
                                                        >
                                                            {riskDistribution.map((entry, index) => (
                                                                <Cell key={`cell-risk-${index}`} fill={entry.color} />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip content={<CustomTooltip />} />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            )}
                                        </div>
                                        <div className="space-y-1.5 pt-1 text-xs">
                                            {riskDistribution.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center justify-between p-2 rounded-md bg-slate-50/80 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/60"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className="w-2 h-2 rounded-full shrink-0"
                                                            style={{ backgroundColor: item.color }}
                                                        />
                                                        <span className="font-medium text-slate-700 dark:text-zinc-300">
                                                            {item.name}
                                                        </span>
                                                    </div>
                                                    <span className="font-bold text-slate-900 dark:text-white">
                                                        {item.count} Sesi
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-2 pt-1 text-xs">
                                        <div className="p-2.5 rounded-md bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-between">
                                            <span className="text-emerald-900 dark:text-emerald-300 font-medium">
                                                Cakupan Skrining DPA
                                            </span>
                                            <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                                {stats.screeningCoverageRate}% Roster
                                            </span>
                                        </div>
                                        {genderDistribution.map((g, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center justify-between p-2 rounded-md bg-slate-50/80 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/60"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: g.color }} />
                                                    <span className="text-slate-700 dark:text-zinc-300 font-medium">{g.gender}</span>
                                                </div>
                                                <span className="font-bold text-slate-900 dark:text-white">{g.count} Atlet</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Widget 2: Sebaran Checkpoint Rantai Kinetik (NASM 5 Key Areas) */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-2 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        <span>Sebaran Checkpoint Kinetik</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">
                                        5 zona analisis rantai gerak utama NASM
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3">
                                {checkpointDistribution.map((cp, idx) => {
                                    const pct = maxCheckpointCount > 0 ? (cp.count / maxCheckpointCount) * 100 : 0;
                                    return (
                                        <div key={idx} className="space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-medium text-slate-800 dark:text-zinc-200">
                                                    {cp.label || cp.checkpoint}
                                                </span>
                                                <span className="font-bold text-slate-900 dark:text-white text-[11px]">
                                                    {cp.count} Temuan
                                                </span>
                                            </div>
                                            <div className="w-full bg-slate-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                                                <div
                                                    className="bg-emerald-600 dark:bg-emerald-500 h-2 rounded-full transition-all duration-500"
                                                    style={{ width: `${Math.max(4, pct)}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>

                        {/* Widget 3: Hotspot Ketidakseimbangan Otot (Muscle Imbalances) */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-2 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Flame className="h-4 w-4 text-rose-500" />
                                        <span>Ketidakseimbangan Otot Utama</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">
                                        Hotspot otot tegang (overactive) &amp; lemah (underactive)
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3.5 text-xs">
                                {/* Overactive muscles */}
                                <div>
                                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 dark:border-zinc-800/80">
                                        <span className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 text-[11px]">
                                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                                            Overactive (Tegang / Perlu SMR &amp; Regang)
                                        </span>
                                    </div>
                                    {topOveractiveMuscles.length === 0 ? (
                                        <p className="text-[11px] text-slate-400 italic">Belum ada data otot overactive.</p>
                                    ) : (
                                        <p className="text-[11px] text-slate-700 dark:text-zinc-300 leading-relaxed font-normal">
                                            {topOveractiveMuscles.map((m) => `${m.muscle} (${m.count})`).join(', ')}
                                        </p>
                                    )}
                                </div>

                                {/* Underactive muscles */}
                                <div>
                                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 dark:border-zinc-800/80">
                                        <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 text-[11px]">
                                            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                                            Underactive (Lemah / Perlu Aktivasi)
                                        </span>
                                    </div>
                                    {topUnderactiveMuscles.length === 0 ? (
                                        <p className="text-[11px] text-slate-400 italic">Belum ada data otot underactive.</p>
                                    ) : (
                                        <p className="text-[11px] text-slate-700 dark:text-zinc-300 leading-relaxed font-normal">
                                            {topUnderactiveMuscles.map((m) => `${m.muscle} (${m.count})`).join(', ')}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Widget 4: Pintasan Cepat & Alur Kerja */}
                        <Card className="border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs rounded-md">
                            <CardHeader className="pb-2 pt-3.5 px-4 border-b border-slate-100 dark:border-zinc-800/80">
                                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    <span>Pintasan Operasional &amp; Alur Kerja</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-3 space-y-1.5">
                                <Link
                                    href={route('dpa.index')}
                                    className="flex items-center justify-between p-2.5 rounded-md hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group border border-transparent hover:border-slate-200 dark:hover:border-zinc-800"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                                            <Activity className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                                                Evaluasi Postur DPA
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                                                Skrining gerakan squat atlet
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                                </Link>

                                <Link
                                    href={route('training-programs.create')}
                                    className="flex items-center justify-between p-2.5 rounded-md hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group border border-transparent hover:border-slate-200 dark:hover:border-zinc-800"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1.5 rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                                            <CalendarCheck className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                                Buat Program Latihan Korektif
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                                                Resep 4 fase berdasar temuan DPA
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                                </Link>

                                <Link
                                    href={route('exercises.index')}
                                    className="flex items-center justify-between p-2.5 rounded-md hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group border border-transparent hover:border-slate-200 dark:hover:border-zinc-800"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1.5 rounded-md bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                                            <Dumbbell className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400">
                                                Pustaka Gerakan Korektif
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                                                Katalog 149 teknik NASM
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                                </Link>

                                <Link
                                    href={route('athletes.index')}
                                    className="flex items-center justify-between p-2.5 rounded-md hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group border border-transparent hover:border-slate-200 dark:hover:border-zinc-800"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                                            <Users className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-slate-700 dark:group-hover:text-zinc-200">
                                                Roster Atlet Lengkap
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                                                Database, riwayat cedera &amp; galeri
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
