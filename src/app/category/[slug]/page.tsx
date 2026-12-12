import { redirect } from "next/navigation";

// Xevora sells a single product, so every category link goes to the shop list.
export default function CategoryPage() {
  redirect("/all");
}
