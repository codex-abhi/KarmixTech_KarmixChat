const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

let selectedUserId = null;
let aiConversationId = null;
let currentMode = "ai";
let pollTimer = null;

const messages = $("#messages");
const input = $("#messageInput");
const typing = $("#typing");

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s ?? "";
  return d.innerHTML;
}

function toast(t) {
  const x = $("#toast");
  if (!x) return;

  x.textContent = t;
  x.classList.add("show");

  clearTimeout(window._toast);

  window._toast = setTimeout(() => {
    x.classList.remove("show");
  }, 2200);
}

function scroll() {
  if (messages) {
    messages.scrollTop = messages.scrollHeight;
  }
}

function msg(role, text, time = "Just now", id = "") {
  const el = document.createElement("article");

  el.className = "msg " + (role === "user" ? "mine" : "theirs");
  el.dataset.text = text.toLowerCase();
  el.dataset.id = id;

  el.innerHTML = `
        ${role !== "user"
      ? '<div class="msg-avatar">🤖</div>'
      : ""
    }

        <div class="msg-wrap">
            <div class="bubble">
                ${esc(text).replace(/\n/g, "<br>")}
            </div>

            <small>${esc(time)}</small>

            ${role !== "user"
      ? '<button class="bookmark" title="Bookmark">☆</button>'
      : ""
    }
        </div>
    `;

  messages.appendChild(el);

  return el;
}

function clearChat() {
  messages.innerHTML = "";

  aiConversationId = null;
  selectedUserId = null;
  currentMode = "ai";

  $("#chatTitle").textContent = "AI Assistant";
  $("#chatStatus").textContent = "● Online";

  toast("New chat started");
}

async function api(url, opt = {}) {
  const r = await fetch(url, opt);

  const t = await r.text();

  let d;

  try {
    d = JSON.parse(t);
  } catch {
    throw new Error(t || "Server error");
  }

  if (!d.success) {
    throw new Error(d.message || "Request failed");
  }

  return d;
}

async function loadUsers() {
  const box = $("#usersList");

  if (!box) return;

  try {
    const d = await api("../backend/api/users.php");

    box.innerHTML = "";

    if (!d.users.length) {
      box.innerHTML =
        '<div class="muted">No other users found.</div>';

      return;
    }

    d.users.forEach(u => {
      const el = document.createElement("button");

      el.className = "user";

      el.innerHTML = `
                <span class="u-avatar">
                    ${esc(u.name.charAt(0).toUpperCase())}
                </span>

                <span>
                    <b>${esc(u.name)}</b>

                    <small class="${u.status === "online" ? "on" : ""}">
                        ● ${esc(u.status)}
                    </small>
                </span>
            `;

      el.onclick = () => openUser(u);

      box.appendChild(el);
    });

  } catch (e) {
    box.innerHTML =
      '<div class="muted">Unable to load users.</div>';

    console.error(e);
  }
}

async function openUser(u) {
  currentMode = "user";

  selectedUserId = Number(u.id);
  aiConversationId = null;

  $("#chatTitle").textContent = u.name;
  $("#chatStatus").textContent = "● " + u.status;

  messages.innerHTML = "";

  try {
    const d = await api(
      "../backend/api/conversation.php?user_id=" +
      selectedUserId
    );

    d.messages.forEach(m => {
      msg(
        Number(m.sender_id) === Number(window.KARMIX_USER.id)
          ? "user"
          : "assistant",
        m.message,
        new Date(m.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        }),
        m.id
      );
    });

    scroll();
    startPolling();

  } catch (e) {
    toast(e.message);
  }
}

