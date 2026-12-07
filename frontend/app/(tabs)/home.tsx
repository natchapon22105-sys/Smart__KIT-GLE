import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { ProfileHeader } from '@/components/home/ProfileHeader';
import { WatchCard } from '@/components/home/WatchCard';
import { FeatureGrid } from '@/components/home/FeatureGrid';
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

// ข้อความเวอร์ชันตามที่แสดงใน Figma — TODO: ผูกกับเวอร์ชันแอปจริงเมื่อกำหนดรูปแบบเลขเวอร์ชันแล้ว
const VERSION_LABEL = '10.02.001';

/** หน้าหลัก — ตามเฟรม Figma "KIT-GLE-main" */
export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // ตามดีไซน์กว้าง 424: ทุกส่วนย่อ/ขยายตามความกว้างคอลัมน์ (สูงสุด 440)
  // ย่อให้พอดีทั้งความกว้างและความสูงจอ (ดีไซน์สูงรวม ~774 หน่วย + แถบนำทาง) เพื่อไม่ให้การ์ดชนแถบล่าง
  const kWidth = Math.min(width, 440) / 424;
  const kHeight = (height - insets.top - 12 - (Math.max(insets.bottom, 12) + 44 + 24)) / 774;
  const k = Math.max(0.6, Math.min(kWidth, kHeight));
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
      <LinearGradient
        colors={['#324D34', '#324D34', '#324A36', '#314638', '#2E3E37', '#32413E', '#2C3938', '#32403F']}
        locations={[0, 0.019, 0.198, 0.382, 0.551, 0.725, 0.89, 1]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedBackground color="rgba(80, 140, 105, 0.16)" cells={CELLS} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: 424 * k }}>
          <ProfileHeader
            username={user?.username ?? 'UserName'}
            active={watch.connected}
            version={VERSION_LABEL}
            onAddFamily={() => router.push('/(tabs)/family')}
            avatarUri={avatarUri}
            scale={k}
            bleed={Math.max(0, (width - 424 * k) / 2)}
          />

          <View style={{ height: 12 * k }} />
          <View style={{ alignItems: 'center' }}>
            <WatchCard
              connected={watch.connected}
              busy={watch.busy}
              state={watch.state}
              error={watch.error}
              isMock={watch.isMock}
              version={VERSION_LABEL}
              onConnect={watch.connect}
              onDisconnect={watch.disconnect}
              scale={k}
            />
          </View>

          <View style={{ height: 20 * k }} />
          <View style={{ alignItems: 'center' }}>
            <FeatureGrid
              width={368 * k}
              steps={watch.health?.steps ?? 0}
              spo2={watch.health?.spo2 ?? 0}
              nextDose={nextDose}
              doseStatus={doseStatus}
              doseStatusSaving={doseStatusSaving}
              medicationLoading={medicationList === null || doseLogs === null}
              medicationError={medicationError}
              now={now}
              onToggleDoseStatus={toggleDoseStatus}
              onMedi={() => router.push('/(tabs)/medi-remind')}
              onHealth={() => router.push('/(tabs)/health')}
              onChat={() => router.push('/(tabs)/chat')}
              onFamily={() => router.push('/(tabs)/family')}
              familyIncoming={familyInfo?.incoming ?? 0}
              familyConnected={familyInfo?.connected ?? null}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/** วงกลมพื้นหลังตามตำแหน่งในดีไซน์ (กว้าง 424 × สูง 963) — ยังลอยเคลื่อนไหวเหมือนเดิม */
const cell = (x: number, y: number, d: number, delay: number) => ({
  x: x / 424,
  y: y / 963,
  size: d / 424,
  drift: 6,
  duration: 6000,
  delay,
});
const CELLS = [cell(8, 8, 125, 0), cell(392, 215, 100, 700), cell(18, 500, 90, 400), cell(350, 525, 95, 900), cell(395, 805, 95, 600)];

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#32403F' },
  // เผื่อพื้นที่ด้านล่างให้แถบเมนูลอย (สูงประมาณ 44 + ขอบ)
  scroll: { paddingBottom: 110, alignItems: 'center' },
});
