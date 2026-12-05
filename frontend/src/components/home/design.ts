/**
 * หน้าหลักวางตามพิกัดของภาพดีไซน์ (424×963) — กรอบแอปเริ่มที่ (6,2) ขนาด 412×951
 * ใช้พิกัดจากภาพตรง ๆ แล้วย่อ/ขยายทั้งกรอบให้พอดีจอ
 */
export const FRAME = { x: 6, y: 2, width: 412, height: 951 };

export const box = (x: number, y: number, width: number, height: number) => ({
  position: 'absolute' as const,
  left: x - FRAME.x,
  top: y - FRAME.y,
  width,
  height,
});

export const frameScale = (width: number, height: number) =>
  Math.min(width / FRAME.width, height / FRAME.height);

export const icons = {
  avatar: require('../../../assets/images/home/avatar.png'),
  steps: require('../../../assets/images/home/steps.png'),
  calorie: require('../../../assets/images/home/calorie.png'),
  distance: require('../../../assets/images/home/distance.png'),
  time: require('../../../assets/images/home/time.png'),
  bluetooth: require('../../../assets/images/home/bluetooth.png'),
  chat: require('../../../assets/images/home/chat.png'),
  familylink: require('../../../assets/images/home/familylink.png'),
  addfamily: require('../../../assets/images/home/addfamily.png'),
  navperson: require('../../../assets/images/home/navperson.png'),
  navclock: require('../../../assets/images/home/navclock.png'),
  navhome: require('../../../assets/images/home/navhome.png'),
  navhealth: require('../../../assets/images/home/navhealth.png'),
  navsettings: require('../../../assets/images/home/navsettings.png'),
};
