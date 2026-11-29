import React, { useState, useMemo, useEffect, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import PageHeader from '@/Components/PageHeader';
import {
    ChevronLeft,
    Plus,
    History,
    Activity,
    Edit,
    Trash2,
    ShieldAlert,
    Dumbbell,
    Zap,
    Target,
    FileText,
    Flame,
    CheckCircle2,
    Camera,
    User,
    Calendar,
    ArrowLeft,
    Printer,
    FileDown,
    Loader2,
    Sparkles,
    ChevronDown,
    ChevronUp,
} from 'lucide-react';
import {
    Athlete,
    DpaAssessment,
    DpaCompensation,
    AthleteGallery as AthleteGalleryType,
    PageProps,
} from '@/types';
import AssessmentForm from './Partials/AssessmentForm';
import AthleteGallery from './Partials/AthleteGallery';
import BodyMuscleVisualizer from '@/Components/BodyMuscleVisualizer';
import { generateDpaAssessmentPdf } from './Partials/DpaReportPrintSheet';

interface DpaShowProps extends PageProps {
    athlete: Athlete;
    assessments?: DpaAssessment[];
    compensations?: DpaCompensation[];
    galleries?: AthleteGalleryType[];
}

export default function DpaShow({
    auth,
    athlete,
    assessments = [],
    compensations = [],
    galleries = [],
}: DpaShowProps) {
    const [activeTab, setActiveTab] = useState<'analysis' | 'gallery' | 'input'>('analysis');
    const [isEditMode, setIsEditMode] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [initialStepData, setInitialStepData] = useState<Record<string, any>>({});
    const [expandedCompVisualId, setExpandedCompVisualId] = useState<number | null>(null);
    const [isExportingPdf, setIsExportingPdf] = useState(false);

    const { data, setData, post, put, processing, reset } = useForm<{
        assessment_date: string;
        notes: string;
        current_height_cm?: string | number;
        current_weight_kg?: string | number;
        compensations: number[];
        step_photos?: Record<string, File>;
        step_annotated_photos?: Record<string, File>;
        step_metadata?: Record<string, any>;
    }>({
        assessment_date: new Date().toISOString().split('T')[0],
        notes: '',
        current_height_cm: athlete.height_cm || '',
        current_weight_kg: athlete.weight_kg || '',
        compensations: [],
        step_photos: {},
        step_annotated_photos: {},
        step_metadata: {},
    });

    const handleEdit = (item: DpaAssessment) => {
        setIsEditMode(true);
        setEditId(item.id);
        setData({
            assessment_date: item.assessment_date ? item.assessment_date.split('T')[0] : '',
            notes: item.notes || '',
            current_height_cm: item.current_height_cm || athlete.height_cm || '',
            current_weight_kg: item.current_weight_kg || athlete.weight_kg || '',
            compensations: (item.details || []).map((d) => d.dpa_compensation_id),
            step_photos: {},
            step_annotated_photos: {},
            step_metadata: {},
        });

        // Extract posture photos and saved landmarks linked to this assessment
        const linkedGalleries = galleries.filter((g) => g.meta?.assessment_id === item.id);
        const stepDataMap: Record<string, any> = {};

        linkedGalleries.forEach((g) => {
            const viewCat = g.meta?.view_category;
            if (viewCat) {
                stepDataMap[viewCat] = {
                    imagePath: g.original_image_path || g.image_path,
                    originalImagePath: g.original_image_path || g.image_path,
                    landmarks: g.annotations || g.meta?.landmarks || [],
                    showGoniometer: g.meta?.show_goniometer ?? true,
                    scanResults: g.meta?.detected_compensations
                        ? { detected_compensations: g.meta.detected_compensations }
                        : null,
                };
            }
        });

        setInitialStepData(stepDataMap);
        setActiveTab('input');
    };

    const handleDelete = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus data evaluasi DPA ini?')) {
            router.delete(route('dpa.destroy', id), { preserveScroll: true });
        }
    };

    const cancelEdit = () => {
        setIsEditMode(false);
        setEditId(null);
        setInitialStepData({});
        reset();
        setActiveTab('analysis');
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditMode && editId) {
            put(route('dpa.update', editId), {
                onSuccess: () => cancelEdit(),
            });
        } else {
            post(route('dpa.store', athlete.id), {
                onSuccess: () => cancelEdit(),
            });
        }
    };

    const latest = assessments[0] || null;

    const handleDownloadPdf = async () => {
        if (!latest || !analysis) return;
        setIsExportingPdf(true);
        try {
            const blob = await generateDpaAssessmentPdf(
                athlete,
                latest,
                analysis.compensations,
                analysis.overactive,
                analysis.underactive,
                analysis.injuries,
            );

            const athleteName = athlete.full_name || 'Atlet';
            const dateStr = latest.assessment_date
                ? String(latest.assessment_date).split('T')[0]
                : new Date().toISOString().split('T')[0];
            const cleanFileName = `Laporan Asesmen DPA - ${athleteName} - ${dateStr}.pdf`;

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = cleanFileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to export DPA PDF:', err);
        } finally {
            setIsExportingPdf(false);
        }
    };

    // Derived analysis
    const analysis = useMemo(() => {
        if (!latest || !latest.details) return null;
        const comps = latest.details
            .map((d) => d.compensation)
            .filter((c): c is DpaCompensation => Boolean(c))
            .sort((a, b) => a.name.localeCompare(b.name));

        const result = {
            compensations: comps,
            overactive: [] as string[],
            underactive: [] as string[],
            injuries: [] as string[],
        };

        const addItems = (source?: string, target: string[] = []) => {
            if (!source) return;
            const items = source
                .split(/[\n,]/)
                .map((s) => s.trim().replace(/^-\s*/, ''))
                .filter(Boolean);
            items.forEach((item) => {
                if (!target.includes(item)) target.push(item);
            });
        };

        comps.forEach((c) => {
            addItems(c.overactive_muscles, result.overactive);
            addItems(c.underactive_muscles, result.underactive);
            addItems(c.possible_injuries, result.injuries);
        });

        return result;
    }, [latest]);

    const splitItems = (str?: string) => {
        if (!str) return [];
        return str
            .split(/[\n,]/)
            .map((s) => s.trim().replace(/^-\s*/, ''))
            .filter(Boolean);
    };

    const [openCompIds, setOpenCompIds] = useState<number[]>([]);
    const hasInitializedOpenState = useRef(false);

    useEffect(() => {
        if (!hasInitializedOpenState.current && analysis?.compensations && analysis.compensations.length > 0) {
            setOpenCompIds([analysis.compensations[0].id]);
            hasInitializedOpenState.current = true;
        }
    }, [analysis]);

    const toggleComp = (id: number) => {
        setOpenCompIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    const handleExpandAll = () => {
        if (!analysis) return;
        setOpenCompIds(analysis.compensations.map((c) => c.id));
    };

    const handleCollapseAll = () => {
        setOpenCompIds([]);
    };



    const initials = athlete.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <AuthenticatedLayout>
            <Head title={`Analisis DPA - ${athlete.full_name}`} />

            <div className="space-y-5 pb-12">
                {/* ─── 1. INTEGRATED PAGE HEADER & NAVIGATION TABS ─── */}
                <PageHeader
                    backUrl={route('dpa.index')}
                    backLabel="Daftar Atlet"
                    icon={
                        athlete.photo_url ? (
                            <img
                                src={athlete.photo_url}
                                alt={athlete.full_name}
                                className="w-10 h-10 rounded-md object-cover border border-slate-200 dark:border-zinc-700 shrink-0"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center border border-emerald-500/30 shrink-0">
                                {initials}
                            </div>
                        )
                    }
                    title={athlete.full_name}
                    description={
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {athlete.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                            </span>
                            {athlete.age && <span>• {athlete.age} th</span>}
                            {athlete.height_cm && <span>• {athlete.height_cm} cm</span>}
                            {athlete.weight_kg && <span>• {athlete.weight_kg} kg</span>}
                            {athlete.bmi && (
                                <span>
                                    • BMI {athlete.bmi}{' '}
                                    <span className="text-slate-600 dark:text-slate-400 font-medium">
                                        ({athlete.bmi_category})
                                    </span>
                                </span>
                            )}
                            {athlete.dominant_side && (
                                <span>• Sisi Dominan {athlete.dominant_side}</span>
                            )}
                        </div>
                    }
                    actions={
                        <div className="flex items-center gap-2 flex-wrap">
                            {activeTab !== 'input' && analysis && latest && (
                                <button
                                    type="button"
                                    onClick={handleDownloadPdf}
                                    disabled={isExportingPdf}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 font-bold rounded-md text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                                    title="Unduh Laporan Hasil Asesmen DPA dalam Format Dokumen PDF Profesional"
                                >
                                    {isExportingPdf ? (
                                        <Loader2 size={13} className="animate-spin text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                        <FileDown size={13} className="text-emerald-600 dark:text-emerald-400" />
                                    )}
                                    <span>{isExportingPdf ? 'Mengekspor PDF...' : 'Ekspor PDF'}</span>
                                </button>
                            )}

                            {activeTab !== 'input' ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveTab('input');
                                        setIsEditMode(false);
                                        reset();
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold rounded-md text-xs shadow-2xs transition-all cursor-pointer"
                                >
                                    <Plus size={14} className="stroke-[3]" />
                                    <span>Input Asesmen Baru</span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 rounded-md text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                                >
                                    <ArrowLeft size={14} className="text-emerald-600 dark:text-emerald-400" />
                                    <span>Kembali ke Analisis</span>
                                </button>
                            )}
                        </div>
                    }
                >
                    {/* Integrated Underline Tabs */}
                    <div className="flex items-center justify-between pt-2 -mb-3">
                        <div className="flex items-center gap-6 text-xs font-medium">
                            <button
                                type="button"
                                onClick={() => {
                                    if (activeTab === 'input') cancelEdit();
                                    setActiveTab('analysis');
                                }}
                                className={`pb-3 flex items-center gap-2 cursor-pointer transition-colors relative ${
                                    activeTab === 'analysis'
                                        ? 'text-slate-900 dark:text-white font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-emerald-600 dark:after:bg-emerald-400'
                                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium'
                                }`}
                            >
                                <Target size={14} className={activeTab === 'analysis' ? 'text-emerald-600 dark:text-emerald-400' : ''} />
                                <span>Hasil Analisis &amp; Protokol</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    if (activeTab === 'input') cancelEdit();
                                    setActiveTab('gallery');
                                }}
                                className={`pb-3 flex items-center gap-2 cursor-pointer transition-colors relative ${
                                    activeTab === 'gallery'
                                        ? 'text-slate-900 dark:text-white font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-emerald-600 dark:after:bg-emerald-400'
                                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium'
                                }`}
                            >
                                <Camera size={14} className={activeTab === 'gallery' ? 'text-emerald-600 dark:text-emerald-400' : ''} />
                                <span>Galeri Postur DPA</span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold">
                                    {galleries.length}
                                </span>
                            </button>

                            {activeTab === 'input' && (
                                <div className="pb-3 flex items-center gap-2 text-slate-900 dark:text-white font-bold relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-emerald-600 dark:after:bg-emerald-400">
                                    <Plus size={14} className="text-emerald-600 dark:text-emerald-400" />
                                    <span>{isEditMode ? 'Edit Asesmen' : 'Form Asesmen Baru'}</span>
                                </div>
                            )}
                        </div>

                        {activeTab === 'input' && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors pb-3"
                            >
                                ← Batalkan &amp; Kembali
                            </button>
                        )}
                    </div>
                </PageHeader>

                {/* ─── TAB 1: ANALISIS KOMPENSASI & PROTOKOL ─── */}
                {activeTab === 'analysis' && (
                    <div className="space-y-5">
                        {/* Banner CTA Program Latihan Korektif (Neutral Shadcn UI) */}
                        {analysis && (
                            <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-md p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                                <div className="flex items-start sm:items-center gap-3">
                                    <div className="w-9 h-9 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 flex items-center justify-center shrink-0 border border-slate-200 dark:border-zinc-700">
                                        <Dumbbell size={18} />
                                    </div>
                                    <div>
                                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                            <span>Rekomendasi Program Latihan Korektif (4 Fase NASM)</span>
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                                                Siap Digenerate
                                            </span>
                                        </h4>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                            Konversi seluruh {analysis.compensations.length} temuan kompensasi &amp; otot atlet menjadi program latihan terstruktur.
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href={route('training-programs.create', {
                                        athlete_id: athlete.id,
                                        assessment_id: latest?.id,
                                    })}
                                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold rounded-md text-xs shadow-xs transition-all shrink-0 cursor-pointer"
                                >
                                    <Sparkles size={13} className="stroke-[2.5]" />
                                    <span>Generate Program Latihan</span>
                                </Link>
                            </div>
                        )}

                        {analysis ? (
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                {/* ═══════════════════════════════════════
                                    KOLOM KIRI: Analisis Temuan Kompensasi (Accordion Compact)
                                   ═══════════════════════════════════════ */}
                                <div className="order-1 lg:col-span-8 space-y-3">
                                    {/* Header List Controls */}
                                    <div className="flex items-center justify-between pb-1 flex-wrap gap-2">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                <span>Temuan Kompensasi Gerakan</span>
                                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                                                    {analysis.compensations.length}
                                                </span>
                                            </h3>
                                            <span className="text-xs text-slate-400 hidden sm:inline">•</span>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                                                Klik kartu untuk melihat detail protokol &amp; otot
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={handleExpandAll}
                                                className="px-2.5 py-1 rounded text-[11px] font-semibold bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 transition-colors cursor-pointer"
                                            >
                                                Buka Semua
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleCollapseAll}
                                                className="px-2.5 py-1 rounded text-[11px] font-semibold bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 transition-colors cursor-pointer"
                                            >
                                                Tutup Semua
                                            </button>
                                        </div>
                                    </div>

                                    {/* Daftar Kompensasi (Compact Accordion) */}
                                    <div className="space-y-2.5">
                                        {analysis.compensations.map((comp) => {
                                            const isOpen = openCompIds.includes(comp.id);
                                            const overactiveList = splitItems(comp.overactive_muscles);
                                            const underactiveList = splitItems(comp.underactive_muscles);
                                            const injuriesList = splitItems(comp.possible_injuries);

                                            return (
                                                <div
                                                    key={comp.id}
                                                    className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-md shadow-2xs overflow-hidden transition-all"
                                                >
                                                    {/* Header Bar Kompensasi (Clickable Accordion Trigger) */}
                                                    <div
                                                        onClick={() => toggleComp(comp.id)}
                                                        className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-slate-50/70 dark:bg-zinc-900/50 hover:bg-slate-100/80 dark:hover:bg-zinc-900 transition-colors cursor-pointer flex items-center justify-between gap-3 text-left select-none"
                                                        role="button"
                                                        tabIndex={0}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' || e.key === ' ') {
                                                                e.preventDefault();
                                                                toggleComp(comp.id);
                                                            }
                                                        }}
                                                    >
                                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                            <span className="text-slate-400 dark:text-zinc-500 shrink-0">
                                                                <ChevronDown
                                                                    size={16}
                                                                    className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                                                />
                                                            </span>

                                                            {comp.image_path && (
                                                                <img
                                                                    src={
                                                                        comp.image_path.startsWith('/')
                                                                            ? comp.image_path
                                                                            : `/storage/${comp.image_path}`
                                                                    }
                                                                    alt={comp.name}
                                                                    className="w-8 h-8 rounded object-contain bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shrink-0 p-0.5"
                                                                />
                                                            )}

                                                            <div className="flex items-baseline gap-2 flex-wrap min-w-0">
                                                                <span className="text-[10px] sm:text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tight">
                                                                    {comp.category}
                                                                </span>
                                                                <span className="text-slate-300 dark:text-zinc-700 font-bold">•</span>
                                                                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                                                    {comp.name}
                                                                </h4>
                                                                {comp.checkpoint && (
                                                                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                                                        ({comp.checkpoint})
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-[11px] shrink-0">
                                                            {overactiveList.length > 0 && (
                                                                <span className="font-semibold text-rose-600 dark:text-rose-400">
                                                                    {overactiveList.length} Overactive
                                                                </span>
                                                            )}
                                                            {overactiveList.length > 0 && underactiveList.length > 0 && (
                                                                <span className="text-slate-300 dark:text-zinc-750">•</span>
                                                            )}
                                                            {underactiveList.length > 0 && (
                                                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                                                    {underactiveList.length} Underactive
                                                                </span>
                                                            )}
                                                            <span className="hidden sm:inline text-slate-300 dark:text-zinc-750">•</span>
                                                            <span className="hidden sm:inline text-slate-500 dark:text-zinc-400 font-medium">
                                                                4 Fase NASM
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Detail Kompensasi (Hanya muncul jika Terbuka) */}
                                                    {isOpen && (
                                                        <div className="p-3.5 sm:p-4 border-t border-slate-200 dark:border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-4 animate-in fade-in duration-150">
                                                            {/* Kolom Kiri Dalam: Ilustrasi Visual & Ketidakseimbangan Otot */}
                                                            <div className="lg:col-span-5 space-y-3 lg:border-r border-slate-100 dark:border-zinc-800 lg:pr-4">
                                                                <div className="flex items-start gap-3">
                                                                    {comp.image_path && (
                                                                        <div className="bg-slate-50 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800 rounded-md p-1.5 shrink-0">
                                                                            <img
                                                                                src={
                                                                                    comp.image_path.startsWith('/')
                                                                                        ? comp.image_path
                                                                                        : `/storage/${comp.image_path}`
                                                                                }
                                                                                alt={comp.name}
                                                                                className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-sm"
                                                                            />
                                                                        </div>
                                                                    )}

                                                                    <div className="space-y-2 flex-1 min-w-0">
                                                                        {/* Overactive Muscles */}
                                                                        <div className="space-y-0.5">
                                                                            <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-semibold text-[11px]">
                                                                                <Flame size={12} className="shrink-0" />
                                                                                <span>Overactive (Tegang)</span>
                                                                            </div>
                                                                            {overactiveList.length > 0 ? (
                                                                                <p className="text-[11px] text-slate-700 dark:text-zinc-300 leading-relaxed font-normal">
                                                                                    {overactiveList.join(', ')}
                                                                                </p>
                                                                            ) : (
                                                                                <p className="text-[11px] text-slate-400 italic">-</p>
                                                                            )}
                                                                        </div>

                                                                        {/* Underactive Muscles */}
                                                                        <div className="space-y-0.5">
                                                                            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                                                                                <Dumbbell size={12} className="shrink-0" />
                                                                                <span>Underactive (Lemah)</span>
                                                                            </div>
                                                                            {underactiveList.length > 0 ? (
                                                                                <p className="text-[11px] text-slate-700 dark:text-zinc-300 leading-relaxed font-normal">
                                                                                    {underactiveList.join(', ')}
                                                                                </p>
                                                                            ) : (
                                                                                <p className="text-[11px] text-slate-400 italic">-</p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Potensi Cedera */}
                                                                {injuriesList.length > 0 && (
                                                                    <div className="space-y-0.5 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                                                                        <div className="flex items-center gap-1.5 text-slate-800 dark:text-zinc-200 font-semibold text-[11px]">
                                                                            <ShieldAlert size={12} className="text-slate-500 dark:text-zinc-400 shrink-0" />
                                                                            <span>Potensi Risiko Cedera</span>
                                                                        </div>
                                                                        <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed font-normal">
                                                                            {injuriesList.join(', ')}
                                                                        </p>
                                                                    </div>
                                                                )}

                                                                {/* Visual Body Toggle */}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setExpandedCompVisualId(
                                                                            expandedCompVisualId === comp.id ? null : comp.id
                                                                        )
                                                                    }
                                                                    className="w-full py-1.5 px-2.5 rounded text-[11px] font-semibold flex items-center justify-center gap-1.5 border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
                                                                >
                                                                    <Activity size={12} className="text-emerald-600 dark:text-emerald-400" />
                                                                    <span>
                                                                        {expandedCompVisualId === comp.id
                                                                            ? 'Sembunyikan Peta Visual'
                                                                            : 'Lihat Peta Visual Temuan Ini'}
                                                                    </span>
                                                                </button>
                                                            </div>

                                                            {/* Kolom Kanan Dalam: 4-Fase Protokol Latihan Korektif */}
                                                            <div className="lg:col-span-7 space-y-2.5">
                                                                <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-zinc-800">
                                                                    <Zap size={13} className="text-emerald-600 dark:text-emerald-400" />
                                                                    <h5 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-tight">
                                                                        Protokol Korektif (4 Fase NASM)
                                                                    </h5>
                                                                </div>

                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                                    {/* Phase 1: Inhibit */}
                                                                    <div className="bg-slate-50/50 dark:bg-zinc-900/30 border border-slate-200/80 dark:border-zinc-800 rounded p-2.5 flex flex-col justify-between">
                                                                        <div>
                                                                            <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-200/60 dark:border-zinc-800">
                                                                                <span className="w-4 h-4 rounded bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center justify-center shrink-0">
                                                                                    1
                                                                                </span>
                                                                                <div className="flex items-baseline gap-1.5">
                                                                                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                                                        Inhibit
                                                                                    </span>
                                                                                    <span className="text-[10px] text-slate-500">
                                                                                        SMR
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                            <ul className="space-y-0.5 text-[11px] text-slate-700 dark:text-zinc-300 mt-2">
                                                                                {splitItems(comp.exercises_smr).map((m, i) => (
                                                                                    <li key={i} className="flex items-start gap-1 leading-snug">
                                                                                        <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                                                                        <span>{m}</span>
                                                                                    </li>
                                                                                ))}
                                                                            </ul>
                                                                        </div>
                                                                        {comp.image_smr && (
                                                                            <img
                                                                                src={comp.image_smr.startsWith('/') ? comp.image_smr : `/storage/${comp.image_smr}`}
                                                                                alt="SMR"
                                                                                className="mt-2 h-12 w-auto max-w-full object-contain rounded border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-0.5"
                                                                            />
                                                                        )}
                                                                    </div>

                                                                    {/* Phase 2: Lengthen */}
                                                                    <div className="bg-slate-50/50 dark:bg-zinc-900/30 border border-slate-200/80 dark:border-zinc-800 rounded p-2.5 flex flex-col justify-between">
                                                                        <div>
                                                                            <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-200/60 dark:border-zinc-800">
                                                                                <span className="w-4 h-4 rounded bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center justify-center shrink-0">
                                                                                    2
                                                                                </span>
                                                                                <div className="flex items-baseline gap-1.5">
                                                                                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                                                        Lengthen
                                                                                    </span>
                                                                                    <span className="text-[10px] text-slate-500">
                                                                                        Stretching
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                            <ul className="space-y-0.5 text-[11px] text-slate-700 dark:text-zinc-300 mt-2">
                                                                                {splitItems(comp.exercises_stretching).map((m, i) => (
                                                                                    <li key={i} className="flex items-start gap-1 leading-snug">
                                                                                        <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                                                                        <span>{m}</span>
                                                                                    </li>
                                                                                ))}
                                                                            </ul>
                                                                        </div>
                                                                        {comp.image_stretching && (
                                                                            <img
                                                                                src={comp.image_stretching.startsWith('/') ? comp.image_stretching : `/storage/${comp.image_stretching}`}
                                                                                alt="Stretching"
                                                                                className="mt-2 h-12 w-auto max-w-full object-contain rounded border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-0.5"
                                                                            />
                                                                        )}
                                                                    </div>

                                                                    {/* Phase 3: Activate */}
                                                                    <div className="bg-slate-50/50 dark:bg-zinc-900/30 border border-slate-200/80 dark:border-zinc-800 rounded p-2.5 flex flex-col justify-between">
                                                                        <div>
                                                                            <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-200/60 dark:border-zinc-800">
                                                                                <span className="w-4 h-4 rounded bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center justify-center shrink-0">
                                                                                    3
                                                                                </span>
                                                                                <div className="flex items-baseline gap-1.5">
                                                                                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                                                        Activate
                                                                                    </span>
                                                                                    <span className="text-[10px] text-slate-500">
                                                                                        Isometrik
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                            <ul className="space-y-0.5 text-[11px] text-slate-700 dark:text-zinc-300 mt-2">
                                                                                {splitItems(comp.exercises_isometrics).map((m, i) => (
                                                                                    <li key={i} className="flex items-start gap-1 leading-snug">
                                                                                        <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                                                                        <span>{m}</span>
                                                                                    </li>
                                                                                ))}
                                                                            </ul>
                                                                        </div>
                                                                        {comp.image_isometrics && (
                                                                            <img
                                                                                src={comp.image_isometrics.startsWith('/') ? comp.image_isometrics : `/storage/${comp.image_isometrics}`}
                                                                                alt="Isometrics"
                                                                                className="mt-2 h-12 w-auto max-w-full object-contain rounded border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-0.5"
                                                                            />
                                                                        )}
                                                                    </div>

                                                                    {/* Phase 4: Integrate */}
                                                                    <div className="bg-slate-50/50 dark:bg-zinc-900/30 border border-slate-200/80 dark:border-zinc-800 rounded p-2.5 flex flex-col justify-between">
                                                                        <div>
                                                                            <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-200/60 dark:border-zinc-800">
                                                                                <span className="w-4 h-4 rounded bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center justify-center shrink-0">
                                                                                    4
                                                                                </span>
                                                                                <div className="flex items-baseline gap-1.5">
                                                                                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                                                        Integrate
                                                                                    </span>
                                                                                    <span className="text-[10px] text-slate-500">
                                                                                        Integrasi
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                            <ul className="space-y-0.5 text-[11px] text-slate-700 dark:text-zinc-300 mt-2">
                                                                                {splitItems(comp.exercises_integrated).map((m, i) => (
                                                                                    <li key={i} className="flex items-start gap-1 leading-snug">
                                                                                        <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                                                                        <span>{m}</span>
                                                                                    </li>
                                                                                ))}
                                                                            </ul>
                                                                        </div>
                                                                        {comp.image_integrated && (
                                                                            <img
                                                                                src={comp.image_integrated.startsWith('/') ? comp.image_integrated : `/storage/${comp.image_integrated}`}
                                                                                alt="Integrated"
                                                                                className="mt-2 h-12 w-auto max-w-full object-contain rounded border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-0.5"
                                                                            />
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Full-width Peta Visual jika diaktifkan (Kanan Kiri: Risiko Cedera & Ketidakseimbangan Otot) */}
                                                            {expandedCompVisualId === comp.id && (
                                                                <div className="lg:col-span-12 p-3 bg-slate-50/70 dark:bg-zinc-900/40 rounded-md border border-slate-200 dark:border-zinc-800 animate-in fade-in">
                                                                    <BodyMuscleVisualizer
                                                                        overactiveMuscles={comp.overactive_muscles}
                                                                        underactiveMuscles={comp.underactive_muscles}
                                                                        possibleInjuries={comp.possible_injuries}
                                                                        category={comp.category}
                                                                        checkpoint={comp.checkpoint}
                                                                        compact={false}
                                                                        gender={athlete.gender}
                                                                        showModeSwitcher={true}
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {analysis.compensations.length === 0 && (
                                        <div className="p-8 text-center bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-md shadow-2xs space-y-2">
                                            <CheckCircle2 size={28} className="text-emerald-500 mx-auto" />
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                                                Tidak Ada Kompensasi Gerakan Terdeteksi
                                            </p>
                                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                                                Pola postur dan mekanika gerak atlet dinilai optimal tanpa deviasi biomekanik yang signifikan.
                                            </p>
                                        </div>
                                    )}

                                    {/* Link Cepat ke Galeri Postur (menggantikan duplikasi galeri penuh yang memperpanjang scroll) */}
                                    {galleries.length > 0 && (
                                        <div className="pt-1 flex items-center justify-between p-3 bg-slate-50 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800 rounded-md">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                    <Camera size={14} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                                                        Dokumentasi Foto Postur ({galleries.length} Foto)
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                        Tersedia di tab galeri dengan pengukuran goniometri digital
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('gallery')}
                                                className="text-xs font-semibold px-2.5 py-1 rounded bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 transition-colors cursor-pointer shrink-0"
                                            >
                                                Buka Galeri →
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* ═══════════════════════════════════════
                                    KOLOM KANAN (SIDEBAR): Profil Ketidakseimbangan, Catatan & Riwayat
                                   ═══════════════════════════════════════ */}
                                <div className="order-2 lg:col-span-4 space-y-4">
                                    {/* 1. Overall Muscle Imbalance Profile */}
                                    <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-md shadow-2xs">
                                        <div className="px-4 py-3 bg-slate-50 dark:bg-zinc-900/50 border-b border-slate-200 dark:border-zinc-800 rounded-t-md">
                                            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                                <Activity size={14} className="text-emerald-600 dark:text-emerald-400" />
                                                <span>Profil Ketidakseimbangan Otot</span>
                                            </h3>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                Visualisasi anatomi biomekanik &amp; temuan otot
                                            </p>
                                        </div>

                                        <div className="p-4 space-y-4">
                                            {/* Interactive Visual Body Canvas for Muscles */}
                                            <BodyMuscleVisualizer
                                                overactiveMuscles={analysis.overactive}
                                                underactiveMuscles={analysis.underactive}
                                                title="Peta Ketidakseimbangan Otot"
                                                gender={athlete.gender}
                                                hideLegend={true}
                                            />

                                            {/* Overactive List */}
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                                                    <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                                                        <Flame size={13} />
                                                        <h4 className="text-xs font-bold">
                                                            Otot Overactive
                                                        </h4>
                                                    </div>
                                                    <span className="text-[11px] font-semibold text-slate-400">
                                                        {analysis.overactive.length} otot
                                                    </span>
                                                </div>
                                                <div className="pt-0.5 max-h-40 overflow-y-auto pr-1">
                                                    {analysis.overactive.length > 0 ? (
                                                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                                                            {analysis.overactive.map((m, i) => (
                                                                <li key={i} className="flex items-baseline gap-2 py-0.5">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                                                                    <span>{m}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">
                                                            Tidak ada otot overactive
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Underactive List */}
                                            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                                                <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                                                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                                        <Dumbbell size={13} />
                                                        <h4 className="text-xs font-bold">
                                                            Otot Underactive
                                                        </h4>
                                                    </div>
                                                    <span className="text-[11px] font-semibold text-slate-400">
                                                        {analysis.underactive.length} otot
                                                    </span>
                                                </div>
                                                <div className="pt-0.5 max-h-40 overflow-y-auto pr-1">
                                                    {analysis.underactive.length > 0 ? (
                                                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                                                            {analysis.underactive.map((m, i) => (
                                                                <li key={i} className="flex items-baseline gap-2 py-0.5">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                                                    <span>{m}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">
                                                            Tidak ada otot underactive
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Injury Risk Profile (DITEMPATKAN DI ATAS DAFTAR RISIKO CEDERA) */}
                                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-2xs">
                                        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 rounded-t-md">
                                            <h3 className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                                                <ShieldAlert size={14} className="text-amber-500" />
                                                <span>Potensi Risiko Cedera</span>
                                            </h3>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                Peta hotspot dan area rentan cedera
                                            </p>
                                        </div>

                                        <div className="p-4 space-y-4">
                                            {/* Interactive Visual Body Canvas for Injury Hotspots */}
                                            <BodyMuscleVisualizer
                                                possibleInjuries={analysis.injuries}
                                                title="Peta Hotspot Risiko Cedera"
                                                gender={athlete.gender}
                                                hideLegend={true}
                                            />

                                            {/* Injuries List */}
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                                                    <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                                                        <ShieldAlert size={13} />
                                                        <h4 className="text-xs font-bold">
                                                            Risiko Cedera
                                                        </h4>
                                                    </div>
                                                    <span className="text-[11px] font-semibold text-slate-400">
                                                        {analysis.injuries.length} risiko
                                                    </span>
                                                </div>
                                                <div className="pt-0.5 max-h-48 overflow-y-auto pr-1">
                                                    {analysis.injuries.length > 0 ? (
                                                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                                                            {analysis.injuries.map((m, i) => (
                                                                <li key={i} className="flex items-baseline gap-2 py-0.5">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                                                    <span>{m}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">
                                                            Tidak ada risiko cedera
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Clinical Notes */}
                                    {latest.notes && (
                                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-2xs p-4 space-y-2">
                                            <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                                                <FileText size={14} className="text-slate-400" />
                                                <h3 className="text-xs font-bold">Catatan Klinis &amp; Observasi</h3>
                                            </div>
                                            <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-md border border-slate-100 dark:border-slate-800 whitespace-pre-line">
                                                {latest.notes}
                                            </div>
                                        </div>
                                    )}

                                    {/* 3. Evaluation History Timeline */}
                                    <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-md shadow-2xs overflow-hidden">
                                        <div className="px-4 py-3 bg-slate-50 dark:bg-zinc-900/60 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <History size={14} className="text-slate-400" />
                                                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                                                    Riwayat Sesi Evaluasi
                                                </h3>
                                            </div>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                                                {assessments.length} Sesi
                                            </span>
                                        </div>

                                        <div className="divide-y divide-slate-100 dark:divide-zinc-800 max-h-64 overflow-y-auto">
                                            {assessments.length > 0 ? (
                                                assessments.map((item, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="p-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-900/40 transition-colors"
                                                    >
                                                        <div>
                                                            <p className="font-semibold text-xs text-slate-900 dark:text-zinc-100">
                                                                {new Date(item.assessment_date).toLocaleDateString('id-ID', {
                                                                    day: 'numeric',
                                                                    month: 'short',
                                                                    year: 'numeric',
                                                                })}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400 mt-0.5">
                                                                {(item.details || []).length} kompensasi terdeteksi
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleEdit(item)}
                                                                className="p-1.5 rounded-md bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
                                                                title="Edit Sesi"
                                                            >
                                                                <Edit size={12} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(item.id)}
                                                                className="p-1.5 rounded-md bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                                                                title="Hapus Sesi"
                                                            >
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="p-6 text-center text-slate-400 text-xs">
                                                    Belum ada riwayat asesmen.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* ─── CLEAN UNBOXED EMPTY STATE ─── */
                            <div className="text-center max-w-md mx-auto py-12 sm:py-16 space-y-4">
                                <div className="w-12 h-12 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                                    <Activity size={24} />
                                </div>
                                <div className="space-y-1.5">
                                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                                        Belum Ada Data Asesmen DPA
                                    </h3>
                                    <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                                        Atlet ini belum memiliki data evaluasi postur dinamis. Mulai input temuan kompensasi gerakan sekarang.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('input')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold rounded-md text-xs shadow-2xs transition-all cursor-pointer"
                                >
                                    <Plus size={14} className="stroke-[3]" />
                                    <span>Mulai Input Asesmen</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── TAB 2: GALERI POSTUR DPA ─── */}
                {activeTab === 'gallery' && (
                    <div className="space-y-4">
                        <AthleteGallery
                            athlete={athlete}
                            galleries={galleries}
                            title="Dokumentasi &amp; Galeri Postur DPA"
                            subtitle="Unggah foto postur atlet, lakukan pengukuran sudut derajat (goniometri digital), dan simpan hasil observasi klinis."
                            canManage={true}
                        />
                    </div>
                )}

                {/* ─── TAB 3: INPUT / EDIT EVALUASI ─── */}
                {activeTab === 'input' && (
                    <div className="space-y-4">
                        <AssessmentForm
                            athleteId={athlete.id}
                            athleteGender={athlete.gender}
                            compensations={compensations}
                            galleryPhotos={galleries}
                            initialStepData={initialStepData}
                            data={data}
                            setData={setData}
                            submit={submit}
                            processing={processing}
                            isEditMode={isEditMode}
                            cancelEdit={cancelEdit}
                        />
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
