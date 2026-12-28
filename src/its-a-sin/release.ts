import "./flight";

const services = {
  soundcloud: "https://soundcloud.com/merci-lille/its-a-sin-remix",
  youtube: "https://youtu.be/9oVdfKGRqLo",
};
const files = {
  original: {
    wav: "https://api.mercilille.com/downloads/its-a-sin/original.wav",
    mp3: "https://api.mercilille.com/downloads/its-a-sin/original.mp3",
  },
  extended: {
    wav: "https://api.mercilille.com/downloads/its-a-sin/extended.wav",
    mp3: "https://api.mercilille.com/downloads/its-a-sin/extended.mp3",
  },
};

function track(event: string, data?: Record<string, string>) {
  (
    window as Window & {
      umami?: { track: (name: string, payload?: Record<string, string>) => void };
    }
  ).umami?.track(event, data);
}

const dialog = document.querySelector<HTMLDialogElement>("#downloads")!;
const notice = document.querySelector<HTMLElement>("#notice")!;
const selection = document.querySelector<HTMLElement>("#selection")!;
const permalink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href;
let timer = 0;

function message(text: string) {
  window.clearTimeout(timer);
  const target = dialog.open ? selection : notice;
  target.textContent = text;
  timer = window.setTimeout(() => (target.textContent = ""), 2300);
}

document.querySelector("#copy")!.addEventListener("click", async () => {
  track("its-a-sin-copy-link");
  try {
    await navigator.clipboard.writeText(permalink);
    message("Link copied");
  } catch {
    message(permalink);
  }
});

document.querySelector("#open")!.addEventListener("click", () => {
  track("its-a-sin-open-download");
  notice.textContent = "";
  dialog.showModal();
});
dialog.querySelector("#close")!.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => (selection.textContent = ""));

function destination(
  link: HTMLAnchorElement,
  url: string,
  preview: string,
  eventName: string,
  eventData?: Record<string, string>
) {
  if (url) {
    link.href = url;
    link.setAttribute("rel", "noopener");
    link.onclick = () => {
      track(eventName, eventData);
    };
  } else {
    link.onclick = (event) => {
      event.preventDefault();
      track(eventName, eventData);
      message("Preview · " + preview);
    };
  }
}

for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-link]")) {
  const name = link.dataset.link as keyof typeof services;
  if (services[name]) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  destination(
    link,
    services[name],
    name === "soundcloud" ? "SoundCloud" : "YouTube",
    "its-a-sin-" + name
  );
}

function updateFiles() {
  selection.textContent = "";
  const mix = dialog.querySelector<HTMLInputElement>("input:checked")!.value as keyof typeof files;
  const title = mix === "original" ? "Original Mix" : "Extended Mix";
  for (const link of dialog.querySelectorAll<HTMLAnchorElement>("[data-format]")) {
    const format = link.dataset.format as keyof typeof files.original;
    const label = title + " · " + format.toUpperCase();
    link.setAttribute("aria-label", "Download " + label);
    link.toggleAttribute("download", Boolean(files[mix][format]));
    destination(
      link,
      files[mix][format],
      label,
      "its-a-sin-download-" + mix + "-" + format,
      { mix, format }
    );
  }
}
dialog.addEventListener("change", updateFiles);
updateFiles();

function openFromHash() {
  if (location.hash === "#download" && !dialog.open) {
    notice.textContent = "";
    dialog.showModal();
  }
}
window.addEventListener("hashchange", openFromHash);
openFromHash();
