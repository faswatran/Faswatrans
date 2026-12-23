import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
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
  { key: "Staff booking", icon: Briefcase, title: "Staff Booking", description: "Request convenient pickup and drop-off transport for your team." },
  { key: "Event hiring", icon: PartyPopper, title: "Event Hiring", description: "Arrange transport for your event, with an optional return journey." },
  { key: "Private charter", icon: Car, title: "Private Charter", description: "Choose a Camry, Sienna or Hiace for your private trip." },
  { key: "Delivery", icon: Package, title: "Delivery", description: "Request item delivery with a photo and a code to track progress." },
  { key: "Hire a Driver", icon: Clock, title: "Hire a Driver", description: "Hire a driver by the hour, with a minimum booking of 2 hours." },
] as const;

function Booking() {
  const { service: requestedService } = Route.useSearch();
  const [choice, setChoice] = useState<(typeof OPTIONS)[number]["key"]>(requestedService ?? "Staff booking");
  const formSectionRef = useRef<HTMLElement>(null);

  function chooseService(service: (typeof OPTIONS)[number]["key"]) {
    setChoice(service);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <SiteLayout>
      <PageHero image={HIACE_IMG} eyebrow="Booking" title="Book with FASWA" text="Staff transport, events, private charters, deliveries and driver hire by the hour (minimum 2 hours)." />
      <section className="mx-auto max-w-6xl px-6 py-10 sm:py-12" aria-label="Choose a booking service">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map((o) => {
            const active = choice === o.key;
            return (
              <article key={o.key} className={`flex min-h-56 flex-col items-center rounded-2xl border p-5 text-center transition-colors ${active ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card"}`}>
                <o.icon aria-hidden="true" className="h-8 w-8 text-primary" />
                <h2 className="mt-3 font-display text-xl">{o.title}</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{o.description}</p>
                <Button
                  type="button"
                  onClick={() => chooseService(o.key)}
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  aria-label={`Book ${o.title}`}
                  className="mt-auto min-w-32 whitespace-normal pt-4"
                >
                  Book Here
                </Button>
              </article>
            );
          })}
        </div>
        <section ref={formSectionRef} id="booking-request" aria-labelledby="booking-form-title" className="mx-auto mt-10 max-w-2xl scroll-mt-24 rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Selected service</p>
            <h2 id="booking-form-title" className="mt-2 font-display text-2xl">{OPTIONS.find((option) => option.key === choice)?.title} Request</h2>
            <p className="mt-2 text-sm text-muted-foreground">Complete the details below to send your booking request.</p>
          </div>
          <BookingForm key={choice} service={choice} />
        </section>
      </section>
    </SiteLayout>
  );
}
