import { ComplaintStatus } from "../constants/status";

export interface Complaint {
  id: string;
  title: string;
  description: string;
  status: ComplaintStatus;
  userId: string;
  createdAt: string;
}
