
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, LayoutGrid, Columns2 } from "lucide-react";
import CampCards from "@/components/pages/CampCards/CampCards";
import useAxios from "../../hooks/useAxios";

const AvailableCamps = () => {
  const axios = useAxios();

  const [searchText, setSearchText] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [selectedCamp, setSelectedCamp] = useState(null);

  const [sortBy, setSortBy] = useState("mostRegistered");
  const [twoColumns, setTwoColumns] = useState(false);

  const {
    data: camps = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["available-camps"],
    queryFn: async () => {
      const res = await axios.get("/camp-details");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  // Convert camp date to YYYY-MM-DD
  const getCampDate = (value) => {
    if (!value) return "";

    const text = String(value);
    const isoMatch = text.match(/^(\d{4}-\d{2}-\d{2})/);

    if (isoMatch) return isoMatch[1];

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Filter camps by keyword and date
  const filteredCamps = camps.filter((camp) => {
    const keyword = searchText.trim().toLowerCase();

    const matchesKeyword =
      !keyword ||
      String(camp.campName ?? "").toLowerCase().includes(keyword) ||
      String(camp.location ?? "").toLowerCase().includes(keyword) ||
      String(camp.healthcareProfessionalName ?? "")
        .toLowerCase()
        .includes(keyword) ||
      String(camp.description ?? "").toLowerCase().includes(keyword);

    const matchesDate =
      !searchDate || getCampDate(camp.dateTime) === searchDate;

    return matchesKeyword && matchesDate;
  });

  // Sort filtered camps
  const sortedCamps = [...filteredCamps].sort((a, b) => {
    if (sortBy === "mostRegistered") {
      return (
        Number(b.participantCount ?? 0) -
        Number(a.participantCount ?? 0)
      );
    }

    if (sortBy === "feesLow") {
      return Number(a.campFees ?? 0) - Number(b.campFees ?? 0);
    }

    if (sortBy === "feesHigh") {
      return Number(b.campFees ?? 0) - Number(a.campFees ?? 0);
    }

    if (sortBy === "alphabetical") {
      return String(a.campName ?? "").localeCompare(
        String(b.campName ?? "")
      );
    }

    return 0;
  });

  // Display selected camp or all filtered and sorted camps
  const displayedCamps = selectedCamp
    ? [selectedCamp]
    : sortedCamps;

  const handleClear = () => {
    setSearchText("");
    setSearchDate("");
    setSelectedCamp(null);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-500">Failed to load camps.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {error?.message}
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      {/* Heading */}
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold">
          Available Medical Camps
        </h2>

        <p className="mt-2 text-muted-foreground">
          Explore upcoming medical camps and join the ones that interest you.
        </p>
      </div>

      {/* Search */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mx-auto mb-3 flex max-w-4xl flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <input
            type="text"
            placeholder="Search camp, location, or professional..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setSelectedCamp(null);
            }}
            className="input input-bordered w-full pl-10"
          />
        </div>

        <input
          type="date"
          aria-label="Filter by camp date"
          value={searchDate}
          onChange={(e) => {
            setSearchDate(e.target.value);
            setSelectedCamp(null);
          }}
          className="input input-bordered w-full sm:w-auto"
        />

        <button type="submit" className="btn btn-primary">
          Search
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="btn btn-outline"
        >
          <X size={16} />
          Clear
        </button>
      </form>

      {/* Search Suggestions */}
      {searchText.trim() && !selectedCamp && (
        <div className="relative z-10 mx-auto mb-6 max-h-64 max-w-4xl overflow-y-auto rounded-lg border bg-background p-2 shadow-md">
          {filteredCamps.length === 0 ? (
            <p className="p-3 text-sm text-red-500">
              No matching camps found.
            </p>
          ) : (
            filteredCamps.map((camp) => (
              <button
                key={camp._id}
                type="button"
                onClick={() => {
                  setSelectedCamp(camp);
                  setSearchText(camp.campName || "");
                }}
                className="block w-full rounded-md p-3 text-left hover:bg-muted"
              >
                <p className="font-semibold">{camp.campName}</p>
                <p className="text-sm text-muted-foreground">
                  {camp.location || "Location not specified"}
                  {" · "}
                  {camp.healthcareProfessionalName ||
                    "Professional not specified"}
                </p>
              </button>
            ))
          )}
        </div>
      )}

      {/* Sorting and Layout Controls */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">
          Showing {displayedCamps.length} of {camps.length} camps
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="sort-camps" className="text-sm font-medium">
            Sort by:
          </label>

          <select
            id="sort-camps"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="select select-bordered"
          >
            <option value="mostRegistered">Most Registered</option>
            <option value="feesLow">Camp Fees: Low to High</option>
            <option value="feesHigh">Camp Fees: High to Low</option>
            <option value="alphabetical">Camp Name: A–Z</option>
          </select>

          <button
            type="button"
            onClick={() => setTwoColumns((previous) => !previous)}
            className="btn btn-outline"
            aria-label={
              twoColumns
                ? "Switch to three-column layout"
                : "Switch to two-column layout"
            }
            title={
              twoColumns
                ? "Switch to three columns"
                : "Switch to two columns"
            }
          >
            {twoColumns ? (
              <LayoutGrid size={18} />
            ) : (
              <Columns2 size={18} />
            )}
            {twoColumns ? "3 Columns" : "2 Columns"}
          </button>
        </div>
      </div>

      {/* Camp Cards */}
      {camps.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-medium">
            No camps are currently available.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Please check again later.
          </p>
        </div>
      ) : displayedCamps.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-medium">
            No camps match your search.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try another keyword or date.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
            twoColumns ? "lg:grid-cols-2" : "lg:grid-cols-3"
          }`}
        >
          {displayedCamps.map((camp) => (
            <CampCards key={camp._id} camp={camp} />
          ))}
        </div>
      )}
    </section>
  );
};

export default AvailableCamps;
