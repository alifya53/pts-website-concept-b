// Menus
const menu = document.querySelector(".bg");
document.addEventListener("click", (e) => {
  if (menu?.open && !menu.contains(e.target)) menu.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (menu?.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
  document.querySelectorAll(".ni").forEach((n) => n.classList.add("shut"));
});
document.querySelectorAll(".ni").forEach((n) => {
  n.addEventListener("mouseenter", () => n.classList.remove("shut"));
  n.addEventListener("focusin", (e) => {
    if (!n.contains(e.relatedTarget)) n.classList.remove("shut");
  });
  // On a touch screen wide enough for the full menu, the first tap opens it and the second follows the link.
  const a = n.querySelector(":scope > a");
  if (!n.querySelector(".dd, .mg")) return;
  let touch = false;
  a.addEventListener("pointerdown", (e) => {
    touch = e.pointerType === "touch";
  });
  a.addEventListener("click", (e) => {
    if (!touch || n.classList.contains("open")) return;
    e.preventDefault();
    document.querySelectorAll(".ni.open").forEach((o) => o.classList.remove("open"));
    n.classList.remove("shut");
    n.classList.add("open");
  });
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".ni")) document.querySelectorAll(".ni.open").forEach((o) => o.classList.remove("open"));
});
document.querySelectorAll(".mm details").forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open)
      document.querySelectorAll(".mm details[open]").forEach((o) => {
        if (o !== d) o.open = false;
      });
  }),
);

// Solution explorer: hover or keyboard focus selects a solution
document.querySelectorAll(".ex").forEach((ex) => {
  const items = [...ex.querySelectorAll("li")],
    pics = [...ex.querySelectorAll(".st img")],
    go = ex.querySelector(".exb");
  const pick = (n) => {
    items.forEach((x, i) => x.classList.toggle("on", i === n));
    pics.forEach((x, i) => x.classList.toggle("on", i === n));
    const a = items[n].querySelector("a");
    go.href = a.getAttribute("href");
    go.setAttribute("aria-label", "Explore solution: " + a.querySelector("h3").textContent);
  };
  ex.classList.add("js");
  pics.forEach((p) => {
    p.loading = "eager";
  });
  items.forEach((x, i) => ["mouseenter", "focusin"].forEach((t) => x.addEventListener(t, () => pick(i))));
  pick(0);
});

// Forms
const PERSONAL =
  /@(gmail|googlemail|yahoo|ymail|outlook|hotmail|live|msn|icloud|me|aol|proton|protonmail|mail|gmx|zoho|yandex|fastmail)\.(com|net|me|co\.uk|co\.in)$/i;

// Returns the message for a field that is not valid, or an empty string.
const problem = (field) => {
  if (field.type === "checkbox") return field.checked ? "" : "Please tick this box to continue.";
  const value = field.value.trim();
  if (field.required && !value) {
    if (field.tagName === "SELECT") return "Please choose one.";
    return field.type === "file" ? "Please attach your CV." : "Please fill this in.";
  }
  if (field.type === "email" && value) {
    if (!field.checkValidity() || !/@.+\../.test(value)) return "Enter an email address like name@company.com.";
    if ("company" in field.dataset && PERSONAL.test(value)) return "Please use your company email address. Personal addresses are not accepted.";
  }
  if (field.type === "tel" && value && !/^\+?[\d\s().-]{7,20}$/.test(value)) return "Enter a phone number like +92 51 4950 907.";
  if (field.type === "number" && value && !(Number(value) >= Number(field.min || 0) && Number.isInteger(Number(value))))
    return "Enter " + field.min + " or more.";
  if (field.type === "file" && field.files[0]) {
    const file = field.files[0];
    if (file.size > 5 * 1024 * 1024 || !/\.(pdf|docx?)$/i.test(file.name)) return "Attach a PDF or Word file of up to 5 MB.";
  }
  return "";
};

const clearError = (field) => {
  document.getElementById(field.id + "-err")?.remove();
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
};

