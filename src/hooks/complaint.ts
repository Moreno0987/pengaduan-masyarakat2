import { useState } from "react";
import { Complaint } from "../types/complaint";
import { STATUS } from "../constants/status";

export function useComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchComplaints = async () => {
    setLoading(true);

    // SIMULASI FETCH
    setTimeout(() => {
      setComplaints([
        {
          id: "1",
          title: "Jalan Rusak",
          description: "Jalan berlubang di depan rumah",
          status: STATUS.PENDING,
          userId: "1",
          createdAt: new Date().toISOString(),
        },
      ]);
      setLoading(false);
    }, 1000);
  };

  return {
    complaints,
    loading,
    fetchComplaints,
  };
}
