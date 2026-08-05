import React from "react";
import { currentUser } from "@/modules/auth/actions";
import { SettingsForm } from "@/modules/settings/components/settings-form";

export default async function SettingsPage() {
  const user = await currentUser();

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your profile details and editor preferences
          </p>
        </div>

        <SettingsForm
          user={{
            name: user?.name || "Developer",
            email: user?.email || "dev@xode.app",
            image: user?.image || "/placeholder.svg",
          }}
        />
      </div>
    </div>
  );
}
