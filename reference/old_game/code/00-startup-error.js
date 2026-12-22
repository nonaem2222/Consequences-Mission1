window.addEventListener("error", function(e) {
  var box = document.getElementById("intro");
  if (box && !document.getElementById("startupError")) {
    var msg = document.createElement("p"); msg.id = "startupError";
    msg.style.cssText = "color:#ffb3a7;font:16px monospace;margin-top:14px;white-space:pre-wrap";
    msg.textContent = "Game startup error: " + (e.message || "A script failed to load") + (e.filename ? "\\n" + e.filename.split("/").pop() + ":" + e.lineno : "");
    var card = box.querySelector(".card"); if (card) card.appendChild(msg);
  }
});
