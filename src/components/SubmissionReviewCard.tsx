import { useState } from "react";
import type { AdminSubmissionDto } from "../../types.ts";
import { useReviewSubmission } from "../lib/hooks/useSubmissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface SubmissionReviewCardProps {
  submission: AdminSubmissionDto;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SubmissionReviewCard({ submission }: SubmissionReviewCardProps) {
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const reviewMutation = useReviewSubmission();

  const handleAccept = async () => {
    try {
      await reviewMutation.mutateAsync({
        submissionId: submission.id,
        command: { status: "accepted" },
      });
      toast.success("Zgłoszenie zostało zaakceptowane");
    } catch {
      toast.error("Wystąpił błąd");
    }
  };

  const handleReject = async () => {
    try {
      await reviewMutation.mutateAsync({
        submissionId: submission.id,
        command: { status: "rejected", rejection_reason: rejectionReason || null },
      });
      toast.success("Zgłoszenie zostało odrzucone");
      setShowRejectDialog(false);
      setRejectionReason("");
    } catch {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle className="text-lg">Zgłoszenie #{submission.id.slice(0, 8)}</CardTitle>
              <Badge
                variant={
                  submission.status === "pending"
                    ? "secondary"
                    : submission.status === "accepted"
                      ? "default"
                      : "destructive"
                }
              >
                {submission.status === "pending" && "Oczekujące"}
                {submission.status === "accepted" && "Zaakceptowane"}
                {submission.status === "rejected" && "Odrzucone"}
              </Badge>
            </div>
            {submission.status === "pending" && (
              <div className="flex gap-2">
                <Button variant="default" size="sm" onClick={handleAccept} disabled={reviewMutation.isPending}>
                  Akceptuj
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setShowRejectDialog(true)}
                  disabled={reviewMutation.isPending}
                >
                  Odrzuć
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm mb-4">
            <div>
              <span className="text-muted-foreground">Data utworzenia:</span> {formatDate(submission.created_at)}
            </div>
            {submission.reviewed_at && (
              <div>
                <span className="text-muted-foreground">Data recenzji:</span> {formatDate(submission.reviewed_at)}
              </div>
            )}
            {submission.rejection_reason && (
              <div>
                <span className="text-muted-foreground">Powód odrzucenia:</span>{" "}
                <span className="text-destructive">{submission.rejection_reason}</span>
              </div>
            )}
          </div>
          <div className="bg-muted p-4 rounded-md">
            <pre className="text-xs overflow-x-auto">
              <code>{JSON.stringify(submission.submission_data, null, 2)}</code>
            </pre>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Odrzuć zgłoszenie</DialogTitle>
            <DialogDescription>Podaj powód odrzucenia (opcjonalnie)</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectionReason">Powód odrzucenia</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Opcjonalny powód odrzucenia..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Anuluj
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={reviewMutation.isPending}>
              Odrzuć
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