const showError = (field, text) => {
  const p = document.createElement("p");
  p.className = "err";
  p.id = field.id + "-err";
  p.textContent = text;
  if (field.tagName === "FIELDSET") field.append(p);
  else if (field.type === "checkbox") field.closest("div").append(p);
  else field.after(p);
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", p.id);
};

document.querySelectorAll(".fw").forEach((box) => {
  const form = box.querySelector("form"),
    done = box.querySelector(".done"),
    button = form.querySelector("[type=submit]");
  const label = button.textContent;

  // Questions that depend on another answer, such as the academic level of students
  const depend = [...form.querySelectorAll("[data-show]")];
  const arrange = () =>
    depend.forEach((part) => {
      const [name, answers] = part.dataset.show.split(":");
      const on = answers.split("|").includes(form.elements[name].value);
      part.hidden = !on;
      part.querySelectorAll("input, select").forEach((f) => {
        f.disabled = !on;
        if (!on) clearError(f);
      });
    });
  form.addEventListener("change", arrange);
  form.addEventListener("reset", () => setTimeout(arrange));
  arrange();
  const group = form.querySelector("fieldset[data-required]");
  const fields = [...form.querySelectorAll("input, select, textarea")].filter(
    (f) => (f.type !== "checkbox" || f.required) && f.type !== "hidden" && f.name !== "website",
  );

  const check = (field) => {
    clearError(field);
    if (field.disabled) return true;
    const text = field === group ? (group.querySelector(":checked") ? "" : "Please choose at least one.") : problem(field);
    if (text) showError(field, text);
    return !text;
  };
  // Once a field has an error, check it again as soon as it changes.
  form.addEventListener("input", (e) => {
    const field = e.target.closest("fieldset") || e.target;
    if (field.hasAttribute("aria-invalid")) check(field);
  });

  const finish = (staging) => {
    form.reset();
    form.hidden = true;
    done.querySelector(".snd").hidden = !staging;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: "center" });
  };
  done.querySelector("button").addEventListener("click", () => {
    done.hidden = true;
    form.hidden = false;
    form.querySelector("input").focus();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.querySelector(".msg")?.remove();
    const wrong = [...(group ? [group] : []), ...fields].filter((f) => !check(f));
    if (wrong.length) {
      (wrong[0] === group ? group.querySelector("input") : wrong[0]).focus();
      return;
    }
    if (form.elements.website.value) return; // filled in only by spam robots
    const endpoint = form.getAttribute("action");
    if (!endpoint) {
      finish(true);
      return;
    }
    const data = new FormData(form);
    data.delete("website");
    data.append("form", form.dataset.kind);
    data.append("page", location.pathname);
    button.disabled = true;
    button.textContent = "Sending…";
    try {
      const reply = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (reply.status === 400 || reply.status === 429) throw new Error((await reply.json()).message);
      if (!reply.ok) throw new Error();
      finish(false);
    } catch (problem) {
      const m = document.createElement("p");
      m.className = "msg bad";
      m.setAttribute("role", "alert");
      const why =
        problem instanceof TypeError || !problem.message
          ? "We could not send this just now. Your answers are still here. Please try again"
          : problem.message + " You can change your answers and send again";
      m.textContent = why + ", or ";
      const other = document.createElement("a");
      other.href = form.dataset.fallback || "mailto:" + form.dataset.mail;
      other.textContent = form.dataset.fallback ? "use our registration form on Google" : "email " + form.dataset.mail;
      m.append(other, ".");
      form.append(m);
      m.scrollIntoView({ block: "nearest" });
    }
    button.disabled = false;
    button.textContent = label;
  });
});