async function send() {
  const text = input.value.trim();

  if (!text) return;

  input.value = "";
  input.style.height = "auto";

  msg("user", text);
  scroll();

  typing.classList.add("show");

  try {

    if (currentMode === "user") {

      if (!selectedUserId) {
        throw new Error("Select a user first.");
      }

      await api(
        "../backend/api/conversation.php?user_id=" +
        selectedUserId,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: text
          })
        }
      );

    } else {

      const d = await api(
        "../backend/api/chat.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: text,
            conversation_id: aiConversationId || 0
          })
        }
      );

      aiConversationId = d.conversation_id;

      msg("assistant", d.response);
    }

  } catch (e) {
    toast(e.message);

  } finally {

    typing.classList.remove("show");

    scroll();
  }
}

async function poll() {

  if (
    currentMode !== "user" ||
    !selectedUserId
  ) {
    return;
  }

  try {

    const d = await api(
      "../backend/api/conversation.php?user_id=" +
      selectedUserId
    );

    const ids = new Set(
      [...messages.querySelectorAll(".msg")]
        .map(x => x.dataset.id)
    );

    d.messages.forEach(m => {

      if (!ids.has(String(m.id))) {

        msg(
          Number(m.sender_id) ===
            Number(window.KARMIX_USER.id)
            ? "user"
            : "assistant",

          m.message,

          new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          }),

          m.id
        );
      }
    });

    scroll();

  } catch { }
}

function startPolling() {

  clearInterval(pollTimer);

  pollTimer = setInterval(poll, 2500);
}

function openPanel(name) {

  const p = $("#panel");
  const body = $("#panelBody");

  p.classList.add("show");

  const title =
    name[0].toUpperCase() +
    name.slice(1);

  $("#panelTitle").textContent = title;
  $("#panelLabel").textContent = "KARMIXCHAT";

  if (name === "profile") {

    loadProfile(body);

  } else if (name === "settings") {

    body.innerHTML = `
            <div class="card">
                <b>Appearance</b>
                <p>Switch between dark and light mode.</p>

                <button
                    class="primary"
                    id="panelTheme">
                    Change theme
                </button>
            </div>

            <div class="card">
                <b>Account</b>

                <p>
                    ${esc(window.KARMIX_USER.email)}
                </p>

                <a
                    class="danger"
                    href="../backend/auth/logout.php">
                    Logout
                </a>
            </div>
        `;

  } else if (name === "history") {

    loadHistory(body);

  } else if (name === "bookmarks") {

    loadBookmarks(body);

  } else if (name === "help") {

    body.innerHTML = `
            <div class="card">
                <b>How to use</b>

                <p>
                    Select a user to start a private chat,
                    or use New Chat for the AI assistant.
                </p>
            </div>

            <div class="card">
                <b>Support</b>

                <p>
                    Check the project README for setup
                    and API information.
                </p>
            </div>
        `;
  }

  $("#panelTheme")?.addEventListener(
    "click",
    toggleTheme
  );
}

async function loadProfile(body) {

  try {

    const d = await api(
      "../backend/api/profile.php"
    );

    body.innerHTML = `
            <div class="profile-card">

                <div class="profile-big">
                    ${esc(
      d.user.name
        .charAt(0)
        .toUpperCase()
    )}
                </div>

                <h3>
                    ${esc(d.user.name)}
                </h3>

                <p>
                    ${esc(d.user.email)}
                </p>

                <input
                    id="profileName"
                    value="${esc(d.user.name)}"
                >

                <button
                    class="primary"
                    id="saveProfile">
                    Save changes
                </button>

            </div>
        `;

    $("#saveProfile").onclick = async () => {

      try {

        const n =
          $("#profileName")
            .value
            .trim();

        const x = await api(
          "../backend/api/profile.php",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              name: n
            })
          }
        );

        window.KARMIX_USER.name = x.name;

        $("#sideName").textContent =
          x.name;

        toast("Profile updated");

      } catch (e) {

        toast(e.message);
      }
    };

  } catch (e) {

    toast(e.message);
  }
}

