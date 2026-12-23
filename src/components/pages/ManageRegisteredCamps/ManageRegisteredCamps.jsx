
import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { RefreshCw, Trash2, Star } from "lucide-react";

import useAxiosSecure from "@/hooks/useAxiosSecure";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ManageRegisteredCamps = () => {
  const axiosSecure = useAxiosSecure();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // Feedback modal states
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [selectedRegistration, setSelectedRegistration] =
    useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  // Fetch participants and their camp details
  const fetchRegistrations = useCallback(async () => {
    setLoading(true);

    try {
      const { data } = await axiosSecure.get("/participants");
      const participants = Array.isArray(data) ? data : [];

      const updatedRegistrations = await Promise.all(
        participants.map(async (participant) => {
          try {
            const { data: camp } = await axiosSecure.get(
              `/camp-details/${participant.campId}`
            );

            return {
              ...participant,
              campName: camp.campName,
              campFees: camp.campFees,
              confirmationStatus:
                participant.confirmationStatus || "Pending",
            };
          } catch (error) {
            console.error("Failed to fetch camp:", error);

            return {
              ...participant,
              campName: "Camp not found",
              campFees: null,
              confirmationStatus:
                participant.confirmationStatus || "Pending",
            };
          }
        })
      );

      setRegistrations(updatedRegistrations);
    } catch (error) {
      console.error("Failed to fetch participants:", error);
      setRegistrations([]);

      Swal.fire(
        "Error",
        "Failed to load registered camps.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [axiosSecure]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRegistrations();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchRegistrations]);

  // Organizer confirms a paid registration
  const handleConfirm = async (registration) => {
    const isPaid =
      String(registration.paymentStatus).toLowerCase() === "paid";

    if (!isPaid) {
      return Swal.fire(
        "Payment Required",
        "The participant must pay before confirmation.",
        "warning"
      );
    }

    if (
      String(registration.confirmationStatus).toLowerCase() ===
      "confirmed"
    ) {
      return;
    }

    const result = await Swal.fire({
      title: "Confirm registration?",
      text: "This participant will be accepted into the camp.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, confirm",
      cancelButtonText: "Go back",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(registration._id);

      await axiosSecure.patch(
        `/participants/${registration._id}/confirm`
      );

      await fetchRegistrations();

      await Swal.fire(
        "Confirmed",
        "The participant has been accepted.",
        "success"
      );
    } catch (error) {
      console.error("Confirmation failed:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Failed to confirm registration.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Organizer cancels a registration
  const handleCancel = async (registration) => {
    const isPaid =
      String(registration.paymentStatus).toLowerCase() === "paid";

    const isConfirmed =
      String(registration.confirmationStatus).toLowerCase() ===
      "confirmed";

    // Do not allow cancellation when both paid and confirmed
    if (isPaid && isConfirmed) return;

    const result = await Swal.fire({
      title: "Cancel registration?",
      text: "This registration will be removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, cancel",
      cancelButtonText: "Keep registration",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(registration._id);

      await axiosSecure.delete(
        `/camp-details/${registration.campId}/registration/${encodeURIComponent(
          registration.participantEmail
        )}`
      );

      await fetchRegistrations();

      await Swal.fire(
        "Cancelled",
        "Registration cancelled successfully.",
        "success"
      );
    } catch (error) {
      console.error("Cancellation failed:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Failed to cancel registration.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Open feedback modal
  const handleFeedback = (registration) => {
    setSelectedRegistration(registration);
    setRating(5);
    setComment("");
    setFeedbackOpen(true);
  };

  // Submit feedback to MongoDB
  const handleSubmitFeedback = async () => {
    if (!selectedRegistration) return;

    if (!comment.trim()) {
      return Swal.fire(
        "Required",
        "Please write your feedback.",
        "warning"
      );
    }

    try {
      setFeedbackLoading(true);

      await axiosSecure.post("/feedbacks", {
        campId: selectedRegistration.campId,
        campName: selectedRegistration.campName,
        participantName:
          selectedRegistration.participantName ||
          selectedRegistration.name ||
          selectedRegistration.userName ||
          "Participant",
        participantEmail: selectedRegistration.participantEmail,
        rating,
        comment: comment.trim(),
      });

      setFeedbackOpen(false);
      setSelectedRegistration(null);
      setRating(5);
      setComment("");

      await Swal.fire(
        "Thank You!",
        "Your feedback has been submitted successfully.",
        "success"
      );
    } catch (error) {
      console.error("Feedback submission failed:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Failed to submit feedback.",
        "error"
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <RefreshCw className="animate-spin" />
        <span className="ml-2">Loading registrations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">
            Manage Registered Camps
          </h2>
          <p className="text-sm text-muted-foreground">
            View participants, payments, and registration status.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={fetchRegistrations}
          disabled={loading}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Camp Name</TableHead>
              <TableHead>Camp Fee</TableHead>
              <TableHead>Participant Name</TableHead>
              <TableHead>Payment Status</TableHead>
              <TableHead>Confirmation</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {registrations.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center"
                >
                  No registered participants found.
                </TableCell>
              </TableRow>
            ) : (
              registrations.map((registration) => {
                const isPaid =
                  String(registration.paymentStatus).toLowerCase() ===
                  "paid";

                const isConfirmed =
                  String(
                    registration.confirmationStatus || "Pending"
                  ).toLowerCase() === "confirmed";

                const isLocked = isPaid && isConfirmed;
                const isProcessing =
                  processingId === registration._id;

                return (
                  <TableRow key={registration._id}>
                    <TableCell className="font-medium">
                      {registration.campName || "Camp not found"}
                    </TableCell>

                    <TableCell>
                      {registration.campFees != null
                        ? `৳${registration.campFees}`
                        : "N/A"}
                    </TableCell>

                    <TableCell>
                      {registration.participantName ||
                        registration.name ||
                        registration.userName ||
                        registration.participantEmail ||
                        "N/A"}
                    </TableCell>

                    <TableCell>
                      <span
                        className={
                          isPaid
                            ? "font-medium text-green-600"
                            : "font-medium text-red-600"
                        }
                      >
                        {isPaid ? "Paid" : "Unpaid"}
                      </span>
                    </TableCell>

                    <TableCell>
                      <Button
                        size="sm"
                        variant={isConfirmed ? "default" : "outline"}
                        disabled={
                          !isPaid || isConfirmed || isProcessing
                        }
                        onClick={() => handleConfirm(registration)}
                      >
                        {isProcessing
                          ? "Processing..."
                          : isConfirmed
                            ? "Confirmed"
                            : "Pending"}
                      </Button>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={isLocked || isProcessing}
                          onClick={() => handleCancel(registration)}
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Cancel
                        </Button>

                        {isPaid && isConfirmed && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleFeedback(registration)
                            }
                          >
                            Feedback
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Feedback Modal */}
      <Dialog
        open={feedbackOpen}
        onOpenChange={(open) => {
          if (!feedbackLoading) {
            setFeedbackOpen(open);

            if (!open) {
              setSelectedRegistration(null);
            }
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share Your Feedback</DialogTitle>
            <DialogDescription>
              {selectedRegistration?.campName
                ? `How was your experience at ${selectedRegistration.campName}?`
                : "Rate your experience and share your thoughts."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-3">
            <div>
              <p className="mb-3 text-sm font-medium">
                Your Rating
              </p>

              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={30}
                      className={
                        star <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  </button>
                ))}
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {rating} out of 5 stars
              </p>
            </div>

            <div>
              <label
                htmlFor="feedback-comment"
                className="mb-2 block text-sm font-medium"
              >
                Your Comments
              </label>

              <Textarea
                id="feedback-comment"
                placeholder="Tell us about your experience..."
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={4}
                disabled={feedbackLoading}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFeedbackOpen(false)}
              disabled={feedbackLoading}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmitFeedback}
              disabled={feedbackLoading || !comment.trim()}
            >
              {feedbackLoading
                ? "Submitting..."
                : "Submit Feedback"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageRegisteredCamps;
