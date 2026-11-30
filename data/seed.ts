import type { Dindi, HaltArea } from "@/lib/domain/types";

// Demo data only. Leader PINs are intentionally public: this is demo auth, not production auth.
export const DINDIS: Dindi[] = [
  { number: 12, name: "Sant Dnyaneshwar Dindi", leaderName: "Sanjay Kulkarni", pin: "1212" },
  { number: 23, name: "Sant Tukaram Dindi", leaderName: "Vitthal More", pin: "2323" },
  { number: 34, name: "Sant Eknath Dindi", leaderName: "Ganesh Jadhav", pin: "3434" },
  { number: 47, name: "Sant Namdev Dindi", leaderName: "Ramesh Patil", pin: "4747" },
  { number: 52, name: "Sant Chokhamela Dindi", leaderName: "Dattatray Shinde", pin: "5252" },
  { number: 61, name: "Sant Janabai Dindi", leaderName: "Sunil Deshmukh", pin: "6161" },
  { number: 75, name: "Sant Savta Mali Dindi", leaderName: "Mahadev Pawar", pin: "7575" },
  { number: 88, name: "Sant Gora Kumbhar Dindi", leaderName: "Prakash Gaikwad", pin: "8888" },
  { number: 91, name: "Sant Sena Maharaj Dindi", leaderName: "Anil Chavan", pin: "9191" },
  { number: 101, name: "Sant Bahinabai Dindi", leaderName: "Kiran Bhosale", pin: "1010" },
];

export const HALT_AREAS: HaltArea[] = [
  {
    id: "wakhari",
    name: { mr: "वाखरी", kn: "ವಾಖರಿ", hi: "वाखरी", en: "Wakhari" },
    helpPoint: {
      mr: "वाखरी पालखी तळावरील मदत केंद्र (निळा फलक).",
      kn: "ವಾಖರಿ ಪಾಲಖಿ ತಾಣದ ಸಹಾಯ ಕೇಂದ್ರ (ನೀಲಿ ಫಲಕ).",
      hi: "वाखरी पालखी स्थल का सहायता केंद्र (नीला बोर्ड)।",
      en: "Wakhari palkhi ground help point (blue signboard).",
    },
  },
  {
    id: "velapur",
    name: { mr: "वेळापूर", kn: "ವೇಳಾಪುರ", hi: "वेलापुर", en: "Velapur" },
    helpPoint: {
      mr: "वेळापूर बसस्थानकाजवळील स्वयंसेवक मदत कक्ष.",
      kn: "ವೇಳಾಪುರ ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿಯ ಸ್ವಯಂಸೇವಕ ಸಹಾಯ ಕೇಂದ್ರ.",
      hi: "वेलापुर बस स्टैंड के पास स्वयंसेवक सहायता कक्ष।",
      en: "Volunteer help desk near Velapur bus stand.",
    },
  },
  {
    id: "natepute",
    name: { mr: "नातेपुते", kn: "ನಾತೇಪುತೆ", hi: "नातेपुते", en: "Natepute" },
    helpPoint: {
      mr: "नातेपुते ग्रामपंचायत कार्यालयातील मदत केंद्र.",
      kn: "ನಾತೇಪುತೆ ಗ್ರಾಮ ಪಂಚಾಯತ್ ಕಚೇರಿಯ ಸಹಾಯ ಕೇಂದ್ರ.",
      hi: "नातेपुते ग्राम पंचायत कार्यालय का सहायता केंद्र।",
      en: "Help point at Natepute gram panchayat office.",
    },
  },
];
