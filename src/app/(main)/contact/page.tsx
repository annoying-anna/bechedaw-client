import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach out to Bechedaw.com support for help with orders, seller verification, or listing moderation.",
};
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/contact/ContactForm";

const CONTACT_ITEMS = [
  {
    label: "Support Email",
    value: "support@bechedaw.com",
    detail: "Replies within 24 hours",
    icon: Mail,
  },
  {
    label: "Phone Helpline",
    value: "+880 1700-000000",
    detail: "Sunday – Thursday",
    icon: Phone,
  },
  {
    label: "Office Location",
    value: "Dhanmondi, Dhaka 1209",
    detail: "Bangladesh",
    icon: MapPin,
  },
  {
    label: "Support Hours",
    value: "9:00 AM – 8:00 PM BST",
    detail: "Order & verification desk",
    icon: Clock,
  },
];

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <Badge variant="info">Get in Touch</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Contact Us
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Have a question about an order, seller verification, or reporting a
          listing? Send us a message and our team will assist you.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          {CONTACT_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="flex items-start gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
