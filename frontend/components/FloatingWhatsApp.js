import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/api";

export default function FloatingWhatsApp() {
  return (
    <a
      href={whatsappUrl("Assalamualaikum, I would like to ask about your available mobiles.")}
      target="_blank"
      rel="noreferrer"
      className="floating-whatsapp fixed bottom-5 right-5 z-50 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_35px_rgba(37,211,102,.35)] hover:bg-[#20bd5a]"
      aria-label="Chat with TechCapital on WhatsApp"
      title="Chat on WhatsApp"
    >
      <MessageCircle size={29} fill="currentColor" />
    </a>
  );
}
