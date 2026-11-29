import React from 'react';
import {
    Document,
    Page,
    Text,
    View,
    Image,
    StyleSheet,
    Font,
    pdf,
} from '@react-pdf/renderer';
import { Athlete, DpaAssessment, DpaCompensation } from '@/types';

// Safe hyphenation callback: chunks long words to avoid layout bugs without awkward splitting
Font.registerHyphenationCallback((word) => {
    if (word.length > 20) {
        const chunks: string[] = [];
        for (let i = 0; i < word.length; i += 15) {
            chunks.push(word.substring(i, i + 15));
        }
        return chunks;
    }
    return [word];
});

// Strict Monochrome / Neutral / Clean Clinical Theme
const C = {
    black: '#09090b',
    dark: '#0f172a',
    slate900: '#0f172a',
    slate800: '#1e293b',
    slate700: '#334155',
    slate600: '#475569',
    slate500: '#64748b',
    slate400: '#94a3b8',
    slate300: '#cbd5e1',
    slate200: '#e2e8f0',
    border: '#e2e8f0',
    bgLight: '#f8fafc',
    bgMuted: '#f1f5f9',
    white: '#ffffff',
    brandGreen: '#047857',
    brandGreenDark: '#064e3b',
    brandGreenLight: '#ecfdf5',
    brandGreenBorder: '#a7f3d0',
    roseDark: '#9f1239',
    emeraldDark: '#047857',
    amberDark: '#b45309',
};

