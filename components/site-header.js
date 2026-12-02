// Shared header for every page.
//
// Browsers have no built-in "include" directive, so the conventional
// backend-free approach is the <template> element plus a custom element:
// https://developer.mozilla.org/en-US/docs/Web/API/Web_components
//
// The template is rendered into the light DOM (not a shadow root) so the
// global styles in style.css continue to apply to the header markup.


function fullYearsSince(date) {
  const start = new Date(date);
  const today = new Date();

  let years = today.getFullYear() - start.getFullYear();
  const anniversaryThisYear = new Date(
    today.getFullYear(),
    start.getMonth(),
    start.getDate()
  );

  if (today < anniversaryThisYear) years--;
  return years;
}

const template = document.createElement("template");

template.innerHTML = `
    <header>
        <div class="title">
            <h2>Ewan Green&ThickSpace;</h2>
            <p>
                (<small>IPA:</small>
                <a class="ipa" href="/resource/ewan.opus" title="Play pronunciation"
                    >/jˈuɪn/</a
                >; <small>he/him; ${ fullYearsSince("2005-07-30").toString() } y/o</small>)
            </p>
            <audio class="ipa-audio" src="/resource/ewan.opus" preload="auto" hidden></audio>
        </div>
        <div class="links">
            <a href="https://github.com/ewancg">GitHub</a>
        </div>
    </header>
    <header class="nav">
      <div class="links">
          <a href="/">Summary</a>
          &ThickSpace;•&ThickSpace;
          <a href="/about-me">About me</a>
          &ThickSpace;•&ThickSpace;
          <a href="/auth">Account</a>
          &ThickSpace;•&ThickSpace;
          <a href="https://blog.ewan.green">Blog</a>
          &ThickSpace;•&ThickSpace;
          <a href="https://code.ewan.green">Code</a>
          &ThickSpace;•&ThickSpace;
          <a href="https://build.ewan.green">Builds</a>
      </div>
    </header>
`;

// Treat "/about-me", "/about-me/" and "/about-me/index.html" as the same page.
function normalizePath(pathname) {
    return pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
}

class SiteHeader extends HTMLElement {
    #rendered = false;

    connectedCallback() {
        if (!this.#rendered) {
            this.#rendered = true;
            this.replaceChildren(template.content.cloneNode(true));
            this.#wirePronunciation();
        }
        this.#highlightCurrentPage();
    }

    // Play the name clip inline; without JS the link still opens the file.
    #wirePronunciation() {
        const link = this.querySelector("a.ipa");
        const audio = this.querySelector("audio.ipa-audio");

        if (!link || !audio) return;

        link.addEventListener("click", (event) => {
            // Keep normal link behaviour for modified clicks (new tab, etc.).
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            event.preventDefault();
            audio.currentTime = 0;
            audio.play().catch(() => {
                window.location.assign(link.href);
            });
        });
    }

    #highlightCurrentPage() {
        const current = normalizePath(location.pathname);

        for (const link of this.querySelectorAll("header.nav a")) {
            if (normalizePath(link.pathname) === current) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        }
    }
}

customElements.define("site-header", SiteHeader);
