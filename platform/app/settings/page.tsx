import type { Metadata } from "next";
import { SettingsView } from "@/components/settings/SettingsView";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl font-black tracking-tight">Settings</h1>
      <p className="mt-2 text-muted">Everything is stored in this browser. Nothing is sent anywhere.</p>
      <SettingsView />
    </div>
  );
}
