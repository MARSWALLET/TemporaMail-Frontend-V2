import type { FaqItem } from './seo';

export type SupportedLocale = 'es' | 'fr' | 'pt' | 'id';

export interface LocaleConfig {
  readonly code: SupportedLocale;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly intro: string;
  readonly faqHeading: string;
  readonly faqs: readonly FaqItem[];
}

export const LOCALES: readonly LocaleConfig[] = [
  {
    code: 'es',
    label: 'Español',
    title: 'Correo Temporal Gratis: Email Desechable Instantáneo',
    description:
      'Crea un correo temporal gratis al instante con entrega en tiempo real, extracción automática de códigos OTP y protección contra spam y rastreadores.',
    heading: '¿Qué es un correo electrónico temporal desechable?',
    intro:
      'Un correo temporal (temp mail o correo desechable) es una bandeja de entrada gratuita y privada que se genera en un clic sin registro. Úsalo para recibir códigos de verificación OTP, probar aplicaciones y mantener tu correo real libre de spam.',
    faqHeading: 'Preguntas Frecuentes',
    faqs: [
      {
        question: '¿Cuánto tiempo dura una dirección de correo temporal?',
        answer:
          'Cada correo anónimo comienza con 10 minutos y puede extenderse hasta 60 minutos con un clic. Con una cuenta gratuita puedes conservar hasta 3 direcciones durante 24 horas.',
      },
      {
        question: '¿Puedo recibir códigos OTP de verificación?',
        answer:
          'Sí. TemporaMail entrega correos en tiempo real mediante SSE y extrae automáticamente los códigos OTP para copiarlos en un clic.',
      },
    ],
  },
  {
    code: 'fr',
    label: 'Français',
    title: 'Email Temporaire Gratuit: Adresse Jetable Instantanée',
    description:
      'Créez une adresse email temporaire gratuite avec réception en direct, extraction de codes OTP en un clic et blocage automatique des traceurs.',
    heading: "Qu'est-ce qu'une adresse e-mail temporaire jetable ?",
    intro:
      'Une adresse e-mail temporaire est une boîte de réception gratuite et anonyme créée sans inscription. Elle protège votre vraie messagerie contre le spam, les fuites de données et les pixels de suivi.',
    faqHeading: 'Questions Fréquentes',
    faqs: [
      {
        question: "Combien de temps l'adresse temporaire reste-t-elle active ?",
        answer:
          "Chaque boîte anonyme dure 10 minutes et peut être prolongée jusqu'à 60 minutes. Un compte gratuit permet de conserver jusqu'à 3 adresses pendant 24 heures.",
      },
      {
        question: 'Les codes OTP arrivent-ils instantanément ?',
        answer:
          'Oui. TemporaMail utilise un flux temps réel SSE sans greylisting et détecte automatiquement vos codes de vérification OTP.',
      },
    ],
  },
  {
    code: 'pt',
    label: 'Português',
    title: 'E-mail Temporário Grátis: Caixa Descartável Instantânea',
    description:
      'Gere um e-mail temporário gratuito na hora com entrega em tempo real, extração automática de códigos OTP e bloqueio de rastreadores.',
    heading: 'O que é um e-mail temporário descartável?',
    intro:
      'Um e-mail temporário é uma caixa de entrada gratuita e privada criada em um clique, sem cadastro. Use para receber códigos OTP, testar serviços e manter seu e-mail principal livre de spam.',
    faqHeading: 'Perguntas Frequentes',
    faqs: [
      {
        question: 'Por quanto tempo o e-mail temporário fica ativo?',
        answer:
          'Cada endereço anônimo começa com 10 minutos e pode ser estendido até 60 minutos. Com uma conta gratuita você mantém até 3 endereços por 24 horas.',
      },
      {
        question: 'Posso receber códigos OTP de verificação?',
        answer:
          'Sim. O TemporaMail entrega mensagens em tempo real via SSE e destaca o código OTP para cópia em um clique.',
      },
    ],
  },
  {
    code: 'id',
    label: 'Bahasa Indonesia',
    title: 'Email Sementara Gratis: Temp Mail Cepat untuk OTP',
    description:
      'Buat email sementara gratis secara instan dengan pengiriman real-time, deteksi kode OTP otomatis 1 klik, dan perlindungan dari spam serta pelacak.',
    heading: 'Apa itu email sementara (temp mail)?',
    intro:
      'Email sementara adalah kotak masuk gratis yang dibuat langsung tanpa pendaftaran. Gunakan untuk menerima kode verifikasi OTP, mencoba aplikasi baru, dan menjaga email utama Anda tetap bersih dari spam.',
    faqHeading: 'Pertanyaan Umum',
    faqs: [
      {
        question: 'Berapa lama alamat email sementara aktif?',
        answer:
          'Setiap inbox anonim aktif 10 menit dan dapat diperpanjang hingga 60 menit dengan satu klik. Akun gratis memberi hingga 3 alamat tersimpan selama 24 jam.',
      },
      {
        question: 'Apakah kode OTP masuk dengan cepat?',
        answer:
          'Ya. TemporaMail mengirim pesan secara real-time melalui SSE tanpa greylisting dan mengekstrak kode OTP secara otomatis.',
      },
    ],
  },
];

export function getLocaleConfig(code: string): LocaleConfig | undefined {
  return LOCALES.find((l) => l.code === code.toLowerCase());
}