async function loadHistory(body) {

  try {

    const [u, a] = await Promise.all([
      api("../backend/api/history.php"),
      api("../backend/api/ai-history.php")
    ]);

    let html = "";

    if (u.history.length) {

      html +=
        '<h3 class="section-title">User chats</h3>' +

        u.history.map(h => `
                    <button
                        class="list-row"
                        data-user="${h.user_id}">

                        <b>
                            ${esc(h.name)}
                        </b>

                        <span>
                            ${esc(
          h.last_message ||
          "No messages yet"
        )}
                        </span>

                    </button>
                `).join("");
    }

    if (a.history.length) {

      html +=
        '<h3 class="section-title">AI chats</h3>' +

        a.history.map(h => `
                    <button
                        class="list-row"
                        data-ai="${h.id}">

                        <b>
                            🤖 ${esc(h.title)}
                        </b>

                        <span>
                            ${new Date(
          h.updated_at
        ).toLocaleString()}
                        </span>

                    </button>
                `).join("");
    }

    body.innerHTML =
      html ||
      '<div class="muted">No history yet.</div>';

    body.querySelectorAll("[data-user]")
      .forEach(b => {

        b.onclick = () => {

          closePanel();

          const u =
            [
              ...document.querySelectorAll(".user")
            ].find(
              x =>
                x.querySelector("b")
                  ?.textContent ===
                b.querySelector("b")
                  .textContent
            );

          if (u) u.click();
        };
      });

    body.querySelectorAll("[data-ai]")
      .forEach(b => {

        b.onclick = async () => {

          closePanel();

          currentMode = "ai";
          selectedUserId = null;

          aiConversationId =
            Number(b.dataset.ai);

          $("#chatTitle").textContent =
            "AI Assistant";

          $("#chatStatus").textContent =
            "● Online";

          messages.innerHTML = "";

          try {

            const x = await api(
              "../backend/api/ai-conversation.php?id=" +
              aiConversationId
            );

            x.messages.forEach(m => {

              msg(
                m.role === "user"
                  ? "user"
                  : "assistant",

                m.content,

                new Date(
                  m.created_at
                ).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })
              );
            });

            scroll();

          } catch (e) {

            toast(e.message);
          }
        };
      });

  } catch (e) {

    toast(e.message);
  }
}

async function loadBookmarks(body) {

  try {

    const d = await api(
      "../backend/api/bookmarks.php"
    );

    body.innerHTML =
      d.bookmarks.length

        ? d.bookmarks.map(b => `
                    <div class="bookmark-row">

                        <b>
                            ${esc(b.title)}
                        </b>

                        <p>
                            ${esc(b.content)}
                        </p>

                        <button
                            data-del="${b.id}">
                            Delete
                        </button>

                    </div>
                `).join("")

        : `
                    <div class="muted">
                        No bookmarks yet.
                        Use ☆ on AI replies.
                    </div>
                `;

    body.querySelectorAll("[data-del]")
      .forEach(b => {

        b.onclick = async () => {

          await api(
            "../backend/api/bookmarks.php",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body: JSON.stringify({
                action: "delete",
                id: b.dataset.del
              })
            }
          );

          loadBookmarks(body);
        };
      });

  } catch (e) {

    toast(e.message);
  }
}

function closePanel() {

  $("#panel").classList.remove("show");
}

function toggleTheme() {

  document.body.classList.toggle("light");

  localStorage.setItem(
    "karmix_theme",
    document.body.classList.contains("light")
      ? "light"
      : "dark"
  );

  toast(
    document.body.classList.contains("light")
      ? "Light mode"
      : "Dark mode"
  );
}

/* ===== MOBILE MENU ===== */

