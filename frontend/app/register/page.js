import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Create Customer Account",
  description: "Create a TechCapital customer account to add mobiles to cart and contact the shop on WhatsApp.",
  alternates: {
    canonical: "/register",
  },
};

export default function RegisterPage() {
  return <div className="shell py-16"><AuthForm mode="register" /></div>;
}
