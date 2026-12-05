import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { box, icons } from './design';
import type { MedicationDoseStatus, UpcomingMedicationDose } from '@/services/medications';
import { homeColors } from '@/theme/tokens';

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
  const rows = [
    { y: 202, h: 39, icon: icons.calorie, iy: 208, ix: 182, iw: 26, ih: 28, label: 'CALORIE', lx: 216, unit: 'KCAL', ux: 360 },
    { y: 257, h: 38, icon: icons.distance, iy: 260, ix: 177, iw: 34, ih: 30, label: 'DISTANCE', lx: 216, unit: 'KM', ux: 371 },
    { y: 311, h: 39, icon: icons.time, iy: 317, ix: 186, iw: 28, ih: 28, label: 'TIME', lx: 220, unit: 'H', ux: 381 },
  ];
  return (
    <>
      <Pressable style={[box(18, 199, 142, 151), styles.stepCard]} onPress={onPress} accessibilityRole="button" accessibilityLabel="Health status" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={icons.steps} style={box(23, 201, 26, 26)} />
        <View style={[box(58, 206, 63, 16), styles.stepTag]}>
          <Text style={styles.stepTagText}>STEP COUNT</Text>
        </View>
        <View style={[box(36, 229, 106, 106), styles.ringOuter]}>
          <View style={styles.ringInner}>
            <Text style={styles.stepValue} numberOfLines={1} adjustsFontSizeToFit>
              {Math.max(0, Math.round(steps))}
            </Text>
          </View>
        </View>
        <View style={[box(21, 359, 137, 3), styles.stepBase]} />
      </View>

      {rows.map((r) => (
        <Pressable key={r.label} style={StyleSheet.flatten([box(175, r.y, 233, r.h), styles.stat])} onPress={onPress} accessibilityRole="button" accessibilityLabel={r.label} />
      ))}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {rows.map((r) => (
          <React.Fragment key={r.label}>
            <Image source={r.icon} style={box(r.ix, r.iy, r.iw, r.ih)} />
            <Text style={[box(r.lx, r.y + 10, 90, 20), styles.statText]}>{r.label}</Text>
            <Text style={[box(313, r.y + 10, 36, 20), styles.statText]}>0.0</Text>
            <Text style={[box(r.ux, r.y + 10, 46, 20), styles.statText]}>{r.unit}</Text>
          </React.Fragment>
        ))}
      </View>
    </>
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
    <>
      <Pressable style={[box(46, 379, 333, 134), styles.medi]} onPress={onPress} accessibilityRole="button" accessibilityLabel="MediRemind" />
      <View pointerEvents="none" style={[box(67, 401, 91, 89), styles.mediImage]}>
        {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
      </View>
      <Text pointerEvents="none" style={[box(174, 404, 195, 15), styles.mediName]} numberOfLines={1}>
        MEDICIN :  {nextDose ? nextDose.medication.name : 'MEDICIN NAME'}
      </Text>
      <View pointerEvents="none" style={[box(170, 421, 181, 6), styles.mediLine, { backgroundColor: statusColor }]} />
      <Pressable
        style={box(170, 429, 181, 52)}
        onPress={onToggleDoseStatus}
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
      </Pressable>
      <View pointerEvents="none" style={[box(198, 474, 51, 6), styles.clockBar]} />
      <View pointerEvents="none" style={[box(269, 474, 51, 6), styles.clockBar]} />
      {nextDose || medicationError ? (
        <Text pointerEvents="none" style={[box(170, 487, 181, 14), styles.mediSub]} numberOfLines={1}>
          {doseSubtitle}
        </Text>
      ) : null}
    </>
  );
}

