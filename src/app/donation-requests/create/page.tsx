import { redirect } from "next/navigation";

export default function CreateDonationRequestRedirect() {
  redirect("/dashboard/create-donation-request");
}
