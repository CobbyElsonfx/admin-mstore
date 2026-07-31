"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { settingsSchema } from "@/lib/validators";
import { getSettings, saveSettings } from "@/services/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      storeEnabled: true,
      formsEnabled: true,
      supportPhone: "",
      supportEmail: "",
      appShareLink: "",
    },
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const settings = await getSettings();
        reset(settings);
      } catch (err) {
        alert(err.message || "Failed to load settings.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [reset]);

  async function onSubmit(data) {
    setSubmitting(true);
    setSuccess("");
    try {
      await saveSettings(data);
      setSuccess("Settings saved successfully.");
    } catch (err) {
      alert(err.message || "Failed to save settings.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading settings...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure app-wide settings stored in Firestore.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>App Settings</CardTitle>
          <CardDescription>
            Control store, forms, and support contact information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <Label>Store Enabled</Label>
                <p className="text-sm text-muted-foreground">
                  Allow agents to browse and order store products.
                </p>
              </div>
              <Controller
                name="storeEnabled"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <Label>Forms Enabled</Label>
                <p className="text-sm text-muted-foreground">
                  Allow agents to submit registration forms.
                </p>
              </div>
              <Controller
                name="formsEnabled"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="supportPhone">Support Phone Number</Label>
              <Input
                id="supportPhone"
                placeholder="+233..."
                {...register("supportPhone")}
              />
              {errors.supportPhone && (
                <p className="text-sm text-destructive">
                  {errors.supportPhone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="supportEmail">Support Email</Label>
              <Input
                id="supportEmail"
                type="email"
                placeholder="support@example.com"
                {...register("supportEmail")}
              />
              {errors.supportEmail && (
                <p className="text-sm text-destructive">
                  {errors.supportEmail.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="appShareLink">App Share Link</Label>
              <Input
                id="appShareLink"
                placeholder="https://play.google.com/store/apps/..."
                {...register("appShareLink")}
              />
              {errors.appShareLink && (
                <p className="text-sm text-destructive">
                  {errors.appShareLink.message}
                </p>
              )}
            </div>

            {success && (
              <p className="text-sm text-emerald-600">{success}</p>
            )}

            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