function setupMobileMenu() {

  const mobileBtn =
    document.getElementById("mobileBtn");

  const sidebar =
    document.getElementById("sidebar");

  const mainArea =
    document.querySelector("main");

  const overlay =
    document.getElementById("overlay");

  if (!mobileBtn || !sidebar) {
    return;
  }

  function openMenu() {

    sidebar.classList.add("open");

    if (overlay) {
      overlay.classList.add("show");
    }

    /* Three-line button hide */
    mobileBtn.style.display = "none";
  }

  function closeMenu() {

    sidebar.classList.remove("open");

    if (overlay) {
      overlay.classList.remove("show");
    }

    /* Three-line button show again */
    mobileBtn.style.display = "";
  }

  mobileBtn.addEventListener("click", e => {

    e.stopPropagation();

    if (sidebar.classList.contains("open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  /* Empty main area click = close */
  if (mainArea) {

    mainArea.addEventListener("click", e => {

      if (!sidebar.classList.contains("open")) {
        return;
      }

      if (e.target.closest("#mobileBtn")) {
        return;
      }

      closeMenu();
    });
  }

  /* Overlay click = close */
  if (overlay) {

    overlay.addEventListener("click", () => {
      closeMenu();
    });
  }

  /* Sidebar ke andar click par close nahi hoga */
  sidebar.addEventListener("click", e => {
    e.stopPropagation();
  });
}

function setup() {

  if (
    localStorage.getItem("karmix_theme") ===
    "light"
  ) {
    document.body.classList.add("light");
  }

  $("#newChat").onclick = clearChat;

  $("#sendBtn").onclick = send;

  input.addEventListener("keydown", e => {

    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();
      send();
    }
  });

  input.addEventListener("input", () => {

    input.style.height = "auto";

    input.style.height =
      Math.min(
        input.scrollHeight,
        120
      ) + "px";
  });

  $("#themeBtn").onclick = toggleTheme;

  $("#settingsQuick").onclick = () =>
    openPanel("settings");

  $("#closePanel").onclick =
    closePanel;

  $("#accountBtn").onclick = () =>
    $("#accountMenu").classList.toggle("show");

  $("#moreBtn").onclick = () =>
    toast("Choose an option from the menu");

  $("#searchBtn").onclick = () =>
    $("#searchBar").classList.toggle("show");

  $("#closeSearch").onclick = () => {

    $("#searchBar").classList.remove("show");

    $("#searchInput").value = "";
  };

  $("#searchInput").oninput = () => {

    const q =
      $("#searchInput")
        .value
        .toLowerCase()
        .trim();

    messages
      .querySelectorAll(".msg")
      .forEach(m => {

        m.style.display =
          !q ||
            m.dataset.text.includes(q)
            ? ""
            : "none";
      });
  };

  /* Mobile menu */
  setupMobileMenu();

  $("#micBtn").onclick = () => {

    if (
      "webkitSpeechRecognition" in window ||
      "SpeechRecognition" in window
    ) {

      const R =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

      const r = new R();

      r.lang = "en-IN";

      r.onresult = e => {

        input.value =
          e.results[0][0]
            .transcript;

        input.dispatchEvent(
          new Event("input")
        );
      };

      r.start();

    } else {

      toast(
        "Voice input is not supported in this browser"
      );
    }
  };

  $$(".nav-item").forEach(n => {

    n.onclick = () => {

      const x = n.dataset.panel;

      if (x === "chat") {

        closePanel();

        currentMode = "ai";
        selectedUserId = null;

        $("#chatTitle").textContent =
          "AI Assistant";

        $("#chatStatus").textContent =
          "● Online";

        return;
      }

      openPanel(x);
    };
  });

  $$("[data-open]").forEach(a => {

    a.onclick = e => {

      e.preventDefault();

      $("#accountMenu")
        .classList
        .remove("show");

      openPanel(
        a.dataset.open
      );
    };
  });

  messages.addEventListener(
    "click",
    async e => {

      if (
        e.target.classList.contains(
          "bookmark"
        )
      ) {

        const wrap =
          e.target.closest(".msg-wrap");

        const content =
          wrap
            .querySelector(".bubble")
            .innerText;

        await api(
          "../backend/api/bookmarks.php",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              title: "AI Reply",
              content
            })
          }
        );

        e.target.textContent = "★";

        toast("Bookmarked");
      }
    }
  );

  loadUsers();
}

document.addEventListener(
  "DOMContentLoaded",
  setup
);