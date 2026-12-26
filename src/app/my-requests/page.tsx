import { redirect } from "next/navigation";

export default function MyRequestsRedirect() {
  redirect("/dashboard/my-donation-requests");
}
