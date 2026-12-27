
import { useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import useAxiosSecure from "@/hooks/useAxiosSecure";
import { AuthContext } from "@/Contexts/AuthContext/AuthContext";

const ParticipantManagement = () => {
  const axios = useAxiosSecure();
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();

  // Fetch participants
  const {
    data: participants = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["participants", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const response = await axios.get("/participants");
      return response.data;
    },
  });

  // Update confirmation status
  const handleConfirmation = async (participant) => {
    try {
      await axios.patch(
        `/participants/${participant._id}`,
        { confirmationStatus: "Confirmed" }
      );

      queryClient.invalidateQueries({
        queryKey: ["participants"],
      });
    } catch (error) {
      console.error("Failed to confirm participant:", error);
    }
  };

  if (isLoading) {
    return <p className="py-10 text-center">Loading participants...</p>;
  }

  if (isError) {
    return (
      <p className="py-10 text-center text-red-500">
        Failed to load participants: {error.message}
      </p>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Participants</h2>
        <p className="text-sm text-muted-foreground">
          Manage participant information and registrations
        </p>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Participant</TableHead>
              <TableHead>Camp Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Confirmation</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {participants.length > 0 ? (
              participants.map((participant) => (
                <TableRow key={participant._id}>
                  <TableCell>
                    <div className="font-medium">
                      {participant.participantName || "N/A"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {participant.participantEmail || "N/A"}
                    </div>
                  </TableCell>

                  <TableCell>
                    {participant.campName || "N/A"}
                  </TableCell>

                  <TableCell>
                    {participant.phoneNumber || "N/A"}
                  </TableCell>

                  <TableCell>
                    {participant.age ?? "N/A"}
                  </TableCell>

                  <TableCell>
                    ৳{participant.campFees ?? 0}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        participant.paymentStatus?.toLowerCase() === "paid"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {participant.paymentStatus || "Unpaid"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        participant.confirmationStatus === "Confirmed"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {participant.confirmationStatus || "Pending"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {participant.confirmationStatus !== "Confirmed" ? (
                      <Button
                        size="sm"
                        disabled={
                          participant.paymentStatus?.toLowerCase() !== "paid"
                        }
                        onClick={() => handleConfirmation(participant)}
                      >
                        Confirm
                      </Button>
                    ) : (
                      <Badge variant="outline">Confirmed</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No participants found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default ParticipantManagement;
