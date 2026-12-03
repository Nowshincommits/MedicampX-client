
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

import useAxiosSecure from "@/hooks/useAxiosSecure";
import { Button } from "@/components/ui/button";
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

  // Fetch registrations and the camp associated with each campId.
  const fetchRegistrations = useCallback(async () => {
    setLoading(true);

    try {
      const response = await axiosSecure.get("/participants");

      const participants = Array.isArray(response.data)
        ? response.data
        : [];

      const registrationsWithCampDetails = await Promise.all(
        participants.map(async (participant) => {
          try {
            const campResponse = await axiosSecure.get(
              `/participant/${participant.campId}`
            );

            return {
              ...participant,
              campName: campResponse.data.campName,
              campFees: campResponse.data.campFees,
            };
          } catch (error) {
            console.error(
              `Failed to fetch camp ${participant.campId}:`,
              error
            );

            return {
              ...participant,
              campName: "Camp details unavailable",
              campFees: null,
            };
          }
        })
      );

      setRegistrations(registrationsWithCampDetails);
    } catch (error) {
      console.error("Failed to fetch registrations:", error);

      setRegistrations([]);

      Swal.fire(
        "Error",
        "Could not load registered camps.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [axiosSecure]);

  // Defer the fetch to avoid a synchronous state update in the effect.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchRegistrations();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchRegistrations]);

  // Confirm only after payment has succeeded.
  const handleConfirmPayment = async (registration) => {
    const paymentStatus =
      registration.paymentStatus || registration.status || "Unpaid";

    if (paymentStatus.toLowerCase() !== "paid") {
      await Swal.fire(
        "Payment required",
        "The registration can only be confirmed after successful payment.",
        "warning"
      );
      return;
    }

    const result = await Swal.fire({
      title: "Confirm registration?",
      text: "Verify that the participant's payment was successful.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, confirm",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    setProcessingId(registration._id);

    try {
      await axiosSecure.patch(
        `/registered-camps/${registration._id}/confirm`
      );

      setRegistrations((previous) =>
        previous.map((item) =>
          item._id === registration._id
            ? { ...item, confirmationStatus: "Confirmed" }
            : item
        )
      );

      await Swal.fire(
        "Confirmed!",
        "The registration has been confirmed.",
        "success"
      );
    } catch (error) {
      console.error("Confirmation failed:", error);

      await Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Could not confirm this registration.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Cancel an individual registration.
  const handleCancelRegistration = async (registration) => {
    const paymentStatus =
      registration.paymentStatus || registration.status || "Unpaid";

    const confirmationStatus =
      registration.confirmationStatus || "Pending";

    const cannotCancel =
      paymentStatus.toLowerCase() === "paid" &&
      confirmationStatus.toLowerCase() === "confirmed";

    if (cannotCancel) return;

    const result = await Swal.fire({
      title: "Cancel registration?",
      text: `Are you sure you want to cancel ${
        registration.participantName ||
        registration.userName ||
        "this participant"
      }'s registration for ${
        registration.campName || "this camp"
      }?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, cancel it",
      cancelButtonText: "Keep registration",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    setProcessingId(registration._id);

    try {
      await axiosSecure.delete(
        `/registered-camps/${registration._id}`
      );

      setRegistrations((previous) =>
        previous.filter((item) => item._id !== registration._id)
      );

      await Swal.fire(
        "Cancelled",
        "The registration has been cancelled successfully.",
        "success"
      );
    } catch (error) {
      console.error("Cancellation failed:", error);

      await Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Could not cancel this registration.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <p className="text-muted-foreground">
          Loading registered camps...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Manage Registered Camps
          </h1>

          <p className="text-sm text-muted-foreground">
            Manage participant registrations, payments, and confirmations.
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

      {registrations.length === 0 ? (
        <div className="rounded-lg border p-8 text-center text-muted-foreground">
          No registered camps found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Camp Name</TableHead>
                <TableHead>Camp Fee</TableHead>
                <TableHead>Participant Name</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead>Confirmation</TableHead>
                <TableHead className="text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {registrations.map((registration) => {
                const paymentStatus =
                  registration.paymentStatus ||
                  registration.status ||
                  "Unpaid";

                const confirmationStatus =
                  registration.confirmationStatus || "Pending";

                const isPaid =
                  paymentStatus.toLowerCase() === "paid";

                const isConfirmed =
                  confirmationStatus.toLowerCase() === "confirmed";

                const cannotCancel = isPaid && isConfirmed;

                const isProcessing =
                  processingId === registration._id;

                return (
                  <TableRow key={registration._id}>
                    <TableCell className="min-w-40 font-medium">
                      {registration.campName || "Unknown camp"}
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      {registration.campFees != null
                        ? `৳${registration.campFees}`
                        : "Unavailable"}
                    </TableCell>

                    <TableCell>
                      {registration.participantName ||
                        registration.userName ||
                        registration.userEmail ||
                        "Unknown participant"}
                    </TableCell>

                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          isPaid
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {paymentStatus}
                      </span>
                    </TableCell>

                    <TableCell>
                      <Button
                        size="sm"
                        variant={isConfirmed ? "secondary" : "outline"}
                        disabled={
                          isConfirmed || !isPaid || isProcessing
                        }
                        onClick={() =>
                          handleConfirmPayment(registration)
                        }
                      >
                        {isProcessing
                          ? "Processing..."
                          : confirmationStatus}
                      </Button>
                    </TableCell>

                    <TableCell>
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={cannotCancel || isProcessing}
                          onClick={() =>
                            handleCancelRegistration(registration)
                          }
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default ManageRegisteredCamps;
