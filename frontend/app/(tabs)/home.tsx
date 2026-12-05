import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { ProfileHeader } from '@/components/home/ProfileHeader';
import { WatchCard } from '@/components/home/WatchCard';
import { ActivitySummary, FamilyRows, MedicineCard } from '@/components/home/FeatureGrid';
import { box, FRAME, frameScale } from '@/components/home/design';
import { useAuth } from '@/services/auth/AuthContext';
import { useWatch } from '@/hooks/useWatch';
import {
  formatLocalDate,
  getMedicationDoseStatus,
  getNextMedicationDose,
  medications,
  type MedicationDoseLog,
} from '@/services/medications';
import { family } from '@/services/family';
import { profileApi } from '@/services/profile';
import { notify } from '@/utils/notify';
import { homeColors } from '@/theme/tokens';

// ข้อความเวอร์ชันตามที่แสดงใน Figma — TODO: ผูกกับเวอร์ชันแอปจริงเมื่อกำหนดรูปแบบเลขเวอร์ชันแล้ว
const VERSION_LABEL = '10.02.001';

/** หน้าหลัก — ตามเฟรม Figma "KIT-GLE-main" */
export default function Home() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const scale = frameScale(width, height);
  const { user } = useAuth();
  const watch = useWatch();
  const [medicationList, setMedicationList] = useState<Awaited<ReturnType<typeof medications.list>> | null>(null);
  const [doseLogs, setDoseLogs] = useState<MedicationDoseLog[] | null>(null);
  const [medicationError, setMedicationError] = useState(false);
  const [doseStatusSaving, setDoseStatusSaving] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [familyInfo, setFamilyInfo] = useState<{ incoming: number; connected: number } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setMedicationError(false);
      setMedicationList(null);
      setDoseLogs(null);
      const start = new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      setNow(start);
      void Promise.all([
        medications.list(),
        medications.listDoseLogs(formatLocalDate(start), formatLocalDate(end)),
      ])
        .then(([items, logs]) => {
          if (active) {
            setMedicationList(items);
            setDoseLogs(logs);
          }
        })
        .catch(() => {
          if (active) setMedicationError(true);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  // รูปโปรไฟล์ (เปลี่ยนได้ที่หน้า Setting) — โหลดใหม่ทุกครั้งที่กลับมาหน้านี้
  useFocusEffect(
    useCallback(() => {
      let active = true;
      profileApi
        .get()
        .then((p) => active && setAvatarUri(p.avatar))
        .catch(() => undefined);
      return () => {
        active = false;
      };
    }, []),
  );

  // แจ้งเตือน Family Link: จำนวนคำขอที่รอตอบ + คนที่เชื่อมแล้ว (โหลดใหม่ทุกครั้งที่กลับมาหน้านี้)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      family
        .links()
        .then((l) => active && setFamilyInfo({ incoming: l.incoming.length, connected: l.connected.length }))
        .catch(() => active && setFamilyInfo(null));
      return () => {
        active = false;
      };
    }, []),
  );

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const nextDose = useMemo(
    () => (medicationList && doseLogs ? getNextMedicationDose(medicationList, doseLogs, now) : null),
    [doseLogs, medicationList, now],
  );
  const doseStatus = useMemo(
    () => (nextDose && doseLogs ? getMedicationDoseStatus(nextDose, doseLogs) : null),
    [doseLogs, nextDose],
  );

  const toggleDoseStatus = useCallback(async () => {
    if (!nextDose || !doseLogs || !doseStatus || doseStatusSaving) return;
    setDoseStatusSaving(true);
    try {
      const nextStatus = doseStatus === 'taken' ? 'pending' : 'taken';
      const log = await medications.setDoseStatus(nextDose, nextStatus);
      setDoseLogs((current) =>
        current
          ? [
              ...current.filter(
                (item) =>
                  item.scheduleId !== log.scheduleId || item.scheduledAt !== log.scheduledAt,
              ),
              log,
            ]
          : [log],
      );
    } catch (e) {
      notify('บันทึกสถานะไม่สำเร็จ', e instanceof Error ? e.message : 'เกิดข้อผิดพลาด');
    } finally {
      setDoseStatusSaving(false);
    }
  }, [doseLogs, doseStatus, doseStatusSaving, nextDose]);

  return (
    <View style={styles.root}>
      {/* พื้นหลังเต็มจอทุกขนาด — สีวัดจากภาพดีไซน์ */}
      <LinearGradient
        colors={['#324D34', '#324D34', '#324A36', '#314638', '#2E3E37', '#32413E', '#2C3938', '#32403F']}
        locations={[0.000, 0.019, 0.198, 0.382, 0.551, 0.725, 0.890, 1.000]}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ width: FRAME.width * scale, height: FRAME.height * scale }}>
        <View style={[styles.frame, { transform: [{ scale }] }]}>
          <AnimatedBackground color="rgba(80, 140, 105, 0.16)" cells={CELLS} width={FRAME.width} height={FRAME.height} />
          <View style={[box(23, 535, 15, 307), styles.sideBar]} />

          <ProfileHeader
            username={user?.username ?? 'UserName'}
            version={VERSION_LABEL}
            onAddFamily={() => router.push('/(tabs)/family')}
            avatarUri={avatarUri}
          />
          <ActivitySummary steps={watch.health?.steps ?? 0} onPress={() => router.push('/(tabs)/health')} />
          <MedicineCard
            nextDose={nextDose}
            doseStatus={doseStatus}
            doseStatusSaving={doseStatusSaving}
            medicationLoading={medicationList === null || doseLogs === null}
            medicationError={medicationError}
            now={now}
            onToggleDoseStatus={toggleDoseStatus}
            onPress={() => router.push('/(tabs)/medi-remind')}
          />
          <WatchCard
            connected={watch.connected}
            busy={watch.busy}
            state={watch.state}
            error={watch.error}
            onConnect={watch.connect}
            onDisconnect={watch.disconnect}
          />
          <FamilyRows
            onChat={() => router.push('/(tabs)/chat')}
            onFamily={() => router.push('/(tabs)/family')}
            familyIncoming={familyInfo?.incoming ?? 0}
          />
        </View>
      </View>
    </View>
  );
}

/** ตำแหน่งวงกลมพื้นหลังตามภาพดีไซน์ (ยังลอยเคลื่อนไหวเหมือนเดิม) */
const cell = (x: number, y: number, d: number, delay: number) => ({
  x: (x - FRAME.x) / FRAME.width,
  y: (y - FRAME.y) / FRAME.height,
  size: d / FRAME.width,
  drift: 6,
  duration: 6000,
  delay,
});
const CELLS = [cell(22, 22, 84, 0), cell(397, 202, 76, 700), cell(12, 322, 84, 400), cell(397, 497, 80, 900), cell(348, 541, 88, 200), cell(385, 825, 80, 600), cell(18, 865, 84, 300)];

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', backgroundColor: '#32403F', overflow: 'hidden' },
  frame: { width: FRAME.width, height: FRAME.height, transformOrigin: 'top left' },
  sideBar: { borderRadius: 8, backgroundColor: 'rgba(41,89,87,0.8)', borderWidth: 1, borderColor: 'rgba(10,30,28,0.7)' },
});
