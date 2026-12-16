// The tours only switch previews. They cannot run tools or start support.
document.querySelectorAll("[data-tour]").forEach(function (tour) {
  var controls = tour.querySelector(".tour-controls");
  var buttons = Array.from(tour.querySelectorAll("[data-step]"));
  var panels = Array.from(tour.querySelectorAll("[data-panel]"));
  if (!controls || !buttons.length || !panels.length) return;
  function select(button) {
    buttons.forEach(function (item) {
      item.setAttribute("aria-pressed", String(item === button));
    });
    panels.forEach(function (panel) {
      panel.toggleAttribute("inert", panel.id !== button.getAttribute("aria-controls"));
    });
  }
  buttons.forEach(function (button) {
    button.addEventListener("click", function () { select(button); });
  });
  select(buttons.find(function (item) { return item.getAttribute("aria-pressed") === "true"; }) || buttons[0]);
  tour.classList.add("tour-ready");
  controls.hidden = false;
});

// Keep the screenshot links useful even without dialog support or JavaScript.
var preview = document.getElementById("preview-dialog");
if (preview && typeof preview.showModal === "function") {
  var frame = preview.querySelector(".preview-scroll");
  var zoom = preview.querySelector("[data-zoom]");
  function setZoom(full) {
    frame.classList.toggle("full-size", full);
    zoom.textContent = full ? "Fit to window" : "Full size";
    frame.scrollTo(0, 0);
  }
  document.querySelectorAll(".screen-shot").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      var screenshot = link.querySelector("img").cloneNode();
      screenshot.loading = "eager";
      frame.replaceChildren(screenshot);
      preview.showModal();
      setZoom(false);
    });
  });
  zoom.addEventListener("click", function () {
    setZoom(!frame.classList.contains("full-size"));
  });
  preview.addEventListener("click", function (event) {
    if (event.target === preview) preview.close();
  });
}

// Copy exactly the visible command, even if the release API is unavailable.
document.querySelectorAll("[data-copy]").forEach(function (button) {
  var command = document.getElementById(button.dataset.copy);
  var status = button.parentElement.querySelector('[role="status"]');
  if (!command || !status || !navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener("click", async function () {
    status.hidden = true;
    try {
      await navigator.clipboard.writeText(command.textContent);
      button.textContent = "Copied";
      setTimeout(function () { button.textContent = "Copy"; }, 2000);
    } catch {
      window.getSelection().selectAllChildren(command);
      status.hidden = false;
      status.textContent = "Press Ctrl+C to copy the selected command.";
    }
  });
});

// Release-page links remain usable if JavaScript or the API is unavailable.
fetch("https://api.github.com/repos/mrjeeves/CECSupport/releases/latest")
  .then(function (response) {
    if (!response.ok) throw new Error("Release lookup failed");
    return response.json();
  })
  .then(function (release) {
    var tag = release.tag_name;
    if (!/^v[0-9]+\.[0-9]+\.[0-9]+$/.test(tag) || !Array.isArray(release.assets)) return;
    var prefix = "https://github.com/mrjeeves/CECSupport/releases/download/" + tag + "/";
    var releaseLink = document.querySelector("[data-release]");
    if (releaseLink) {
      releaseLink.href = "https://github.com/mrjeeves/CECSupport/releases/tag/" + tag;
      releaseLink.textContent = "CEC Support " + tag + " on GitHub ↗";
    }
    var assets = release.assets.filter(function (asset) {
      return asset && typeof asset.name === "string" && asset.state === "uploaded" &&
        asset.browser_download_url === prefix + encodeURIComponent(asset.name);
    });
    var setup = assets.find(function (asset) { return asset.name.endsWith("-setup.exe"); });
    if (setup) document.querySelector("[data-windows-download]").href = setup.browser_download_url;

    var linuxCount = 0;
    document.querySelectorAll("[data-linux-package]").forEach(function (link) {
      var suffix = ("_" + tag.slice(1) + "_" + link.dataset.linuxPackage).toLowerCase();
      var matches = assets.filter(function (asset) {
        var name = asset.name.toLowerCase().replace(/^cec[ ._-]support_/, "cec-support_");
        return name === "cec-support" + suffix;
      });
      if (matches.length !== 1 || !/^sha256:[a-f0-9]{64}$/.test(matches[0].digest)) return;
      link.href = matches[0].browser_download_url;
      link.parentElement.hidden = false;
      linuxCount += 1;
    });
    document.querySelector("#linux-downloads").hidden = linuxCount === 0;
    document.querySelector("#linux-download-status").textContent = linuxCount ?
      "Linux downloads in " + tag + "." : "The latest release (" + tag + ") has no Linux packages yet.";
  })
  .catch(function () {});
