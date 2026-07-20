// ------- DOM refs
const selectors = {
   input: document.getElementById("blogUrl"),
   button: document.getElementById("findBtn"),
   results: document.getElementById("results"),
};

// ------- UI helpers
function showResults() {
   selectors.results.style.display = "flex";
}
function hideResults() {
   selectors.results.style.display = "none";
   selectors.results.innerHTML = "";
}
function showSkeleton() {
   showResults();
   selectors.results.innerHTML = `<div class="skeleton text"></div><div class="skeleton text"></div><div class="skeleton text"></div>`;
   selectors.button.disabled = true;
}
function resetButton() {
   selectors.button.disabled = false;
   selectors.button.textContent = "Find Blog ID";
}

// ------- util
function validateUrl(input) {
   try {
      const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
      return url.href;
   } catch {
      return false;
   }
}

// ------- core
function findBlogspotID() {

   hideResults();
   resetButton();

   const rawInput = selectors.input.value.trim();

   if (!rawInput) {
      selectors.results.innerHTML = `<div class="result-card"><div class="result-title">Error</div><div class="result-value">Please enter a blog URL.</div></div>`;
      showResults();
      return;
   }

   // Clean validated URL
   const blogUrl = validateUrl(rawInput);
   if (!blogUrl) {
      selectors.results.innerHTML = `<div class="result-card"><div class="result-title">Invalid URL</div><div class="result-value">Enter a valid URL like example.com or blogspot.com.</div></div>`;
      showResults();
      return;
   }

   // Remove trailing slash only once (clean)
   const cleanUrl = blogUrl.replace(/\/$/, "");

   // Show loading skeleton
   showSkeleton();

   // JSONP Feed (works for custom domains too)
   const feedUrl = cleanUrl + "/feeds/posts/default?alt=json-in-script&callback=showData";

   // Remove old JSONP scripts
   document.querySelectorAll("script[data-blogscript]").forEach(el => el.remove());

   const script = document.createElement("script");
   script.src = feedUrl;
   script.setAttribute("data-blogscript", "true");

   script.onerror = () => {
      selectors.results.innerHTML = `<div class="result-card"><div class="result-title">Error</div><div class="result-value">This site does not appear to be a Blogger blog.</div></div>`;
      resetButton();
      showResults();
   };

   document.body.appendChild(script);
}

// ------- JSONP callback
window.showData = function (json) {
   resetButton();
   if (!json || !json.feed) {
      selectors.results.innerHTML = `<div class="result-card"><div class="result-title">No Feed Found</div><div class="result-value">This site may not be a Blogger blog or the feed is disabled.</div></div>`;
      showResults();
      return;
   }

   const blogId = json.feed.id?.$t?.replace("tag:blogger.com,1999:blog-", "") || "N/A";
   const blogTitle = json.feed.title?.$t || "N/A";
   const blogLink = json.feed.link?.find(l => l.rel === "alternate")?.href || "N/A";

   selectors.results.innerHTML = `<div class="result-card"><div class="result-title">Blog ID</div><div class="result-value">${blogId}</div></div><div class="result-card"><div class="result-title">Blog Title</div><div class="result-value">${blogTitle}</div></div><div class="result-card"><div class="result-title">Blog URL</div><div class="result-value">${blogLink}</div></div>`;
   showResults();
};

// ------- events
selectors.button.addEventListener("click", findBlogspotID);
selectors.input.addEventListener("keydown", (e) => {
   if (e.key === "Enter") findBlogspotID();
});