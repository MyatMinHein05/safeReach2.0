import { Language } from '../types/safereach';

export const TRANSLATIONS: Record<
  Language,
  {
    brandTitle: string;
    brandMyanmar: string;
    tagline: string;
    navConsole: string;
    navContacts: string;
    navHistory: string;
    navGuide: string;
    accountBtn: string;
    signInTab: string;
    signUpTab: string;
    authHeroTitle: string;
    authHeroSubtitle: string;
    authFeature1Title: string;
    authFeature1Desc: string;
    authFeature2Title: string;
    authFeature2Desc: string;
    authFeature3Title: string;
    authFeature3Desc: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    fullNameLabel: string;
    optionalContactTitle: string;
    contactNameLabel: string;
    contactPhoneLabel: string;
    signInSubmit: string;
    signUpSubmit: string;
    orContinueWith: string;
    googleSignIn: string;
    forgotPassword: string;
    resetEmailSent: string;
    emailProviderDisabledTitle: string;
    emailProviderDisabledDesc: string;
    holdToSos: string;
    keepHolding: string;
    holdHint: string;
    sosActiveTitle: string;
    sosEscalatedTitle: string;
    holdImSafe: string;
    imSafeHint: string;
    callNow: string;
    sendSms: string;
    copyPayload: string;
    copied: string;
    connectivityLabel: string;
    onlineMode: string;
    smsOnlyMode: string;
    simulateNoData: string;
    useDemoCoords: string;
    refreshGps: string;
    locationLabel: string;
    smsPreviewLabel: string;
    primaryContactLabel: string;
    noPrimaryContact: string;
    addContactCta: string;
    orchestratorTitle: string;
    contactsTitle: string;
    contactsSubtitle: string;
    addContactBtn: string;
    relationshipLabel: string;
    setPrimary: string;
    primaryLabel: string;
    deleteBtn: string;
    historyTitle: string;
    historySubtitle: string;
    historyEmpty: string;
    statusActive: string;
    statusResolved: string;
    guideTitle: string;
    guideSubtitle: string;
    profileTitle: string;
    phoneLabel: string;
    bloodTypeLabel: string;
    medicalNoteLabel: string;
    saveProfile: string;
    profileSaved: string;
    signOut: string;
    verifyEmailBanner: string;
    resendVerification: string;
    verificationSent: string;
    refreshStatus: string;
  }
