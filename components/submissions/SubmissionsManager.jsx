"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Check, X, RotateCcw } from "lucide-react";
import { submissionStatusSchema } from "@/lib/validators";
import { searchSubmissions, updateSubmissionStatus } from "@/services/submissions";
import { logAuditAction } from "@/services/auditLog";
import { useAuth } from "@/hooks/useAuth";
import { DOCUMENT_LABELS } from "@/utils/constants";
import { formatDate } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DocumentViewer } from "@/components/shared/DocumentViewer";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FORM_FIELD_LABELS = {
  businessName: "Business Name",
  surname: "Surname",
  firstName: "First Name",
  fullName: "Full Name",
  phoneNumber: "Phone Number",
  dateOfBirth: "Date of Birth",
  placeOfBirth: "Place of Birth",
  ghanaCardNumber: "Ghana Card Number",
  location: "Location",
  whatsappNumber: "WhatsApp Number",
  nextOfKinName: "Next of Kin Name",
  nextOfKinPhone: "Next of Kin Phone",
};

function documentEntries(submission) {
  const docs = submission.documents || submission.uploadedDocuments || {};
  return Object.entries(docs).filter(([, url]) => Boolean(url));
}

export function SubmissionsManager({
  title,
  description,
  defaultFormType = null,
  showFormTypeFilter = true,
}) {
  const { user: adminUser } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formTypeFilter, setFormTypeFilter] = useState(defaultFormType || "all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewSubmission, setViewSubmission] = useState(null);
  const [statusSubmission, setStatusSubmission] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { handleSubmit, setValue, watch, reset } = useForm({
    resolver: zodResolver(submissionStatusSchema),
    defaultValues: { status: "Pending", adminNote: "" },
  });

  async function loadSubmissions() {
    setLoading(true);
    try {
      const data = await searchSubmissions({
        search,
        formType: formTypeFilter === "all" ? null : formTypeFilter,
        status: statusFilter === "all" ? null : statusFilter,
      });
      setSubmissions(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubmissions();
  }, [formTypeFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => loadSubmissions(), 300);
    return () => clearTimeout(timer);
  }, [search]);

  function openStatusDialog(submission, status) {
    setStatusSubmission(submission);
    reset({ status, adminNote: submission.adminNote || "" });
  }

  async function onUpdateStatus(data) {
    if (!statusSubmission) return;
    setSubmitting(true);
    try {
      await updateSubmissionStatus(
        statusSubmission.submissionId,
        data.status,
        data.adminNote || ""
      );

      const auditAction =
        data.status === "Approved"
          ? "ApplicationApproval"
          : data.status === "Rejected"
            ? "ApplicationRejection"
            : "ApplicationStatusChange";

      await logAuditAction({
        adminId: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: auditAction,
        entityType: "submission",
        entityId: statusSubmission.submissionId,
        oldValue: statusSubmission.status,
        newValue: data.status,
      });

      setStatusSubmission(null);
      await loadSubmissions();
    } catch (err) {
      alert(err.message || "Failed to update submission status.");
    } finally {
      setSubmitting(false);
    }
  }

  function renderDocuments(submission) {
    const entries = documentEntries(submission);
    if (entries.length === 0) {
      return <p className="text-sm text-muted-foreground">No documents uploaded.</p>;
    }

    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {entries.map(([key, url]) => (
          <DocumentViewer
            key={key}
            label={DOCUMENT_LABELS[key] || key}
            url={url}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submissions</CardTitle>
          <CardDescription>
            Search by submission ID, applicant name, or phone number.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <Input
              placeholder="Search submission ID, name, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="lg:max-w-sm"
            />
            {showFormTypeFilter && (
              <Select value={formTypeFilter} onValueChange={setFormTypeFilter}>
                <SelectTrigger className="lg:w-[280px]">
                  <SelectValue placeholder="Form type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Form Types</SelectItem>
                </SelectContent>
              </Select>
            )}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="lg:w-[200px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="ResubmissionRequired">Resubmission Required</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Loading submissions...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Submission ID</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Form Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No submissions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  submissions.map((submission) => (
                    <TableRow key={submission.submissionId}>
                      <TableCell className="font-mono text-xs">
                        {submission.submissionId}
                      </TableCell>
                      <TableCell>{submission.applicantName || "—"}</TableCell>
                      <TableCell>{submission.phoneNumber || "—"}</TableCell>
                      <TableCell className="max-w-[180px] truncate">
                        {submission.formType}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={submission.status} />
                      </TableCell>
                      <TableCell>{formatDate(submission.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewSubmission(submission)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openStatusDialog(submission, "Approved")}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => openStatusDialog(submission, "Rejected")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              openStatusDialog(submission, "ResubmissionRequired")
                            }
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!viewSubmission} onOpenChange={() => setViewSubmission(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submission Details</DialogTitle>
            <DialogDescription>
              {viewSubmission?.submissionId} — {viewSubmission?.formType}
            </DialogDescription>
          </DialogHeader>
          {viewSubmission && (
            <div className="space-y-6 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <p><span className="font-medium">Applicant:</span> {viewSubmission.applicantName || "—"}</p>
                <p><span className="font-medium">Phone:</span> {viewSubmission.phoneNumber || "—"}</p>
                <p><span className="font-medium">Status:</span> <StatusBadge status={viewSubmission.status} /></p>
                <p><span className="font-medium">Submitted:</span> {formatDate(viewSubmission.createdAt)}</p>
              </div>

              {viewSubmission.adminNote && (
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="font-medium">Admin note</p>
                  <p className="mt-1 text-muted-foreground">{viewSubmission.adminNote}</p>
                </div>
              )}

              <div>
                <p className="mb-2 font-medium">Applicant Information</p>
                <div className="grid gap-2 rounded border p-3 sm:grid-cols-2">
                  {viewSubmission.formData &&
                    Object.entries(viewSubmission.formData).map(([key, value]) => (
                      <p key={key}>
                        <span className="font-medium">
                          {FORM_FIELD_LABELS[key] || key}:
                        </span>{" "}
                        {value || "—"}
                      </p>
                    ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-medium">Documents</p>
                {renderDocuments(viewSubmission)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!statusSubmission} onOpenChange={() => setStatusSubmission(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Submission</DialogTitle>
            <DialogDescription>
              {statusSubmission?.submissionId} — {statusSubmission?.applicantName}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onUpdateStatus)} className="space-y-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={watch("status")}
                onValueChange={(value) => setValue("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                  <SelectItem value="ResubmissionRequired">Resubmission Required</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Admin Note</Label>
              <Textarea
                placeholder='e.g. "Form A is blurry."'
                value={watch("adminNote") || ""}
                onChange={(e) => setValue("adminNote", e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStatusSubmission(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Updating..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
