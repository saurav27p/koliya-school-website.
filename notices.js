import { supabase } from "./supabase.js";

const container = document.getElementById("publicNotices");
if (container) loadPublicNotices();

async function loadPublicNotices() {
  const { data, error } = await supabase
    .from("notices")
    .select("id, title, body, published_at, created_at")
    .eq("published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(6);

  container.replaceChildren();
  if (error) {
    showMessage("School notices are temporarily unavailable. Please check again later.");
    console.error("Could not load notices:", error.message);
    return;
  }
  if (!data || data.length === 0) {
    showMessage("There are no published notices at the moment. Please check back soon.");
    return;
  }

  data.forEach((notice) => {
    const card = document.createElement("article");
    card.className = "notice-card";
    const date = document.createElement("div");
    date.className = "notice-date";
    const dateValue = notice.published_at || notice.created_at;
    date.textContent = dateValue ? new Date(dateValue).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "School notice";
    const title = document.createElement("h3");
    title.textContent = notice.title;
    const body = document.createElement("p");
    body.textContent = notice.body;
    card.append(date, title, body);
    container.append(card);
  });
}

function showMessage(message) {
  const p = document.createElement("p");
  p.className = "notice-message";
  p.textContent = message;
  container.append(p);
}
