import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Briefcase, Car, Clock, Package, PartyPopper } from "lucide-react";
import { BookingForm } from "@/components/BookingForm";
import { PageHero, SiteLayout } from "@/components/SiteLayout";
import { HIACE_IMG } from "@/lib/fleet";
import { BOOKING_SERVICES } from "@/lib/booking";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/booking")({
  validateSearch: z.object({ service: z.enum(BOOKING_SERVICES).optional() }),
  head: () => ({
    meta: [
      { title: "Book Online — FASWA Transport and Logistics Ltd" },
      { name: "description", content: "Book staff transport, event hiring, private charters, delivery or a driver by the hour with FASWA." },
      { property: "og:title", content: "Book FASWA Transport or Hire a Driver by the Hour" },
      { property: "og:description", content: "Request transport, delivery or hourly driver hire with a 2-hour minimum." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Booking,
});

const OPTIONS = [
  { key: "Staff booking", icon: Briefcase, title: "Staff Booking" },
  { key: "Event hiring", icon: PartyPopper, title: "Event Hiring" },
  { key: "Private charter", icon: Car, title: "Private Charter" },
  { key: "Delivery", icon: Package, title: "Delivery" },
  { key: "Hire a Driver", icon: Clock, title: "Hire a Driver" },
] as const;

function Booking() {
  const { service: requestedService } = Route.useSearch();
  const [choice, setChoice] = useState<(typeof OPTIONS)[number]["key"]>(requestedService ?? "Staff booking");
  return (
    <SiteLayout>
      <PageHero image={HIACE_IMG} eyebrow="Booking" title="Book with FASWA" text="Staff transport, events, private charters, deliveries and driver hire by the hour (minimum 2 hours)." />
      <section className="mx-auto max-w-2xl px-6 py-10 sm:py-12">
        <div className="grid grid-cols-2 gap-2 border-b pb-5 sm:grid-cols-3 lg:grid-cols-5">
          {OPTIONS.map((o) => {
            const active = choice === o.key;
            return (
              <Button
                key={o.key}
                type="button"
                onClick={() => setChoice(o.key)}
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                className="h-12 gap-2 whitespace-normal px-2"
              >
                <o.icon />
                {o.title}
              </Button>
            );
          })}
        </div>
        <div className="mt-6">
          <BookingForm key={choice} service={choice} />
        </div>
      </section>
    </SiteLayout>
  );
}
