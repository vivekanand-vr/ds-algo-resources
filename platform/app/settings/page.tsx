import type { Metadata } from "next";
import { SettingsView } from "@/components/settings/SettingsView";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader kicker="Options" title="Settings">
        Everything is stored in this browser. Nothing is sent anywhere.
      </PageHeader>
      <SettingsView />
    </div>
  );
}