/** แถว CHAT FOR FAMILY และ FAMILY LINK */
export function FamilyRows({
  onChat,
  onFamily,
  familyIncoming = 0,
}: {
  onChat: () => void;
  onFamily: () => void;
  /** จำนวนคำขอเชื่อมต่อ Family Link ที่รอฉันตอบ */
  familyIncoming?: number;
}) {
  return (
    <>
      <Pressable style={[box(45, 699, 334, 55), styles.row, styles.chatRow]} onPress={onChat} accessibilityRole="button" accessibilityLabel="Chat for family" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={icons.chat} style={box(66, 705, 42, 39)} />
        <Text style={[box(115, 714, 132, 16), styles.rowTitle]} numberOfLines={1} adjustsFontSizeToFit>CHAT FOR FAMILY</Text>
        <View style={[box(112, 732, 132, 5), styles.rowLine]} />
        {[247, 255, 263].map((x) => (
          <View key={x} style={[box(x, 712, 29, 29), styles.dot]} />
        ))}
        <View style={[box(296, 716, 72, 22), styles.pill]} />
      </View>

      <Pressable style={[box(46, 769, 334, 55), styles.row]} onPress={onFamily} accessibilityRole="button" accessibilityLabel="Family Link" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={icons.familylink} style={box(64, 777, 36, 41)} />
        <Text style={[box(110, 783, 132, 16), styles.rowTitle]} numberOfLines={1}>FAMILY LINK</Text>
        <View style={[box(106, 802, 133, 5), styles.rowLine]} />
        <View style={[box(249, 786, 110, 22), styles.pill]} />
        {familyIncoming > 0 ? (
          <View style={[box(362, 764, 20, 20), styles.badge]} accessibilityLabel={`${familyIncoming} คำขอใหม่`}>
            <Text style={styles.badgeText}>{familyIncoming > 9 ? '9+' : familyIncoming}</Text>
          </View>
        ) : null}
      </View>
    </>
  );
}

const outline = '0px 0px 2px #000, 0px 0px 2px #000';

const styles = StyleSheet.create({
  stepCard: { borderRadius: 9, backgroundColor: 'rgba(143,150,145,0.4)', borderWidth: 1, borderColor: 'rgba(220,235,225,0.35)', boxShadow: '0px 5px 8px rgba(0,0,0,0.3)' },
  stepTag: { borderRadius: 3, backgroundColor: '#FF7700', alignItems: 'center', justifyContent: 'center' },
  stepTagText: { fontSize: 8, lineHeight: 10, fontWeight: '800', color: '#fff' },
  ringOuter: { borderRadius: 53, borderWidth: 9, borderColor: 'rgba(150,170,158,0.55)', alignItems: 'center', justifyContent: 'center' },
  ringInner: { width: 90, height: 90, borderRadius: 45, borderWidth: 1, borderColor: 'rgba(15,25,18,0.6)', alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontSize: 31, fontWeight: '800', color: '#fff' },
  stepBase: { borderRadius: 2, backgroundColor: '#D9D9D9', boxShadow: '0px 3px 4px rgba(0,0,0,0.4)' },
  stat: { borderRadius: 6, backgroundColor: '#BDC5BF', borderWidth: 1, borderColor: '#101512', boxShadow: '0px 4px 5px rgba(0,0,0,0.3)' },
  statText: { fontSize: 15.5, lineHeight: 20, fontWeight: '900', color: '#000' },

  medi: { borderRadius: 18, backgroundColor: 'rgba(172,181,177,0.5)', boxShadow: '0px 4px 10px rgba(0,0,0,0.25)' },
  mediImage: { borderRadius: 4, overflow: 'hidden', backgroundColor: '#D9D9D9', borderWidth: 1, borderColor: 'rgba(40,40,40,0.5)', boxShadow: '0px 4px 4px rgba(0,0,0,0.3)' },
  mediName: { fontSize: 11.5, lineHeight: 15, fontWeight: '800', color: '#fff', textShadow: outline },
  mediLine: { borderRadius: 3, borderWidth: 1, borderColor: 'rgba(190,225,235,0.6)' },
  clock: { textAlign: 'center', fontSize: 42, lineHeight: 46, fontWeight: '800', color: '#fff', textShadow: outline },
  clockBar: { borderRadius: 3, backgroundColor: '#D9D9D9', borderWidth: 1, borderColor: '#222' },
  mediSub: { textAlign: 'center', fontSize: 10, lineHeight: 14, color: '#fff' },

  chatRow: { backgroundColor: 'rgba(73,109,103,0.6)' },
  row: { borderRadius: 28, backgroundColor: 'rgba(70,93,81,0.6)', borderWidth: 1, borderColor: 'rgba(180,215,200,0.45)', boxShadow: '0px 5px 10px rgba(0,0,0,0.3)' },
  rowTitle: { fontSize: 13.5, lineHeight: 16, fontWeight: '800', color: '#fff', textShadow: outline },
  rowLine: { borderRadius: 3, backgroundColor: '#fff', borderWidth: 1, borderColor: '#222' },
  dot: { borderRadius: 15, backgroundColor: '#D9D9D9', borderWidth: 1, borderColor: '#111' },
  pill: { borderRadius: 7, backgroundColor: '#D9D9D9', borderWidth: 1, borderColor: '#111' },
  badge: { borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: homeColors.danger, borderWidth: 1.5, borderColor: '#fff' },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },
});
