import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassPanel } from './GlassPanel';
import type { MedicationDoseStatus, UpcomingMedicationDose } from '@/services/medications';
import { homeColors } from '@/theme/tokens';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const pad = (n: number) => String(n).padStart(2, '0');
const WEEKDAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

function formatDoseDate(date: Date, now: Date) {
  const dayStart = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const dayOffset = Math.round((dayStart(date) - dayStart(now)) / 86_400_000);
  if (dayOffset === 0) return 'วันนี้';
  if (dayOffset === 1) return 'พรุ่งนี้';
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()}/${date.getMonth() + 1}`;
}

/**
 * วงนับก้าว + แถว CALORIE / DISTANCE / TIME — แตะเพื่อไปหน้า Health status
 * TODO(data): ยังไม่มีแหล่งข้อมูลแคลอรี/ระยะทาง/เวลา จึงแสดง 0.0 ตามดีไซน์
 */
export function ActivitySummary({ steps, onPress }: { steps: number; onPress: () => void }) {
  const stats: { icon: IconName; label: string; unit: string }[] = [
    { icon: 'flame', label: 'CALORIE', unit: 'KCAL' },
    { icon: 'location', label: 'DISTANCE', unit: 'KM' },
    { icon: 'time', label: 'TIME', unit: 'H' },
  ];
  return (
    <Pressable style={styles.activity} onPress={onPress} accessibilityRole="button" accessibilityLabel="Health status">
      <View style={styles.stepCard}>
        <View style={styles.stepHead}>
          <View style={styles.stepIcon}>
            <Ionicons name="footsteps" size={13} color="#fff" />
          </View>
          <Text style={styles.stepTag}>STEP COUNT</Text>
        </View>
        <View style={styles.ring}>
          <Text style={styles.stepValue} numberOfLines={1}>
            {Math.max(0, Math.round(steps))}
          </Text>
        </View>
      </View>
      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={styles.stat}>
            <Ionicons name={s.icon} size={22} color="#111" />
            <Text style={styles.statLabel}>{s.label}</Text>
            <Text style={styles.statValue}>0.0</Text>
            <Text style={styles.statUnit}>{s.unit}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

/**
 * การ์ดยาถัดไป — แตะการ์ดไปหน้า MediRemind, แตะเวลาเพื่อบันทึก/ยกเลิกสถานะกินยา
 * สีเส้นใต้ชื่อยา: เขียว = กินแล้ว, แดง = ยังไม่กิน, ฟ้าหม่น = ไม่มีคิว
 */
export function MedicineCard({
  nextDose,
  doseStatus,
  doseStatusSaving,
  medicationLoading,
  medicationError,
  now,
  onToggleDoseStatus,
  onPress,
}: {
  nextDose: UpcomingMedicationDose | null;
  doseStatus: MedicationDoseStatus | null;
  doseStatusSaving: boolean;
  medicationLoading: boolean;
  medicationError: boolean;
  now: Date;
  onToggleDoseStatus: () => void;
  onPress: () => void;
}) {
  const doseSubtitle = medicationError
    ? 'โหลดคิวไม่สำเร็จ'
    : medicationLoading
      ? 'กำลังโหลดคิวยา...'
      : nextDose
        ? `${formatDoseDate(nextDose.scheduledAt, now)}${nextDose.medication.details ? ` · ${nextDose.medication.details}` : ''}`
        : 'ยังไม่มีรายการยาที่จะถึง';

  const image = nextDose?.medication.image;
  const statusColor = doseStatus === 'taken' ? homeColors.medi : doseStatus === 'pending' ? homeColors.danger : '#5E8C99';

  return (
    <Pressable style={styles.medi} onPress={onPress} accessibilityRole="button" accessibilityLabel="MediRemind">
      <View style={styles.mediImage}>
        {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
      </View>
      <View style={styles.mediInfo}>
        <Text style={styles.mediName} numberOfLines={1}>
          MEDICINE : {nextDose ? nextDose.medication.name : 'MEDICINE NAME'}
        </Text>
        <View style={[styles.mediLine, { backgroundColor: statusColor }]} />
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onToggleDoseStatus();
          }}
          disabled={!nextDose || !doseStatus || doseStatusSaving || medicationLoading || medicationError}
          accessibilityRole="button"
          accessibilityLabel={
            doseStatus === 'taken'
              ? 'กินยาแล้ว แตะเพื่อยกเลิกสถานะ'
              : 'ยังไม่ได้กินยา แตะเพื่อบันทึกว่ากินแล้ว'
          }
        >
          <Text style={styles.clock}>
            {nextDose ? `${pad(nextDose.scheduledAt.getHours())}:${pad(nextDose.scheduledAt.getMinutes())}` : '00:00'}
          </Text>
          <View style={styles.clockBars}>
            <View style={styles.clockBar} />
            <View style={styles.clockBar} />
          </View>
        </Pressable>
        <Text style={styles.mediSub} numberOfLines={1}>
          {doseSubtitle}
        </Text>
      </View>
    </Pressable>
  );
}

/** แถว CHAT FOR FAMILY และ FAMILY LINK */
export function FamilyRows({
  onChat,
  onFamily,
  familyIncoming = 0,
  familyConnected = null,
}: {
  onChat: () => void;
  onFamily: () => void;
  /** จำนวนคำขอเชื่อมต่อ Family Link ที่รอฉันตอบ */
  familyIncoming?: number;
  /** จำนวนคนที่เชื่อมต่อแล้ว (null = ยังโหลดไม่เสร็จ/โหลดไม่ได้) */
  familyConnected?: number | null;
}) {
  return (
    <View style={styles.rows}>
      <Pressable onPress={onChat} accessibilityRole="button" accessibilityLabel="Chat for family">
        <GlassPanel radius={28} style={styles.row}>
          <Ionicons name="chatbubbles" size={34} color="#fff" />
          <View style={styles.rowTitleWrap}>
            <Text style={styles.rowTitle} numberOfLines={1} adjustsFontSizeToFit>CHAT FOR FAMILY</Text>
            <View style={styles.rowLine} />
          </View>
          <View style={styles.stack}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.stackDot, { marginLeft: i === 0 ? 0 : -18 }]} />
            ))}
          </View>
          <View style={[styles.pill, { width: 68 }]} />
        </GlassPanel>
      </Pressable>

      <Pressable onPress={onFamily} accessibilityRole="button" accessibilityLabel="Family Link">
        <GlassPanel radius={28} style={styles.row}>
          <Ionicons name="git-network-outline" size={32} color="#111" />
          <View style={styles.rowTitleWrap}>
            <Text style={styles.rowTitle} numberOfLines={1} adjustsFontSizeToFit>FAMILY LINK</Text>
            <View style={styles.rowLine} />
          </View>
          <View style={[styles.pill, { width: 110 }]}>
            {familyConnected !== null ? (
              <Text style={styles.familyText} numberOfLines={1}>
                {familyIncoming > 0 ? `${familyIncoming} คำขอใหม่` : `เชื่อมต่อแล้ว ${familyConnected} คน`}
              </Text>
            ) : null}
          </View>
        </GlassPanel>
        {familyIncoming > 0 ? (
          <View style={styles.badge} accessibilityLabel={`${familyIncoming} คำขอใหม่`}>
            <Text style={styles.badgeText}>{familyIncoming > 9 ? '9+' : familyIncoming}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  activity: { flexDirection: 'row', width: '100%' },
  stepCard: {
    width: '36%',
    minHeight: 150,
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderBottomWidth: 3,
  },
  stepHead: { flexDirection: 'row', alignItems: 'center' },
  stepIcon: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FF7A00', alignItems: 'center', justifyContent: 'center' },
  stepTag: { marginLeft: 6, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3, overflow: 'hidden', backgroundColor: '#FF7A00', color: '#fff', fontSize: 8, fontWeight: '900' },
  ring: { alignSelf: 'center', marginTop: 9, width: 100, height: 100, borderRadius: 50, borderWidth: 7, borderColor: 'rgba(45,65,52,0.55)', alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontSize: 28, fontWeight: '900', color: '#fff' },
  stats: { flex: 1, marginLeft: 14, justifyContent: 'space-between' },
  stat: { flexDirection: 'row', alignItems: 'center', height: 42, paddingHorizontal: 8, borderRadius: 7, backgroundColor: 'rgba(222,228,224,0.82)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.6)' },
  statLabel: { flex: 1, marginLeft: 8, fontSize: 13, fontWeight: '900', color: '#111' },
  statValue: { fontSize: 13, fontWeight: '900', color: '#111' },
  statUnit: { width: 46, textAlign: 'right', fontSize: 13, fontWeight: '900', color: '#111' },

  medi: { flexDirection: 'row', alignItems: 'center', width: '100%', minHeight: 134, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.22)' },
  mediImage: { width: 90, height: 90, borderRadius: 5, overflow: 'hidden', backgroundColor: '#D9D9D9' },
  mediInfo: { flex: 1, marginLeft: 16 },
  mediName: { fontSize: 11, fontWeight: '900', color: '#fff' },
  mediLine: { height: 5, borderRadius: 3, marginTop: 3 },
  clock: { textAlign: 'center', fontSize: 42, fontWeight: '900', color: '#fff' },
  clockBars: { flexDirection: 'row', justifyContent: 'center', gap: 22 },
  clockBar: { width: 50, height: 5, borderRadius: 3, backgroundColor: '#D9D9D9' },
  mediSub: { marginTop: 5, textAlign: 'center', fontSize: 10, color: homeColors.textMain },

  rows: { width: '100%', gap: 15 },
  row: { flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16 },
  rowTitleWrap: { flex: 1, marginHorizontal: 10 },
  rowTitle: { fontSize: 13, fontWeight: '900', color: '#fff' },
  rowLine: { height: 4, borderRadius: 2, marginTop: 2, backgroundColor: '#fff' },
  stack: { flexDirection: 'row', marginRight: 6 },
  stackDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#D9D9D9', borderWidth: 1, borderColor: '#222' },
  pill: { height: 22, borderRadius: 7, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D9D9D9', borderWidth: 1, borderColor: '#222' },
  familyText: { fontSize: 9, fontWeight: '800', color: '#1E1E1E' },
  badge: { position: 'absolute', top: -6, right: -4, minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: homeColors.danger, borderWidth: 1.5, borderColor: '#fff' },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },
});
