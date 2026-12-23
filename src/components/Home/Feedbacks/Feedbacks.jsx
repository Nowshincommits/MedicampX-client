import { useQuery } from "@tanstack/react-query";
import { Star, MessageSquare } from "lucide-react";
import useAxios from "../../../hooks/useAxios";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Feedbacks = () => {
  const axios = useAxios();

  const {
    data: feedbacks = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["feedbacks"],
    queryFn: async () => {
      const res = await axios.get("/feedbacks");
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (isError) {
    return (
      <p className="py-10 text-center text-red-500">
        Failed to load feedbacks. Please try again later.
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-blue-900 md:text-4xl">
          Participant Feedback
        </h1>
        <p className="mt-3 text-muted-foreground">
          Read about participants' experiences at our medical camps.
        </p>
      </div>

      {feedbacks.length === 0 ? (
        <div className="py-12 text-center">
          <MessageSquare className="mx-auto mb-4 size-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No feedback yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Participant reviews will appear here after they submit feedback.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {feedbacks.map((feedback) => (
            <Card
              key={feedback._id}
              size="sm"
              className="flex h-full w-full flex-col transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <CardTitle className="text-lg bg-accent px-2 py-1 text-accent-foreground">
                  {feedback.participantName || "Participant"}
                </CardTitle>
                <CardDescription>
                  {feedback.campName || "Medical Camp"}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <div
                  className="mb-4 flex gap-1"
                  aria-label={`Rating: ${feedback.rating} out of 5`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`size-5 ${
                        star <= Number(feedback.rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-foreground">
                  {feedback.comment || "No written comment provided."}
                </p>
              </CardContent>

              <CardFooter className="border-t pt-4">
                <p className="text-xs text-muted-foreground">
                  {feedback.createdAt
                    ? new Date(feedback.createdAt).toLocaleDateString()
                    : "Recently submitted"}
                </p>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
};

export default Feedbacks;