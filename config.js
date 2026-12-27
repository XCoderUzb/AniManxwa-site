// ====== FAQAT SHU FAYLNI TAHRIRLANG ======
window.APP = {
  name: "AniManxwa",
  tagline: "Manxwa va manhwalarni qulay o'qing",
  api: "https://animanxwa-server-dloj.onrender.com",                              // <-- Render server manzili (https://NOM.onrender.com), SAYT va Google kirish uchun SHART
  gclient: "111156584569-1ibofbvdkmbopfek29v2v91brvup05vt.apps.googleusercontent.com", // Google OAuth Client ID (maxfiy emas)
  birthday: false,                      // false: hamma Google bilan kira oladi, tug'ilgan sana ilovada bir marta kiritiladi. true: sana Google dan olinadi (Google tekshiruvi kerak)
  site: "https://zerion.uz",
  reader: "https://read.zerion.uz",       // veb o'qish oynasi (alohida subdomen, reklama bilan)              // sayt manzili (SEO sahifalar va sitemap uchun)
  yandex: "R-A-20583721-1",                           // Yandex reklama bloki ID (masalan R-A-123456-1). Bo'sh bo'lsa, Yandex reklamasi ko'rsatilmaydi
  scheme: "animanxwa",                 // ilova ichidagi havola: animanxwa://manhwa/123
  androidPackage: "com.animanxwa.app", // <-- ilovaning HAQIQIY applicationId'sini yozing
  downloads: {
    android: "https://github.com/XCoderUzb/AniManxwa-app/releases/download/android/AniManxwa.apk", // Releases dagi APK (Play Market havolasi keyin)
    ios: "",                                     // App Store (keyin)
    windows: "https://github.com/XCoderUzb/AniManxwa-app/releases/download/windows/AniManxwa-Setup.exe", // Windows o'rnatuvchi
    other: "https://telegram.me/AniManxwaAppNews" // yangiliklar kanali (kompyuter va iPhone uchun)
  }
};