> = {
  en: {
    brandTitle: 'SafeReach',
    brandMyanmar: 'ဘေးကင်းလက်လှမ်း',
    tagline: 'Offline-first personal safety & emergency dispatch',
    navConsole: 'SOS Console',
    navContacts: 'Contacts',
    navHistory: 'Incident Log',
    navGuide: 'Safety Guide',
    accountBtn: 'Account',
    signInTab: 'Sign In',
    signUpTab: 'Create Account',
    authHeroTitle: 'Personal safety ready in one hold, online or offline.',
    authHeroSubtitle:
      'Sign in to sync your trusted emergency contacts, medical safety card, GPS fallback preferences, and SOS incident history across devices.',
    authFeature1Title: '1.5s Hold-to-SOS Trigger',
    authFeature1Desc:
      'Accidental-press protection with progressive hold feedback and immediate escalation timeline.',
    authFeature2Title: 'Compact SMS & GPS Fallback',
    authFeature2Desc:
      'Generates GSM-7 alert payloads under 160 characters with live GPS or fallback coordinates.',
    authFeature3Title: 'Private Cloud Sync',
    authFeature3Desc:
      'Your emergency contacts, blood type, and SOS logs stay isolated to your verified account.',
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    confirmPasswordLabel: 'Confirm password',
    fullNameLabel: 'Full name',
    optionalContactTitle: 'First emergency contact (optional)',
    contactNameLabel: 'Contact name',
    contactPhoneLabel: 'Phone number',
    signInSubmit: 'Sign In to SafeReach',
    signUpSubmit: 'Create SafeReach Account',
    orContinueWith: 'or',
    googleSignIn: 'Continue with Google',
    forgotPassword: 'Forgot password?',
    resetEmailSent: 'Password reset link sent to your email.',
    emailProviderDisabledTitle: 'Email/Password sign-in is not yet enabled in Firebase Console',
    emailProviderDisabledDesc:
      'Enable it in Firebase Console → Authentication → Sign-in method → Email/Password, or use Continue with Google below right now.',
    holdToSos: 'HOLD FOR SOS',
    keepHolding: 'KEEP HOLDING...',
    holdHint: 'Press and hold for 1.5 seconds to start emergency dispatch',
    sosActiveTitle: 'SOS Dispatch Active',
    sosEscalatedTitle: 'Escalated — Call Contact Now',
    holdImSafe: "Hold 1.5s — I'm Safe",
    imSafeHint: 'Hold to confirm safety and resolve this alert',
    callNow: 'Call Now',
    sendSms: 'Open SMS',
    copyPayload: 'Copy SMS Text',
    copied: 'Copied',
    connectivityLabel: 'Dispatch Mode',
    onlineMode: 'Online + SMS Ready',
    smsOnlyMode: 'SMS Only (No Data)',
    simulateNoData: 'Simulate No Data',
    useDemoCoords: 'Use Demo Coords',
    refreshGps: 'Refresh GPS',
    locationLabel: 'Current Location',
    smsPreviewLabel: 'GSM-7 SMS Payload',
    primaryContactLabel: 'Primary Emergency Contact',
    noPrimaryContact: 'No emergency contact configured yet',
    addContactCta: 'Add Contact',
    orchestratorTitle: 'Dispatch Timeline',
    contactsTitle: 'Emergency Contacts',
    contactsSubtitle: 'Trusted people notified first when you trigger an SOS alert.',
    addContactBtn: 'Add Emergency Contact',
    relationshipLabel: 'Relationship',
    setPrimary: 'Set Primary',
    primaryLabel: 'Primary',
    deleteBtn: 'Remove',
    historyTitle: 'Incident History',
    historySubtitle: 'Chronological record of your triggered and resolved SOS alerts.',
    historyEmpty: 'No SOS incidents recorded yet. Your safety log is clear.',
    statusActive: 'Active Alert',
    statusResolved: 'Resolved Safe',
    guideTitle: 'Zero-Network Safety Checklist',
    guideSubtitle: 'Actionable steps when cellular data is unavailable or signal is weak.',
    profileTitle: 'Account & Safety Card',
    phoneLabel: 'Your phone number',
    bloodTypeLabel: 'Blood type',
    medicalNoteLabel: 'Medical allergies or notes',
    saveProfile: 'Save Safety Profile',
    profileSaved: 'Profile saved',
    signOut: 'Sign Out',
    verifyEmailBanner: 'Email not verified yet. Verify your inbox to secure recovery.',
    resendVerification: 'Resend email',
    verificationSent: 'Verification email sent',
    refreshStatus: 'Refresh',
  },
  my: {
    brandTitle: 'SafeReach',
    brandMyanmar: 'ဘေးကင်းလက်လှမ်း',
    tagline: 'အင်တာနက်မရှိချိန်တွင်ပါ အသုံးပြုနိုင်သော ကိုယ်ပိုင်လုံခြုံရေးစနစ်',
    navConsole: 'SOS စင်တာ',
    navContacts: 'ဆက်သွယ်ရန်',
    navHistory: 'မှတ်တမ်း',
    navGuide: 'လမ်းညွှန်',
    accountBtn: 'အကောင့်',
    signInTab: 'အကောင့်ဝင်ရန်',
    signUpTab: 'အကောင့်သစ်ဖွင့်ရန်',
    authHeroTitle: 'အွန်လိုင်းဖြစ်စေ အော့ဖ်လိုင်းဖြစ်စေ တစ်ချက်ဖိထားရုံဖြင့် အကူအညီခေါ်ဆိုနိုင်သည်။',
    authHeroSubtitle:
      'သင့်အရေးပေါ်ဆက်သွယ်ရမည့်သူများ၊ ကျန်းမာရေးအချက်အလက်ကတ်နှင့် SOS မှတ်တမ်းများကို လုံခြုံစွာသိမ်းဆည်းရန် အကောင့်ဝင်ပါ။',
    authFeature1Title: '၁.၅ စက္ကန့် ဖိထား၍ SOS ပို့ခြင်း',
    authFeature1Desc:
      'မတော်တဆ နှိပ်မိခြင်းမှ ကာကွယ်ပေးပြီး အဆင့်ဆင့် အရေးပေါ်အကြောင်းကြားပေးသည်။',
    authFeature2Title: 'GPS နှင့် SMS အရေးပေါ်စနစ်',
    authFeature2Desc:
      'စာလုံးရေ ၁၆၀ အောက် ကျစ်လျစ်သော SMS စာသားနှင့် တည်နေရာကို အလိုအလျောက်ပြင်ဆင်ပေးသည်။',
    authFeature3Title: 'ကိုယ်ပိုင်အကောင့်ဖြင့် လုံခြုံစွာသိမ်းဆည်းခြင်း',
    authFeature3Desc:
      'သင့်အချက်အလက်များနှင့် ဆက်သွယ်ရမည့်ဖုန်းနံပါတ်များကို သင့်အကောင့်တစ်ခုတည်းတွင်သာ သိမ်းဆည်းသည်။',
    emailLabel: 'အီးမေးလ်လိပ်စာ',
    passwordLabel: 'စကားဝှက်',
    confirmPasswordLabel: 'စကားဝှက် ထပ်မံအတည်ပြုပါ',
    fullNameLabel: 'အမည်အပြည့်အစုံ',
    optionalContactTitle: 'ပထမဆုံး အရေးပေါ်ဆက်သွယ်ရန်သူ (ထည့်သွင်းလိုပါက)',
    contactNameLabel: 'အမည်',
    contactPhoneLabel: 'ဖုန်းနံပါတ်',
    signInSubmit: 'အကောင့်ဝင်မည်',
    signUpSubmit: 'အကောင့်သစ်ဖွင့်မည်',
    orContinueWith: 'သို့မဟုတ်',
    googleSignIn: 'Google ဖြင့် ဆက်လက်ဝင်ရောက်မည်',
    forgotPassword: 'စကားဝှက်မေ့နေပါသလား?',
    resetEmailSent: 'စကားဝှက်ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ကို အီးမေးလ်သို့ ပို့ပြီးပါပြီ။',
    emailProviderDisabledTitle: 'Firebase Console တွင် Email/Password မဖွင့်ရသေးပါ',
    emailProviderDisabledDesc:
      'Firebase Console → Authentication → Sign-in method → Email/Password ကို ဖွင့်ပေးပါ (သို့မဟုတ် အောက်ပါ Google ဖြင့် ချက်ချင်းဝင်ရောက်နိုင်ပါသည်)။',
    holdToSos: 'SOS ဖိထားပါ',
    keepHolding: 'ဆက်ဖိထားပါ...',
    holdHint: 'အရေးပေါ်အကူအညီခေါ်ဆိုရန် ၁.၅ စက္ကန့် ဖိထားပါ',
    sosActiveTitle: 'SOS အရေးပေါ်စနစ် လုပ်ဆောင်နေသည်',
    sosEscalatedTitle: 'အရေးကြီးအဆင့် — ယခုချက်ချင်း ဖုန်းခေါ်ပါ',
    holdImSafe: '၁.၅ စက္ကန့်ဖိပါ — ဘေးကင်းပါပြီ',
    imSafeHint: 'ဘေးကင်းကြောင်း အတည်ပြုပြီး SOS ရပ်တန့်ရန် ဖိထားပါ',
    callNow: 'ဖုန်းခေါ်မည်',
    sendSms: 'SMS ပို့မည်',
    copyPayload: 'SMS စာသားကူးမည်',
    copied: 'ကူးယူပြီးပါပြီ',
    connectivityLabel: 'ချိတ်ဆက်မှုအခြေအနေ',
    onlineMode: 'အွန်လိုင်း + SMS အသင့်',
    smsOnlyMode: 'SMS သီးသန့် (ဒေတာမရှိ)',
    simulateNoData: 'ဒေတာမရှိသည့်ပုံစံ စမ်းသပ်ရန်',
    useDemoCoords: 'စမ်းသပ်တည်နေရာ သုံးရန်',
    refreshGps: 'GPS ပြန်ရှာမည်',
    locationLabel: 'လက်ရှိတည်နေရာ',
    smsPreviewLabel: 'SMS အရေးပေါ်စာသား',
    primaryContactLabel: 'အဓိက အရေးပေါ်ဆက်သွယ်ရန်သူ',
    noPrimaryContact: 'အရေးပေါ်ဆက်သွယ်ရန်သူ မထည့်သွင်းရသေးပါ',
    addContactCta: 'အသစ်ထည့်မည်',
    orchestratorTitle: 'လုပ်ဆောင်မှု မှတ်တမ်း',
    contactsTitle: 'အရေးပေါ် ဆက်သွယ်ရန်စာရင်း',
    contactsSubtitle: 'SOS နှိပ်လိုက်ချိန်တွင် ဦးစားပေးအကြောင်းကြားမည့်သူများ။',
    addContactBtn: 'အရေးပေါ်ဖုန်းနံပါတ် ထည့်မည်',
    relationshipLabel: 'တော်စပ်ပုံ',
    setPrimary: 'အဓိကထားမည်',
    primaryLabel: 'အဓိက',
    deleteBtn: 'ဖျက်မည်',
    historyTitle: 'SOS မှတ်တမ်းများ',
    historySubtitle: 'သင်ပို့ဆောင်ခဲ့သော SOS နှင့် ဘေးကင်းကြောင်း အတည်ပြုမှတ်တမ်းများ။',
    historyEmpty: 'SOS မှတ်တမ်း မရှိသေးပါ။',
    statusActive: 'လုပ်ဆောင်နေဆဲ',
    statusResolved: 'ဘေးကင်းပြီးစီး',
    guideTitle: 'အင်တာနက်မရှိချိန် လုပ်ဆောင်ရန်အချက်များ',
    guideSubtitle: 'လိုင်းမကောင်းချိန် သို့မဟုတ် ဒေတာမရှိချိန်တွင် အရေးပေါ်လုပ်ဆောင်ရမည့် အဆင့်များ။',
    profileTitle: 'အကောင့်နှင့် ကျန်းမာရေးကတ်',
    phoneLabel: 'သင့်ဖုန်းနံပါတ်',
    bloodTypeLabel: 'သွေးအမျိုးအစား',
    medicalNoteLabel: 'မတည့်သောဆေးဝါး သို့မဟုတ် မှတ်ချက်',
    saveProfile: 'ကိုယ်ရေးအချက်အလက် သိမ်းမည်',
    profileSaved: 'သိမ်းဆည်းပြီးပါပြီ',
    signOut: 'အကောင့်ထွက်မည်',
    verifyEmailBanner: 'အီးမေးလ်အတည်မပြုရသေးပါ။ သင့်အီးမေးလ်ကို စစ်ဆေးအတည်ပြုပါ။',
    resendVerification: 'အတည်ပြုစာ ထပ်ပို့မည်',
    verificationSent: 'အတည်ပြုအီးမေးလ် ပို့ပြီးပါပြီ',
    refreshStatus: 'ပြန်စစ်မည်',
  },
};
