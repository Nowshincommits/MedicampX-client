
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Pencil, Trash2, Plus } from "lucide-react";
import Swal from "sweetalert2";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAxiosSecure from "@/hooks/useAxiosSecure";

export default function ManageCamps() {
  const axiosSecure = useAxiosSecure();

  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal and update form states
  const [open, setOpen] = useState(false);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [updating, setUpdating] = useState(false);

  const [formData, setFormData] = useState({
    campName: "",
    image: "",
    location: "",
    dateTime: "",
    campFees: "",
    healthcareProfessionalName: "",
    description: "",
  });

  // Fetch camps
  useEffect(() => {
    let active = true;

    const fetchCamps = async () => {
      try {
        const response = await axiosSecure.get("/camp-details");

        if (active) {
          setCamps(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (error) {
        console.error("Failed to fetch camps:", error);

        if (active) {
          setCamps([]);
          Swal.fire(
            "Error",
            "Failed to load camps.",
            "error"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCamps();

    return () => {
      active = false;
    };
  }, [axiosSecure]);

  // Open modal and populate the form
  const handleUpdate = (camp) => {
    setSelectedCamp(camp);

    setFormData({
      campName: camp.campName || "",
      image: camp.image || "",
      location: camp.location || "",
      dateTime: camp.dateTime
        ? new Date(camp.dateTime).toISOString().slice(0, 16)
        : "",
      campFees: camp.campFees ?? "",
      healthcareProfessionalName:
        camp.healthcareProfessionalName || "",
      description: camp.description || "",
    });

    setOpen(true);
  };

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save updated camp
  const handleSaveUpdate = async (event) => {
    event.preventDefault();

    if (!selectedCamp) return;

    setUpdating(true);

    try {
      const updatedCamp = {
        ...formData,
        campFees: Number(formData.campFees),
        dateTime: formData.dateTime
          ? new Date(formData.dateTime).toISOString()
          : "",
      };

      // Requires a matching PATCH route in your backend.
      await axiosSecure.patch(
        `/camp-details/${selectedCamp._id}`,
        updatedCamp
      );

      setCamps((previousCamps) =>
        previousCamps.map((camp) =>
          camp._id === selectedCamp._id
            ? { ...camp, ...updatedCamp }
            : camp
        )
      );

      setOpen(false);
      setSelectedCamp(null);

      await Swal.fire({
        title: "Updated!",
        text: "Camp details updated successfully.",
        icon: "success",
      });
    } catch (error) {
      console.error("Failed to update camp:", error);

      await Swal.fire({
        title: "Error",
        text:
          error.response?.data?.message ||
          "Could not update the camp. Please check your backend route.",
        icon: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  // Delete camp
  const handleDelete = async (camp) => {
    const result = await Swal.fire({
      title: "Delete this camp?",
      text: `Are you sure you want to delete ${camp.campName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await axiosSecure.delete(`/camp-details/${camp._id}`);

      setCamps((previousCamps) =>
        previousCamps.filter((item) => item._id !== camp._id)
      );

      await Swal.fire({
        title: "Deleted!",
        text: "The camp has been deleted.",
        icon: "success",
      });
    } catch (error) {
      console.error("Failed to delete camp:", error);

      await Swal.fire({
        title: "Error",
        text: "Could not delete the camp. Please try again.",
        icon: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <p className="text-muted-foreground">
          Loading camps...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Manage Camps
          </h1>
          <p className="text-sm text-muted-foreground">
            View, edit, and manage your medical camps.
          </p>
        </div>

        <Button asChild>
          <Link to="/dashboard/add-a-camp">
            <Plus className="mr-1 h-4 w-4" />
            Add Camp
          </Link>
        </Button>
      </div>

      {/* Camps table */}
      {camps.length === 0 ? (
        <div className="flex min-h-40 items-center justify-center rounded-lg border">
          <p className="text-muted-foreground">No camps found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Camp</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead className="text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {camps.map((camp) => (
                <TableRow key={camp._id}>
                  <TableCell>
                    <div className="flex min-w-48 items-center gap-3">
                      {camp.image ? (
                        <img
                          src={camp.image}
                          alt={camp.campName || "Medical camp"}
                          className="h-12 w-12 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted text-xs">
                          No image
                        </div>
                      )}

                      <span className="font-medium">
                        {camp.campName || "Untitled camp"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    {camp.location || "Not specified"}
                  </TableCell>

                  <TableCell className="min-w-40">
                    {camp.dateTime
                      ? new Date(camp.dateTime).toLocaleString()
                      : "Not specified"}
                  </TableCell>

                  <TableCell className="whitespace-nowrap">
                    ৳{camp.campFees ?? 0}
                  </TableCell>

                  <TableCell>
                    {camp.participantCount ?? 0}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleUpdate(camp)}
                        aria-label={`Edit ${camp.campName}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDelete(camp)}
                        aria-label={`Delete ${camp.campName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Edit camp modal */}
      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!updating) setOpen(isOpen);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Camp</DialogTitle>
            <DialogDescription>
              Update the camp details and save your changes.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSaveUpdate}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="campName">Camp Name</Label>
              <Input
                id="campName"
                name="campName"
                value={formData.campName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                name="image"
                type="url"
                value={formData.image}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateTime">Date & Time</Label>
              <Input
                id="dateTime"
                name="dateTime"
                type="datetime-local"
                value={formData.dateTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="campFees">Camp Fee (৳)</Label>
              <Input
                id="campFees"
                name="campFees"
                type="number"
                min="0"
                value={formData.campFees}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="healthcareProfessionalName">
                Healthcare Professional
              </Label>
              <Input
                id="healthcareProfessionalName"
                name="healthcareProfessionalName"
                value={formData.healthcareProfessionalName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={updating}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={updating}>
                {updating ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
