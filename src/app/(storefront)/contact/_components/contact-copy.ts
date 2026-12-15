import type { Locale } from "@/lib/storefront-locale";

const en = {
  kicker: "SAY HELLO",
  question: "GOT A SWEET IDEA?",
  invitation: "LET’S TALK",
  form: {
    email: "Your email",
    emailPlaceholder: "YOUR BEST EMAIL",
    emailRequired: "Enter your email address.",
    emailInvalid: "Enter a valid email address.",
    message: "Your sweet idea",
    messagePlaceholder: "TELL US YOUR SWEET IDEA…",
    messageRequired: "Enter your message.",
    submit: "SEND MESSAGE",
    previewNotice: "Sending isn’t available yet. Please check back soon.",
  },
};

export type ContactFormCopy = typeof en.form;

export const contactCopy = {
  en,
  vi: {
    kicker: "XIN CHÀO",
    question: "CÓ Ý TƯỞNG NGỌT NGÀO?",
    invitation: "CÙNG TRÒ CHUYỆN NÀO",
    form: {
      email: "Email của bạn",
      emailPlaceholder: "EMAIL BẠN THƯỜNG DÙNG",
      emailRequired: "Nhập email của bạn.",
      emailInvalid: "Nhập địa chỉ email hợp lệ.",
      message: "Ý tưởng ngọt ngào của bạn",
      messagePlaceholder: "KỂ CANE NGHE Ý TƯỞNG CỦA BẠN…",
      messageRequired: "Nhập lời nhắn của bạn.",
      submit: "GỬI TIN NHẮN",
      previewNotice: "Hiện chưa thể gửi tin nhắn. Bạn vui lòng quay lại sau nhé.",
    },
  },
} satisfies Record<Locale, typeof en>;
