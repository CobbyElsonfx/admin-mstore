"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { notificationSchema } from "@/lib/validators";
import {
  sendBulkNotification,
  sendNotificationToUser,
  searchUsersForNotification,
} from "@/services/notifications";
import { logAuditAction } from "@/services/auditLog";
import { useAuth } from "@/hooks/useAuth";
import { NOTIFICATION_TARGETS } from "@/utils/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NotificationsPage() {
  const { user: adminUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      target: "all",
      userId: "",
      title: "",
      message: "",
    },
  });

  const target = watch("target");

  useEffect(() => {
    if (target !== "specific") return;
    const timer = setTimeout(async () => {
      const results = await searchUsersForNotification(userSearch);
      setUserResults(results);
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch, target]);

  async function onSubmit(data) {
    setSubmitting(true);
    setSuccess("");
    try {
      let result;
      if (data.target === "specific") {
        if (!data.userId) {
          throw new Error("Select a user to notify.");
        }
        result = await sendNotificationToUser({
          userId: data.userId,
          title: data.title,
          message: data.message,
        });
      } else {
        result = await sendBulkNotification({
          target: data.target,
          title: data.title,
          message: data.message,
        });
      }

      await logAuditAction({
        adminId: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: "NotificationSent",
        entityType: "notification",
        entityId: data.target,
        newValue: { title: data.title, sent: result.sent },
      });

      setSuccess(`Notification sent to ${result.sent} user${result.sent !== 1 ? "s" : ""}.`);
      reset({ target: data.target, userId: "", title: "", message: "" });
    } catch (err) {
      alert(err.message || "Failed to send notification.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-muted-foreground">
          Send push notifications to users via the mobile app notification system.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Send Notification</CardTitle>
          <CardDescription>
            Notifications are written to Firestore and read by the Android app.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Target Audience</Label>
              <Select
                value={target}
                onValueChange={(value) => setValue("target", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select audience" />
                </SelectTrigger>
                <SelectContent>
                  {NOTIFICATION_TARGETS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {target === "specific" && (
              <div className="space-y-2">
                <Label htmlFor="userSearch">Search User</Label>
                <Input
                  id="userSearch"
                  placeholder="Search by name, email, or phone..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
                <Select
                  value={watch("userId")}
                  onValueChange={(value) => setValue("userId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {userResults.map((user) => (
                      <SelectItem key={user.userId} value={user.userId}>
                        {user.fullName || user.email || user.userId}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register("title")} />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" rows={4} {...register("message")} />
              {errors.message && (
                <p className="text-sm text-destructive">{errors.message.message}</p>
              )}
            </div>

            {success && <p className="text-sm text-emerald-600">{success}</p>}

            <Button type="submit" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send Notification"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
