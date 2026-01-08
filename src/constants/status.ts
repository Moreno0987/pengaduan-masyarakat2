export type ComplaintStatus = "pending" | "process" | "resolved" | "rejected";

export const STATUS = {
  PENDING: "pending" as ComplaintStatus,
  PROCESS: "process" as ComplaintStatus,
  RESOLVED: "resolved" as ComplaintStatus,
  REJECTED: "rejected" as ComplaintStatus,
};