const s = StyleSheet.create({
    page: {
        paddingTop: 22,
        paddingBottom: 32,
        paddingHorizontal: 24,
        fontFamily: 'Helvetica',
        fontSize: 8,
        color: C.slate900,
        backgroundColor: C.white,
    },

    // ─── Header Section (DPA Logo Kiri, Teks Tengah, Olympus Logo Kanan) ───
    headerContainer: {
        marginBottom: 8,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 4,
    },
    headerLogoLeftBox: {
        width: 70,
        height: 38,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerLogoLeft: {
        width: 70,
        height: 38,
        objectFit: 'contain',
    },
    headerCenterBlock: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
    },
    headerSuper: {
        fontSize: 7.2,
        fontFamily: 'Helvetica-Bold',
        color: C.slate600,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        textAlign: 'center',
    },
    docTitle: {
        fontSize: 13,
        fontFamily: 'Helvetica-Bold',
        color: C.slate900,
        textTransform: 'uppercase',
        letterSpacing: -0.2,
        textAlign: 'center',
        marginTop: 2,
    },
    docSubtitle: {
        fontSize: 7,
        color: C.slate500,
        textAlign: 'center',
        marginTop: 1.5,
    },
    headerLogoRightBox: {
        width: 70,
        height: 38,
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    headerLogoRight: {
        width: 36,
        height: 36,
        objectFit: 'contain',
    },
    headerDivider: {
        height: 1.5,
        backgroundColor: C.brandGreen,
        marginTop: 6,
        marginBottom: 9,
    },

    // ─── Athlete Profile Hero Card (Rounded Kotak & Green Header) ───
    athleteCard: {
        border: `0.75pt solid ${C.brandGreen}`,
        borderRadius: 2.5,
        backgroundColor: C.white,
        overflow: 'hidden',
        marginBottom: 10,
    },
    athleteCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: C.brandGreen,
        paddingHorizontal: 9,
        paddingVertical: 4.8,
    },
    athleteCardHeaderTitle: {
        fontSize: 7.5,
        fontFamily: 'Helvetica-Bold',
        color: C.white,
        letterSpacing: 0.3,
    },
    athleteCardHeaderDate: {
        fontSize: 7,
        fontFamily: 'Helvetica-Bold',
        color: '#d1fae5',
        letterSpacing: 0.2,
    },
    athleteCardBody: {
        flexDirection: 'row',
        backgroundColor: C.white,
    },
    athleteHeroCol: {
        width: '35%',
        backgroundColor: C.white,
        paddingHorizontal: 9,
        paddingVertical: 7,
        borderRight: `0.5pt solid ${C.slate200}`,
        justifyContent: 'center',
    },
    athleteHeroTag: {
        fontSize: 6,
        fontFamily: 'Helvetica',
        color: C.slate500,
        marginBottom: 1.5,
    },
    athleteHeroName: {
        fontSize: 10.5,
        fontFamily: 'Helvetica-Bold',
        color: C.slate900,
        marginBottom: 2,
    },
    athleteHeroSub: {
        fontSize: 7,
        color: C.slate600,
        fontFamily: 'Helvetica',
    },
    athleteMetricCol: {
        width: '32.5%',
        backgroundColor: C.white,
        paddingHorizontal: 9,
        paddingVertical: 7,
        borderRight: `0.5pt solid ${C.slate200}`,
        justifyContent: 'center',
    },
    athleteMetricColLast: {
        width: '32.5%',
        backgroundColor: C.white,
        paddingHorizontal: 9,
        paddingVertical: 7,
        justifyContent: 'center',
    },
    athleteMetricItem: {
        marginBottom: 4.5,
    },
    athleteMetricItemLast: {
        marginBottom: 0,
    },
    athleteLabel: {
        fontSize: 6,
        fontFamily: 'Helvetica',
        color: C.slate500,
        marginBottom: 1,
    },
    athleteValue: {
        fontSize: 7.5,
        fontFamily: 'Helvetica-Bold',
        color: C.slate800,
    },

    // ─── Executive Summary Table (Halaman 1) ───
    summaryTable: {
        border: `0.75pt solid ${C.brandGreen}`,
        borderRadius: 2.5,
        marginBottom: 10,
        backgroundColor: C.white,
        overflow: 'hidden',
    },
    summaryTableHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: C.brandGreen,
        paddingHorizontal: 9,
        paddingVertical: 5.5,
    },
    summaryTableHeaderLeft: {
        flex: 1,
    },
    summaryTableMainTitle: {
        fontSize: 8.5,
        fontFamily: 'Helvetica-Bold',
        color: C.white,
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    summaryTableSubTitle: {
        fontSize: 7,
        color: '#d1fae5',
        marginTop: 1,
    },
    summaryTableHeaderRight: {
        alignItems: 'flex-end',
    },
    summaryTableMetaText: {
        fontSize: 7.5,
        fontFamily: 'Helvetica-Bold',
        color: C.white,
    },
    summaryTableColHeaderRow: {
        flexDirection: 'row',
        backgroundColor: C.bgLight,
        borderBottom: `0.5pt solid ${C.slate200}`,
    },
    summaryTableColHeaderCell: {
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRight: `0.5pt solid ${C.slate200}`,
    },
    summaryTableColHeaderCellLast: {
        paddingHorizontal: 8,
        paddingVertical: 5,
    },
    summaryColHeaderTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryTableColHeaderTitle: {
        fontSize: 7.2,
        fontFamily: 'Helvetica-Bold',
        color: C.slate800,
    },
    summaryColBadge: {
        backgroundColor: C.slate200,
        borderRadius: 3,
        paddingHorizontal: 4.5,
        paddingVertical: 1,
    },
    summaryColBadgeText: {
        fontSize: 6.5,
        fontFamily: 'Helvetica-Bold',
        color: C.slate700,
    },
    summaryTableColHeaderSub: {
        fontSize: 6.2,
        color: C.slate500,
        marginTop: 1.5,
    },
    summaryTableBodyRow: {
        flexDirection: 'row',
    },
    summaryTableCell: {
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRight: `0.5pt solid ${C.slate200}`,
    },
    summaryTableCellLast: {
        paddingHorizontal: 8,
        paddingVertical: 5,
    },
    tableListItem: {
        fontSize: 7.0,
        color: C.slate800,
        lineHeight: 1.3,
        paddingVertical: 1.5,
        borderBottom: `0.5pt solid #f1f5f9`,
    },
    tableEmptyText: {
        fontSize: 7.2,
        color: C.slate400,
        fontStyle: 'italic',
    },
    summaryTableFooterRow: {
        borderTop: `0.5pt solid ${C.slate200}`,
        backgroundColor: C.bgLight,
        paddingHorizontal: 8,
        paddingVertical: 4.5,
    },
    tableNotesLabel: {
        fontSize: 7.5,
        fontFamily: 'Helvetica-Bold',
        color: C.slate800,
        marginBottom: 1,
    },
    tableNotesContent: {
        fontSize: 7.2,
        color: C.slate600,
        lineHeight: 1.3,
    },

    // ─── Page 2 Running Header ───
    page2Header: {
        marginBottom: 7,
    },
    page2HeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 3,
    },
    page2HeaderTitle: {
        fontSize: 6.8,
        fontFamily: 'Helvetica-Bold',
        color: C.slate600,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    page2HeaderSub: {
        fontSize: 6.8,
        fontFamily: 'Helvetica-Bold',
        color: C.brandGreen,
    },
    page2HeaderDivider: {
        height: 1,
        backgroundColor: C.brandGreen,
        marginTop: 2,
        marginBottom: 6,
    },

    // ─── Section Header ───
    sectionHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: C.brandGreenLight,
        borderLeft: `3pt solid ${C.brandGreen}`,
        borderBottom: `0.5pt solid ${C.brandGreenBorder}`,
        paddingVertical: 4.5,
        paddingHorizontal: 8,
        marginBottom: 7,
    },
    sectionHeadingText: {
        fontSize: 8.5,
        fontFamily: 'Helvetica-Bold',
        color: C.brandGreenDark,
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    sectionBadge: {
        fontSize: 7.5,
        fontFamily: 'Helvetica-Bold',
        color: C.brandGreenDark,
    },

    // ─── Unified Matrix Table (Multi-Page Continuous) ───
    matrixTable: {
        border: `0.75pt solid ${C.slate300}`,
        borderRadius: 3.5,
        backgroundColor: C.white,
        overflow: 'hidden',
        marginBottom: 10,
    },
    matrixHeaderRow: {
        flexDirection: 'row',
        backgroundColor: C.brandGreen,
    },
    matrixColDeviasi: {
        width: '30%',
        paddingHorizontal: 8,
        paddingVertical: 5.5,
        borderRight: `0.5pt solid ${C.brandGreenDark}`,
    },
    matrixColPhase: {
        width: '17.5%',
        paddingHorizontal: 7,
        paddingVertical: 5.5,
        borderRight: `0.5pt solid ${C.brandGreenDark}`,
    },
    matrixColPhaseLast: {
        width: '17.5%',
        paddingHorizontal: 7,
        paddingVertical: 5.5,
    },
    matrixHeaderTitle: {
        fontSize: 7.5,
        fontFamily: 'Helvetica-Bold',
        color: C.white,
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    matrixRow: {
        flexDirection: 'row',
        borderBottom: `0.75pt solid ${C.slate300}`,
        backgroundColor: C.white,
    },
    matrixRowLast: {
        flexDirection: 'row',
        backgroundColor: C.white,
    },
    matrixCellDeviasi: {
        width: '30%',
        paddingHorizontal: 8,
        paddingVertical: 7,
        borderRight: `0.5pt solid ${C.slate200}`,
    },
    matrixCellPhase: {
        width: '17.5%',
        paddingHorizontal: 6,
        paddingVertical: 7,
        borderRight: `0.5pt solid ${C.slate200}`,
    },
    matrixCellPhaseLast: {
        width: '17.5%',
        paddingHorizontal: 6,
        paddingVertical: 7,
    },
    deviationHeaderRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 5,
    },
    deviationNumBadge: {
        backgroundColor: C.bgMuted,
        border: `0.5pt solid ${C.slate300}`,
        borderRadius: 2,
        paddingHorizontal: 3.5,
        paddingVertical: 1.5,
        marginRight: 4.5,
        marginTop: 0.5,
    },
    deviationNumText: {
        fontSize: 6.8,
        fontFamily: 'Helvetica-Bold',
        color: C.slate700,
    },
    deviationTitleBox: {
        flex: 1,
    },
    deviationName: {
        fontSize: 8.2,
        fontFamily: 'Helvetica-Bold',
        color: C.slate900,
        lineHeight: 1.25,
    },
    deviationMeta: {
        fontSize: 6.5,
        fontFamily: 'Helvetica',
        color: C.slate500,
        marginTop: 1.5,
    },
    matrixMuscleGroup: {
        marginTop: 2,
        backgroundColor: '#f8fafc',
        border: `0.5pt solid ${C.slate200}`,
        borderRadius: 2.5,
        paddingHorizontal: 5,
        paddingVertical: 3.5,
    },
    analysisRow: {
        marginBottom: 3,
    },
    analysisRowLast: {
        marginBottom: 0,
    },
    analysisLabel: {
        fontSize: 6,
        fontFamily: 'Helvetica-Bold',
        color: C.slate800,
        marginBottom: 0.5,
    },
    analysisValue: {
        fontSize: 6.8,
        fontFamily: 'Helvetica',
        color: C.slate600,
        lineHeight: 1.25,
    },
    matrixItemText: {
        fontSize: 7.0,
        fontFamily: 'Helvetica',
        color: C.slate800,
        lineHeight: 1.25,
        marginBottom: 2.5,
    },
    matrixEmptyText: {
        fontSize: 7.2,
        fontFamily: 'Helvetica',
        color: C.slate400,
        fontStyle: 'italic',
    },

    // ─── Footer Section ───
    footer: {
        position: 'absolute',
        bottom: 14,
        left: 26,
        right: 26,
        paddingTop: 6,
        borderTop: `0.5pt solid ${C.slate300}`,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    footerLeft: {
        fontSize: 6.5,
        fontFamily: 'Helvetica-Bold',
        color: C.slate700,
    },
    footerRight: {
        fontSize: 6.5,
        color: C.slate500,
    },
});

interface DpaReportProps {
    athlete: Athlete;
    assessment: DpaAssessment;
    compensations: DpaCompensation[];
    overactiveMuscles: string[];
    underactiveMuscles: string[];
    possibleInjuries: string[];
    compImages?: Record<string, string>;
    dpaLogoUrl?: string;
    olympusLogoUrl?: string;
}

export function DpaReportPdfDocument({
    athlete,
    assessment,
    compensations,
    overactiveMuscles,
    underactiveMuscles,
    possibleInjuries,
    compImages,
    dpaLogoUrl,
    olympusLogoUrl,
}: DpaReportProps) {
    const defaultDpaLogo = typeof window !== 'undefined' ? `${window.location.origin}/assets/images/dpa-logo.png` : '/assets/images/dpa-logo.png';
    const defaultOlympusLogo = typeof window !== 'undefined' ? `${window.location.origin}/assets/images/olympus-logo.png` : '/assets/images/olympus-logo.png';
    const dpaLogoSrc = dpaLogoUrl || defaultDpaLogo;
    const olympusLogoSrc = olympusLogoUrl || defaultOlympusLogo;
    const rawDate = assessment.assessment_date ? new Date(assessment.assessment_date) : new Date();
    const formattedDate = rawDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const splitText = (text?: string): string[] => {
        if (!text) return [];
        return text
            .split(/[\n,]/)
            .map((s) => s.trim().replace(/^-\s*/, ''))
            .filter(Boolean);
    };

    // Chunk compensations (4 per page) so each page has its own fully closed table with a repeating header
    const CHUNK_SIZE = 4;
    const compensationChunks: DpaCompensation[][] = [];
    if (compensations && compensations.length > 0) {
        for (let i = 0; i < compensations.length; i += CHUNK_SIZE) {
            compensationChunks.push(compensations.slice(i, i + CHUNK_SIZE));
        }
    }

    return (
        <Document>
            <Page size="A4" orientation="portrait" style={s.page} wrap>
                {/* ─── Header Institusi (Halaman 1) ─── */}
                <View style={s.headerContainer}>
                    <View style={s.headerRow}>
                        {/* Kiri: Logo DPA */}
                        <View style={s.headerLogoLeftBox}>
                            {dpaLogoSrc ? (
                                <Image src={dpaLogoSrc} style={s.headerLogoLeft} />
                            ) : null}
                        </View>

                        {/* Tengah: Teks Informasi Laporan & Institusi */}
                        <View style={s.headerCenterBlock}>
                            <Text style={s.headerSuper}>
                                PKO UNESA x OLYMPUS TRAINING SURABAYA
                            </Text>
                            <Text style={s.docTitle}>
                                DYNAMIC POSTURAL ASSESSMENT
                            </Text>
                            <Text style={s.docSubtitle}>
                                Evaluasi Rantai Kinetik, Pemetaan Otot & Protokol Korektif NASM
                            </Text>
                        </View>

                        {/* Kanan: Logo Olympus */}
                        <View style={s.headerLogoRightBox}>
                            {olympusLogoSrc ? (
                                <Image src={olympusLogoSrc} style={s.headerLogoRight} />
                            ) : null}
                        </View>
                    </View>
                    <View style={s.headerDivider} />
                </View>

                {/* ─── Athlete Profile Card (Clean Clinical Standard) ─── */}
                <View style={s.athleteCard} wrap={false}>
                    {/* Header Bar Hijau (Rounded Kotak) */}
                    <View style={s.athleteCardHeader}>
                        <Text style={s.athleteCardHeaderTitle}>
                            PROFIL ATLET & DATA BIOMEKANIKA
                        </Text>
                        <Text style={s.athleteCardHeaderDate}>
                            Evaluasi: {formattedDate}
                        </Text>
                    </View>

                    {/* Body Hero Content */}
                    <View style={s.athleteCardBody}>
                        {/* Kolom 1: Hero Nama & Demografi Atlet */}
                        <View style={s.athleteHeroCol}>
                            <Text style={s.athleteHeroTag}>Nama Lengkap Atlet</Text>
                            <Text style={s.athleteHeroName}>{athlete.full_name}</Text>
                            <Text style={s.athleteHeroSub}>
                                {athlete.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                                {athlete.age ? `, ${athlete.age} Tahun` : ''}
                            </Text>
                        </View>

                        {/* Kolom 2: Antropometri & BMI */}
                        <View style={s.athleteMetricCol}>
                            <View style={s.athleteMetricItem}>
                                <Text style={s.athleteLabel}>Tinggi / Berat Badan</Text>
                                <Text style={s.athleteValue}>
                                    {athlete.height_cm ? `${athlete.height_cm} cm` : '-'} / {athlete.weight_kg ? `${athlete.weight_kg} kg` : '-'}
                                </Text>
                            </View>
                            <View style={s.athleteMetricItemLast}>
                                <Text style={s.athleteLabel}>Indeks Massa Tubuh (BMI)</Text>
                                <Text style={s.athleteValue}>
                                    {athlete.bmi ? `BMI ${athlete.bmi}` : '-'} {athlete.bmi_category ? `(${athlete.bmi_category})` : ''}
                                </Text>
                            </View>
                        </View>

                        {/* Kolom 3: Kaki Dominan & Tim Asesor */}
                        <View style={s.athleteMetricColLast}>
                            <View style={s.athleteMetricItem}>
                                <Text style={s.athleteLabel}>Kaki Dominan</Text>
                                <Text style={s.athleteValue}>
                                    {athlete.dominant_side === 'L' ? 'Kiri (L)' : athlete.dominant_side === 'R' ? 'Kanan (R)' : 'Bilateral'}
                                </Text>
                            </View>
                            <View style={s.athleteMetricItemLast}>
                                <Text style={s.athleteLabel}>Tim Asesor</Text>
                                <Text style={s.athleteValue}>
                                    {assessment.assessor?.name || 'Lead Biomechanist'}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* ─── Tabel Ringkasan Observasi Biomekanika (Executive Summary Table) ─── */}
                <View style={s.summaryTable} wrap={false}>
                    {/* Header Judul Utama Tabel */}
                    <View style={s.summaryTableHeaderRow}>
                        <View style={s.summaryTableHeaderLeft}>
                            <Text style={s.summaryTableMainTitle}>
                                Ringkasan Hasil Observasi Biomekanika
                            </Text>
                            <Text style={s.summaryTableSubTitle}>
                                {compensations.length > 0
                                    ? `${compensations.length} deviasi kinetik teridentifikasi membutuhkan intervensi korektif.`
                                    : 'Postur dan pola gerak atlet dinilai optimal tanpa deviasi signifikan.'}
                            </Text>
                        </View>
                        <View style={s.summaryTableHeaderRight}>
                            <Text style={s.summaryTableMetaText}>
                                {compensations.length} Kompensasi | {overactiveMuscles.length} Overactive | {underactiveMuscles.length} Underactive
                            </Text>
                        </View>
                    </View>

                    {/* Header Kolom Tabel */}
                    <View style={s.summaryTableColHeaderRow}>
                        <View style={[s.summaryTableColHeaderCell, { width: '33.33%' }]}>
                            <View style={s.summaryColHeaderTop}>
                                <Text style={s.summaryTableColHeaderTitle}>Otot Overactive</Text>
                                <View style={s.summaryColBadge}>
                                    <Text style={s.summaryColBadgeText}>{overactiveMuscles.length}</Text>
                                </View>
                            </View>
                            <Text style={s.summaryTableColHeaderSub}>Tegang / Hiperaktif</Text>
                        </View>
                        <View style={[s.summaryTableColHeaderCell, { width: '33.33%' }]}>
                            <View style={s.summaryColHeaderTop}>
                                <Text style={s.summaryTableColHeaderTitle}>Otot Underactive</Text>
                                <View style={s.summaryColBadge}>
                                    <Text style={s.summaryColBadgeText}>{underactiveMuscles.length}</Text>
                                </View>
                            </View>
                            <Text style={s.summaryTableColHeaderSub}>Lemah / Terinhibisi</Text>
                        </View>
                        <View style={[s.summaryTableColHeaderCellLast, { width: '33.34%' }]}>
                            <View style={s.summaryColHeaderTop}>
                                <Text style={s.summaryTableColHeaderTitle}>Risiko Cedera</Text>
                                <View style={s.summaryColBadge}>
                                    <Text style={s.summaryColBadgeText}>{possibleInjuries.length}</Text>
                                </View>
                            </View>
                            <Text style={s.summaryTableColHeaderSub}>Potensi Rantai Kinetik</Text>
                        </View>
                    </View>

                    {/* Baris Isi Data Tabel */}
                    <View style={s.summaryTableBodyRow}>
                        {/* Overactive (Semua Disebutkan) */}
                        <View style={[s.summaryTableCell, { width: '33.33%' }]}>
                            {overactiveMuscles.length > 0 ? (
                                overactiveMuscles.map((m, i) => (
                                    <Text key={i} style={s.tableListItem}>{m}</Text>
                                ))
                            ) : (
                                <Text style={s.tableEmptyText}>Tidak ada deviasi terdeteksi</Text>
                            )}
                        </View>

                        {/* Underactive (Semua Disebutkan) */}
                        <View style={[s.summaryTableCell, { width: '33.33%' }]}>
                            {underactiveMuscles.length > 0 ? (
                                underactiveMuscles.map((m, i) => (
                                    <Text key={i} style={s.tableListItem}>{m}</Text>
                                ))
                            ) : (
                                <Text style={s.tableEmptyText}>Tidak ada kelemahan terdeteksi</Text>
                            )}
                        </View>

                        {/* Potential Injuries (Semua Disebutkan) */}
                        <View style={[s.summaryTableCellLast, { width: '33.34%' }]}>
                            {possibleInjuries.length > 0 ? (
                                possibleInjuries.map((inj, i) => (
                                    <Text key={i} style={s.tableListItem}>{inj}</Text>
                                ))
                            ) : (
                                <Text style={s.tableEmptyText}>Risiko cedera kinetik rendah</Text>
                            )}
                        </View>
                    </View>

                    {/* Catatan Klinis Asesor (jika ada) */}
                    {assessment.notes ? (
                        <View style={s.summaryTableFooterRow}>
                            <Text style={s.tableNotesLabel}>Catatan Klinis & Rekomendasi Asesor:</Text>
                            <Text style={s.tableNotesContent}>{assessment.notes}</Text>
                        </View>
                    ) : null}
                </View>

                {/* ─── Detail Temuan Kompensasi & Protokol 4 Fase NASM (Halaman 2+) ─── */}
                {compensationChunks.map((chunk, chunkIdx) => (
                    <View key={chunkIdx} break={true}>
                        {/* Running Header Halaman 2+ */}
                        <View style={s.page2Header}>
                            <View style={s.page2HeaderRow}>
                                <Text style={s.page2HeaderTitle}>
                                    PKO UNESA x OLYMPUS TRAINING SURABAYA | LEMBAR PROTOKOL KOREKTIF
                                </Text>
                                <Text style={s.page2HeaderSub}>
                                    {athlete.full_name} | {formattedDate}
                                </Text>
                            </View>
                            <View style={s.page2HeaderDivider} />
                        </View>

                        {/* Section Heading */}
                        <View style={s.sectionHeading}>
                            <Text style={s.sectionHeadingText}>
                                {chunkIdx === 0
                                    ? 'Detail Temuan Kompensasi Gerak & Protokol Korektif (4 Fase NASM)'
                                    : `Lanjutan Protokol Korektif NASM (Temuan ${chunkIdx * CHUNK_SIZE + 1} - ${Math.min((chunkIdx + 1) * CHUNK_SIZE, compensations.length)})`}
                            </Text>
                            <Text style={s.sectionBadge}>
                                {chunkIdx === 0
                                    ? `${compensations.length} TEMUAN TERVERIFIKASI`
                                    : `BAGIAN ${chunkIdx + 1} DARI ${compensationChunks.length}`}
                            </Text>
                        </View>

                        {/* TABEL LENGKAP MANDIRI (Tutup Dulu, Baru Dibuka per Halaman) */}
                        <View style={s.matrixTable}>
                            {/* Header Kolom Tabel Master */}
                            <View style={s.matrixHeaderRow}>
                                <View style={s.matrixColDeviasi}>
                                    <Text style={s.matrixHeaderTitle}>TEMUAN DEVIASI & ANALISIS OTOT</Text>
                                </View>
                                <View style={s.matrixColPhase}>
                                    <Text style={s.matrixHeaderTitle}>1. INHIBIT (SMR)</Text>
                                </View>
                                <View style={s.matrixColPhase}>
                                    <Text style={s.matrixHeaderTitle}>2. LENGTHEN (REGANG)</Text>
                                </View>
                                <View style={s.matrixColPhase}>
                                    <Text style={s.matrixHeaderTitle}>3. ACTIVATE (KUAT)</Text>
                                </View>
                                <View style={s.matrixColPhaseLast}>
                                    <Text style={s.matrixHeaderTitle}>4. INTEGRATE (GERAK)</Text>
                                </View>
                            </View>

                            {/* Baris per Kompensasi dalam Chunk Ini */}
                            {chunk.map((comp, itemIdx) => {
                                const globalIdx = chunkIdx * CHUNK_SIZE + itemIdx;
                                const smrList = splitText(comp.exercises_smr);
                                const stretchList = splitText(comp.exercises_stretching);
                                const isometricsList = splitText(comp.exercises_isometrics);
                                const integratedList = splitText(comp.exercises_integrated);
                                const isLastInChunk = itemIdx === chunk.length - 1;

                                return (
                                    <View
                                        key={comp.id || globalIdx}
                                        style={isLastInChunk ? s.matrixRowLast : s.matrixRow}
                                        wrap={false}
                                    >
                                        {/* Kolom 1: Temuan Deviasi, Kategori, Otot Over/Underactive & Risiko */}
                                        <View style={s.matrixCellDeviasi}>
                                            <View style={s.deviationHeaderRow}>
                                                <View style={s.deviationNumBadge}>
                                                    <Text style={s.deviationNumText}>
                                                        {String(globalIdx + 1).padStart(2, '0')}
                                                    </Text>
                                                </View>
                                                <View style={s.deviationTitleBox}>
                                                    <Text style={s.deviationName}>{comp.name}</Text>
                                                    <Text style={s.deviationMeta}>
                                                        {comp.checkpoint || 'Anterior View'} {comp.category ? `| ${comp.category}` : ''}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View style={s.matrixMuscleGroup}>
                                                <View style={s.analysisRow}>
                                                    <Text style={s.analysisLabel}>Otot Overactive (Tegang):</Text>
                                                    <Text style={s.analysisValue}>
                                                        {splitText(comp.overactive_muscles).join(', ') || '-'}
                                                    </Text>
                                                </View>
                                                <View style={s.analysisRow}>
                                                    <Text style={s.analysisLabel}>Otot Underactive (Lemah):</Text>
                                                    <Text style={s.analysisValue}>
                                                        {splitText(comp.underactive_muscles).join(', ') || '-'}
                                                    </Text>
                                                </View>
                                                {comp.possible_injuries ? (
                                                    <View style={s.analysisRowLast}>
                                                        <Text style={s.analysisLabel}>Potensi Risiko Cedera:</Text>
                                                        <Text style={s.analysisValue}>
                                                            {splitText(comp.possible_injuries).join(', ')}
                                                        </Text>
                                                    </View>
                                                ) : null}
                                            </View>
                                        </View>

                                        {/* Kolom 2: Fase 1 Inhibit */}
                                        <View style={s.matrixCellPhase}>
                                            {smrList.length > 0 ? (
                                                smrList.map((m, i) => (
                                                    <Text key={i} style={s.matrixItemText}>{m}</Text>
                                                ))
                                            ) : (
                                                <Text style={s.matrixEmptyText}>-</Text>
                                            )}
                                        </View>

                                        {/* Kolom 3: Fase 2 Lengthen */}
                                        <View style={s.matrixCellPhase}>
                                            {stretchList.length > 0 ? (
                                                stretchList.map((m, i) => (
                                                    <Text key={i} style={s.matrixItemText}>{m}</Text>
                                                ))
                                            ) : (
                                                <Text style={s.matrixEmptyText}>-</Text>
                                            )}
                                        </View>

                                        {/* Kolom 4: Fase 3 Activate */}
                                        <View style={s.matrixCellPhase}>
                                            {isometricsList.length > 0 ? (
                                                isometricsList.map((m, i) => (
                                                    <Text key={i} style={s.matrixItemText}>{m}</Text>
                                                ))
                                            ) : (
                                                <Text style={s.matrixEmptyText}>-</Text>
                                            )}
                                        </View>

                                        {/* Kolom 5: Fase 4 Integrate */}
                                        <View style={s.matrixCellPhaseLast}>
                                            {integratedList.length > 0 ? (
                                                integratedList.map((m, i) => (
                                                    <Text key={i} style={s.matrixItemText}>{m}</Text>
                                                ))
                                            ) : (
                                                <Text style={s.matrixEmptyText}>-</Text>
                                            )}
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                ))}

                {/* ─── Footer Section ─── */}
                <View style={s.footer} fixed>
                    <Text style={s.footerLeft}>
                        PKO UNESA x OLYMPUS TRAINING SURABAYA | ATHLETE DPA CLINICAL REPORT
                    </Text>
                    <Text
                        style={s.footerRight}
                        render={({ pageNumber, totalPages }) =>
                            `Halaman ${pageNumber} dari ${totalPages}`
                        }
                    />
                </View>
            </Page>
        </Document>
    );
}

/**
 * Converts any image format into JPEG Data URL via Canvas for React-PDF stability.
 */
async function imageToJpegDataUrl(
    url: string,
    format: 'jpeg' | 'png' = 'jpeg',
): Promise<string | null> {
    return new Promise((resolve) => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';

        const drawAndExport = (imageEl: HTMLImageElement) => {
            try {
                const canvas = document.createElement('canvas');
                const width = imageEl.naturalWidth || imageEl.width || 400;
                const height = imageEl.naturalHeight || imageEl.height || 300;
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(null);
                    return;
                }

                if (format === 'jpeg') {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, width, height);
                } else {
                    ctx.clearRect(0, 0, width, height);
                }
                ctx.drawImage(imageEl, 0, 0, width, height);

                const dataUrl = canvas.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg', 0.92);
                resolve(dataUrl);
            } catch (err) {
                console.warn('Canvas conversion failed:', err);
                resolve(null);
            }
        };

        img.onload = () => drawAndExport(img);

        img.onerror = () => {
            fetch(url, { mode: 'cors' })
                .then((r) => {
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.blob();
                })
                .then((blob) => {
                    const objectUrl = URL.createObjectURL(blob);
                    const fallbackImg = new window.Image();
                    fallbackImg.onload = () => {
                        drawAndExport(fallbackImg);
                        URL.revokeObjectURL(objectUrl);
                    };
                    fallbackImg.onerror = () => {
                        URL.revokeObjectURL(objectUrl);
                        resolve(null);
                    };
                    fallbackImg.src = objectUrl;
                })
                .catch(() => resolve(null));
        };

        img.src = url;
    });
}

/**
 * Main export function for DPA Assessment PDF
 */
export async function generateDpaAssessmentPdf(
    athlete: Athlete,
    assessment: DpaAssessment,
    compensations: DpaCompensation[],
    overactiveMuscles: string[],
    underactiveMuscles: string[],
    possibleInjuries: string[],
): Promise<Blob> {
    const compImages: Record<string, string> = {};

    // Preload logos and compensation images concurrently
    const [dpaLogoData, olympusLogoData] = await Promise.all([
        imageToJpegDataUrl(`${window.location.origin}/assets/images/dpa-logo.png`, 'png'),
        imageToJpegDataUrl(`${window.location.origin}/assets/images/olympus-logo.png`, 'png'),
        ...compensations.map(async (comp) => {
            const path = comp.image_path;
            if (!path) return;

            const url = path.startsWith('http')
                ? path
                : `${window.location.origin}${path.startsWith('/') ? '' : '/'}${path}`;

            const dataUrl = await imageToJpegDataUrl(url);
            if (dataUrl) {
                compImages[path] = dataUrl;
            }
        }),
    ]);

    const blob = await pdf(
        <DpaReportPdfDocument
            athlete={athlete}
            assessment={assessment}
            compensations={compensations}
            overactiveMuscles={overactiveMuscles}
            underactiveMuscles={underactiveMuscles}
            possibleInjuries={possibleInjuries}
            compImages={compImages}
            dpaLogoUrl={dpaLogoData || undefined}
            olympusLogoUrl={olympusLogoData || undefined}
        />,
    ).toBlob();

    return blob;
}

export default DpaReportPdfDocument;
