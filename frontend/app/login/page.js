import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Customer Login",
  description: "Log in to TechCapital to save mobiles to cart and send orders on WhatsApp.",
  alternates: {
    canonical: "/login",
  },
};

export default function LoginPage() {
  return <div className="shell py-16"><AuthForm /></div>;
}
