import { Stethoscope, Users, CalendarDays, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import useAxiosSecure from "@/hooks/useAxiosSecure";
import { Link } from "react-router";

const PopularCamps = () => {
  const axiosSecure = useAxiosSecure();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [camps, setCamps] = useState([]);

  useEffect(() => {
    axiosSecure
      .get("/popular-camps")
      .then((res) => {
        setCamps(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load popular camps.");
        setLoading(false);
      });
  }, [axiosSecure]);

  return (
    <div className="my-10 px-4">
      <div className="mb-3 flex justify-center">
        <span className="rounded-full bg-teal-100 p-3 text-teal-700">
          <Stethoscope size={28} />
        </span>
      </div>

      <h1 className="text-center text-3xl font-bold tracking-tight text-blue-900">
        Popular Camps
      </h1>

      <p className="mx-auto mt-3 mb-8 max-w-2xl text-center text-slate-600">
        Discover our most popular medical camps.
      </p>

      {loading && <p className="py-10 text-center">Loading popular camps...</p>}

      {error && <p className="py-10 text-center text-red-500">{error}</p>}

      {!loading && !error && camps.length === 0 && (
        <div className="py-10 text-center">
          <Users className="mx-auto mb-3 text-slate-400" size={36} />
          <p>No Popular medical camps found.</p>
        </div>
      )}

      {!loading && !error && (
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {camps.map((camp) => (
            <div
              key={camp._id}
              className="overflow-hidden rounded-xl border bg-white shadow-md transition hover:shadow-lg"
            >
              <img
                src={camp.image}
                alt={camp.campName}
                className="h-48 w-full object-cover"
              />

              <div className="space-y-3 p-5">
                <h2 className="text-xl font-bold text-blue-900">
                  {camp.campName}
                </h2>

                <p>
                  <span className="font-semibold">Camp Fees:</span> ৳
                  {camp.campFees}
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays size={18} className="text-teal-700" />
                  {camp.dateTime}
                </p>

                <p className="flex items-center gap-2">
                  <MapPin size={18} className="text-teal-700" />
                  {camp.location}
                </p>

                <p>
                  <span className="font-semibold">
                    Healthcare Professional:
                  </span>{" "}
                  {camp.healthcareProfessionalName}
                </p>

                <div className="flex items-center gap-2 border-t pt-3 font-semibold text-teal-700">
                  <Users size={20} />
                  {camp.participantCount} Participants
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-8 flex justify-center ">
        <Link
          to="/available-camps"
          className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 "
        >
          See All Camps
        </Link>
      </div>
    </div>
  );
};

export default PopularCamps;