// Links can choose an answer: contact-us.html?type=Training, hybrid-modelling-workshop.html?request=workshop
const query = new URLSearchParams(location.search);
const choose = (params) => {
  const type = document.querySelector(".fm [name=type]");
  if (type && [...type.options].some((o) => o.value === params.get("type"))) type.value = params.get("type");
  const area = document.querySelector('.fm[data-kind="enquiry"] [name=area]');
  if (area && [...area.options].some((o) => o.value === params.get("area"))) area.value = params.get("area");
  const message = document.querySelector('.fm[data-kind="enquiry"] [name=message]');
  if (message && params.get("industry") && !message.value) message.value = "Industry: " + params.get("industry").slice(0, 60) + "\n";
  const boxes = document.querySelectorAll(".fm [data-key]");
  if ([...boxes].some((b) => b.dataset.key === params.get("request")))
    boxes.forEach((b) => {
      b.checked = b.dataset.key === params.get("request");
    });
};
choose(query);
document.querySelectorAll('a[href*="?request="]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const url = new URL(a.href);
    if (url.pathname !== location.pathname || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const box = document.querySelector(".reg .fw");
    if (!box.querySelector(".done").hidden) box.querySelector(".done button").click();
    choose(url.searchParams);
    document.getElementById("register").scrollIntoView();
    box.querySelector("input").focus({ preventScroll: true });
  }),
);

// Copyright year: 2027 at launch, then the current year
document.querySelectorAll(".yr").forEach((y) => {
  y.textContent = Math.max(2027, new Date().getFullYear());
});

// Certificates: open larger in place; without JavaScript the link opens the image
document.querySelectorAll("[data-zoom]").forEach((a) =>
  a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const box = document.createElement("dialog"),
      shut = document.createElement("button"),
      pic = document.createElement("img");
    box.className = "zoom";
    shut.className = "btn";
    shut.type = "button";
    shut.textContent = "Close";
    pic.src = a.href;
    pic.alt = a.dataset.zoom || a.querySelector("img").alt;
    box.append(shut, pic);
    document.body.append(box);
    shut.addEventListener("click", () => box.close());
    box.addEventListener("click", (x) => x.target === box && box.close());
    box.addEventListener("close", () => {
      box.remove();
      a.focus();
    });
    box.showModal();
  }),
);

// Videos load only when the visitor presses Play
document.querySelectorAll("[data-video]").forEach((b) =>
  b.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.className = "vp";
    f.src = b.dataset.video;
    f.title = b.textContent.replace("Play video: ", "");
    f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    b.replaceWith(f);
    f.focus();
  }),
);

// Cookie choice. Optional tools load only after a yes, and stop after a no.
{
  const bar = document.querySelector(".pts-ck"),
    set = document.querySelector(".ckd");
  if (bar) {
    const KEY = "pts-cookies",
      id = bar.dataset.ga,
      tick = set.querySelector("input");
    let choice = null,
      running = false;
    try {
      choice = localStorage.getItem(KEY);
    } catch {}
    const load = () => {
      if (!id || running) return;
      running = true;
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        dataLayer.push(arguments);
      };
      gtag("js", new Date());
      gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + location.pathname });
      document.head.append(s);
    };
    const decide = (value) => {
      choice = value;
      try {
        localStorage.setItem(KEY, value);
      } catch {}
      bar.hidden = true;
      if (set.open) set.close();
      if (value === "yes") return load();
      // Withdrawn: remove the analytics cookies, and reload if analytics was running.
      const had = document.cookie
        .split("; ")
        .map((c) => c.split("=")[0])
        .filter((n) => /^_ga/.test(n));
      const parts = location.hostname.split(".");
      if (running && id) window["ga-disable-" + id] = true;
      had.forEach((n) =>
        ["", ...parts.map((_, i) => "; domain=." + parts.slice(i).join("."))].forEach((d) => {
          document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
        }),
      );
      if (running) location.reload();
    };
    const open = () => {
      tick.checked = choice === "yes";
      set.showModal();
    };
    document.querySelectorAll("[data-ck]").forEach((b) =>
      b.addEventListener("click", () => {
        const a = b.dataset.ck;
        if (a === "open") open();
        else decide(a === "save" ? (tick.checked ? "yes" : "no") : a);
      }),
    );
    set.addEventListener("click", (e) => e.target === set && set.close());
    document.querySelectorAll("[data-cookies]").forEach((a) => {
      a.hidden = false;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        open();
      });
    });
    if (choice === "yes") load();
    else if (choice !== "no") bar.hidden = false;
  }
}
