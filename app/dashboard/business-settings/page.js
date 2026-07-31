"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { businessSettingsSchema } from "@/lib/validators";
import { getBusinessSettings, saveBusinessSettings } from "@/services/businessSettings";
import { logAuditAction } from "@/services/auditLog";
import { useAuth } from "@/hooks/useAuth";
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

const emptyDefaults = {
  referralCommissionPercent: 40,
  systemCommissionPercent: 60,
  monthlySubscriptionBonus: 1,
  minimumWithdrawal: 10,
  trialDays: 7,
  currency: "GHS",
  taxRate: 0,
  storeEnabled: true,
  subscriptionEnabled: true,
  maintenanceMode: false,
  supportContact: "",
  referralShareLinkBase: "https://momokotle.app/ref/",
};

export default function BusinessSettingsPage() {
  const { user: adminUser } = useAuth();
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
    resolver: zodResolver(businessSettingsSchema),
    defaultValues: emptyDefaults,
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const settings = await getBusinessSettings();
        reset(settings);
      } catch (err) {
        alert(err.message || "Failed to load business settings.");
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
      const previous = await getBusinessSettings();
      await saveBusinessSettings(data);
      await logAuditAction({
        adminId: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: "BusinessSettingsChange",
        entityType: "business_settings",
        entityId: "global",
        oldValue: previous,
        newValue: data,
      });
      setSuccess("Business settings saved successfully.");
    } catch (err) {
      alert(err.message || "Failed to save business settings.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-muted-foreground">Loading business settings...</p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Business Settings</h1>
        <p className="text-muted-foreground">
          Configure commission rates, subscriptions, withdrawals, and referral links.
        </p>
      </div>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Global Business Configuration</CardTitle>
          <CardDescription>
            These settings apply across the referral, wallet, and subscription systems.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="referralCommissionPercent">
                  Referral Commission (%)
                </Label>
                <Input
                  id="referralCommissionPercent"
                  type="number"
                  step="0.01"
                  {...register("referralCommissionPercent")}
                />
                {errors.referralCommissionPercent && (
                  <p className="text-sm text-destructive">
                    {errors.referralCommissionPercent.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="systemCommissionPercent">
                  System Commission (%)
                </Label>
                <Input
                  id="systemCommissionPercent"
                  type="number"
                  step="0.01"
                  {...register("systemCommissionPercent")}
                />
                {errors.systemCommissionPercent && (
                  <p className="text-sm text-destructive">
                    {errors.systemCommissionPercent.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="monthlySubscriptionBonus">
                  Monthly Subscription Bonus (GHS)
                </Label>
                <Input
                  id="monthlySubscriptionBonus"
                  type="number"
                  step="0.01"
                  {...register("monthlySubscriptionBonus")}
                />
                {errors.monthlySubscriptionBonus && (
                  <p className="text-sm text-destructive">
                    {errors.monthlySubscriptionBonus.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="minimumWithdrawal">Minimum Withdrawal (GHS)</Label>
                <Input
                  id="minimumWithdrawal"
                  type="number"
                  step="0.01"
                  {...register("minimumWithdrawal")}
                />
                {errors.minimumWithdrawal && (
                  <p className="text-sm text-destructive">
                    {errors.minimumWithdrawal.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="trialDays">Trial Days</Label>
                <Input id="trialDays" type="number" {...register("trialDays")} />
                {errors.trialDays && (
                  <p className="text-sm text-destructive">
                    {errors.trialDays.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Input id="currency" {...register("currency")} />
                {errors.currency && (
                  <p className="text-sm text-destructive">
                    {errors.currency.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.01"
                  {...register("taxRate")}
                />
                {errors.taxRate && (
                  <p className="text-sm text-destructive">
                    {errors.taxRate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="referralShareLinkBase">Referral Share Link Base</Label>
              <Input
                id="referralShareLinkBase"
                placeholder="https://momokotle.app/ref/"
                {...register("referralShareLinkBase")}
              />
              {errors.referralShareLinkBase && (
                <p className="text-sm text-destructive">
                  {errors.referralShareLinkBase.message}
                </p>
              )}
            </div>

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
                <Label>Subscription Enabled</Label>
                <p className="text-sm text-muted-foreground">
                  Allow agents to purchase subscription plans.
                </p>
              </div>
              <Controller
                name="subscriptionEnabled"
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
                <Label>Maintenance Mode</Label>
                <p className="text-sm text-muted-foreground">
                  When enabled, the mobile app shows a maintenance screen.
                </p>
              </div>
              <Controller
                name="maintenanceMode"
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
              <Label htmlFor="supportContact">Support Contact</Label>
              <Input
                id="supportContact"
                placeholder="Phone or email for support"
                {...register("supportContact")}
              />
            </div>

            {success && (
              <p className="text-sm text-emerald-600">{success}</p>
            )}

            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save Business Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
