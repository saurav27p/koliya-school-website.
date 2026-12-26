import { supabase } from "./supabase.js";

const $ = (id) => document.getElementById(id);
const loginPanel = $("loginPanel");
const dashboard = $("dashboard");
const loginForm = $("loginForm");
const noticeForm = $("noticeForm");
let currentUser = null;

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  $("loginMessage").textContent = "Signing in…";
  const { data, error } = await supabase.auth.signInWithPassword({
    email: $("email").value.trim(),
    password: $("password").value
  });
  if (error) { $("loginMessage").textContent = error.message; return; }
  currentUser = data.user;
  showDashboard();
});

async function restoreSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) { currentUser = data.session.user; showDashboard(); }
}

function showDashboard() {
  loginPanel.classList.add("hidden");
  dashboard.classList.remove("hidden");
  loadNotices();
}

$("signOut").addEventListener("click", async () => {
  await supabase.auth.signOut();
  currentUser = null;
  dashboard.classList.add("hidden");
  loginPanel.classList.remove("hidden");
});

noticeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  const id = $("noticeId").value;
  const published = $("noticeStatus").value === "published";
  const payload = {
    title: $("noticeTitle").value.trim(),
    body: $("noticeBody").value.trim(),
    published,
    published_at: published ? new Date().toISOString() : null,
    created_by: currentUser.id
  };
  $("saveMessage").textContent = "Saving…";
  const result = id
    ? await supabase.from("notices").update(payload).eq("id", id)
    : await supabase.from("notices").insert(payload);
  if (result.error) { $("saveMessage").textContent = result.error.message; return; }
  $("saveMessage").textContent = published ? "Notice published." : "Draft saved.";
  resetForm();
  await loadNotices();
});

async function loadNotices() {
  const list = $("noticeList");
  list.textContent = "Loading…";
  const { data, error } = await supabase.from("notices")
    .select("id,title,body,published,published_at,created_at")
    .order("created_at", { ascending: false });
  list.replaceChildren();
  if (error) { list.textContent = "Could not load notices: " + error.message; return; }
  if (!data.length) { list.textContent = "No notices yet. Create your first notice above."; return; }
  data.forEach((notice) => {
    const row = document.createElement("article"); row.className = "notice-row";
    const title = document.createElement("h3"); title.textContent = notice.title;
    const status = document.createElement("div"); status.className = "status"; status.textContent = notice.published ? "Published" : "Draft";
    const body = document.createElement("p"); body.className = "muted"; body.textContent = notice.body;
    const edit = document.createElement("button"); edit.type = "button"; edit.className = "secondary"; edit.textContent = "Edit";
    edit.addEventListener("click", () => {
      $("noticeId").value = notice.id; $("noticeTitle").value = notice.title; $("noticeBody").value = notice.body;
      $("noticeStatus").value = notice.published ? "published" : "draft";
      $("formTitle").textContent = "Edit notice"; $("cancelEdit").classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "danger"; remove.textContent = "Delete";
    remove.addEventListener("click", async () => {
      if (!window.confirm("Delete this notice permanently?")) return;
      const { error: deleteError } = await supabase.from("notices").delete().eq("id", notice.id);
      if (deleteError) { $("saveMessage").textContent = deleteError.message; return; }
      await loadNotices();
    });
    row.append(title, status, body, edit, remove); list.append(row);
  });
}

function resetForm() {
  noticeForm.reset(); $("noticeId").value = ""; $("formTitle").textContent = "Create a notice"; $("cancelEdit").classList.add("hidden");
}
$("cancelEdit").addEventListener("click", resetForm);
restoreSession();
