import { createElement, useEffect } from "react";
import parse, { attributesToProps, domToReact } from "html-react-parser";
import pageMarkup from "./pageMarkup.js";
import generateOrderReceiptPdf from "./receipt.js";
import legacyBehavior from "./legacyBehavior.js?raw";

const allowedHandlers = new Set([
  "setLanguage",
  "openOrderModal",
  "toggleMobileMenu",
  "closeMobileMenu",
  "selectDetail",
  "updateQty",
  "closeOrderModal",
  "submitOrder",
]);

const localImageByAlt = {
  "बाबा रामदेव जी महाराज की दिव्य प्रतिमा": "/assets/images/image_1.png",
  "प्रतिमा का 360° दिव्य दर्शन रील": "/assets/images/image_1.png",
  "Reel preview": "/assets/images/image_1.png",
  "रुणिचा धाम में बाबा रामदेव जी महाराज की वास्तविक समाधि":
    "/assets/images/image_2.png",
  "पूजा मंदिर में स्थापना रील": "/assets/images/image_2.png",
  "प्रातःकालीन आरती रील": "/assets/images/image_2.png",
};

const reelCardDetails = {
  "Baba Ramdev Ji Maharaj Instagram reel 1": {
    views: "1.5K",
    duration: "0:30",
    caption: "॥ जय माता दी ॥",
  },
  "Baba Ramdev Ji Maharaj Instagram reel 2": {
    views: "2.8K",
    duration: "0:28",
    caption: "॥ रामलला की आरती ॥",
  },
  "Baba Ramdev Ji Maharaj Instagram reel 3": {
    views: "3.2K",
    duration: "0:32",
    caption: "॥ प्रेरणा की कहानी ॥",
  },
  "Baba Ramdev Ji Maharaj Instagram reel 4": {
    views: "1.1K",
    duration: "0:20",
    caption: "॥ Keep Going ॥",
  },
};

const whatsappEnquiryUrl = "https://wa.me/917976653204";

function renderReelCard(node) {
  const reel = reelCardDetails[node.attribs.title];
  const iframeProps = attributesToProps(node.attribs);
  iframeProps.className = "absolute border-0";
  iframeProps.style = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "calc(100% + 16px)",
    height: "100%",
  };

  const icon = (name, className) =>
    createElement(
      "span",
      {
        className: `material-symbols-outlined ${className}`,
        "aria-hidden": "true",
      },
      name,
    );

  return createElement(
    "div",
    { className: "absolute inset-0 overflow-hidden" },
    createElement("iframe", iframeProps),
    createElement(
      "div",
      {
        className: "pointer-events-none absolute inset-0 text-white",
      },
      createElement(
        "div",
        {
          className:
            "absolute inset-x-0 top-0 flex items-center justify-between bg-dark-brown px-3 py-3",
        },
        createElement(
          "a",
          {
            className:
              "pointer-events-auto flex min-w-0 items-center gap-2 text-inherit no-underline",
            href: "https://www.instagram.com/ramdhani_ni_mahima/",
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "Ramdhani Ni Mahima Instagram profile",
          },
          createElement(
            "span",
            {
              className:
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-temple-gold bg-dark-brown text-[10px] font-bold text-temple-gold",
            },
            "VD",
          ),
          createElement(
            "div",
            { className: "min-w-0 leading-tight" },
            createElement(
              "p",
              { className: "truncate text-xs font-semibold" },
              "Ramdhani Ni Mahima",
            ),
            createElement(
              "p",
              { className: "text-[11px] text-white/85" },
              "Original Audio",
            ),
          ),
        ),
        icon("movie", "text-2xl"),
      ),
      createElement(
        "div",
        {
          className:
            "absolute inset-x-0 bottom-0 bg-black px-3 pb-4 pt-3 text-center",
        },
        createElement(
          "div",
          { className: "mb-3 flex items-center justify-between text-xs" },
          createElement(
            "span",
            { className: "flex items-center gap-1" },
            icon("visibility", "text-base"),
            reel.views,
          ),
          createElement(
            "span",
            { className: "rounded-full bg-black/70 px-2 py-0.5" },
            reel.duration,
          ),
        ),
        createElement(
          "p",
          { className: "text-sm font-bold leading-tight sm:text-base" },
          reel.caption,
        ),
        createElement("div", {
          className: "mx-auto mt-3 h-1 w-16 rounded-full bg-temple-gold",
        }),
      ),
    ),
  );
}

function parseArguments(source, event) {
  const args = [];
  const matcher =
    /\s*(?:'((?:\\.|[^'])*)'|"((?:\\.|[^"])*)"|(-?\d+(?:\.\d+)?)|(this|event))\s*(?:,|$)/y;
  let position = 0;

  while (position < source.length) {
    matcher.lastIndex = position;
    const match = matcher.exec(source);
    if (!match) return [];
    args.push(
      match[1] !== undefined
        ? match[1]
        : match[2] !== undefined
          ? match[2]
          : match[3] !== undefined
            ? Number(match[3])
            : match[4] === "this"
              ? event.currentTarget
              : event,
    );
    position = matcher.lastIndex;
  }

  return args;
}

function handleInlineHandler(source, event) {
  const calls = [...source.matchAll(/([A-Za-z_$][\w$]*)\(([^()]*)\)/g)];
  for (const [, name, argumentSource] of calls) {
    if (!allowedHandlers.has(name) || typeof window[name] !== "function")
      continue;
    window[name](...parseArguments(argumentSource, event));
  }
  if (/\breturn\s+false\b/.test(source)) event.preventDefault();
}

function renderPage() {
  const markup = pageMarkup
    .replace(
      "grid grid-cols-2 lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg",
      "grid grid-flow-col auto-cols-[min(240px,100%)] gap-gutter-md overflow-x-auto snap-x snap-mandatory pb-2 lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-4 lg:overflow-visible lg:pb-0 lg:gap-gutter-lg",
    )
    .replace(
      '<input type="text" required',
      '<input name="name" type="text" required',
    )
    .replace(
      '<input type="tel" required',
      '<input name="phone" type="tel" required',
    )
    .replace(
      '<textarea rows="2" required',
      '<textarea name="address" rows="2" required',
    );

  const options = {
    replace(node) {
      if (node.type !== "tag") return;
      if (node.name === "iframe" && reelCardDetails[node.attribs.title]) {
        return renderReelCard(node);
      }

      const props = attributesToProps(node.attribs);
      const isWhatsAppLink =
        node.name === "a" &&
        node.attribs.class?.includes("border-whatsapp-green");
      if (isWhatsAppLink) {
        props.href = whatsappEnquiryUrl;
        props.target = "_blank";
        props.rel = "noopener noreferrer";
      }
      if (node.attribs.class?.startsWith("relative aspect-[9/16] rounded-lg")) {
        props.className += " snap-start";
      }
      if (node.name === "img" && localImageByAlt[node.attribs.alt]) {
        props.src = localImageByAlt[node.attribs.alt];
      }
      if (node.name === "section" && node.attribs.id === "home") {
        props.className += " min-h-[calc(100svh-7rem)] flex items-center";
      }

      const inlineClick = node.attribs.onclick;
      const inlineSubmit = node.attribs.onsubmit;
      delete props.onClick;
      delete props.onSubmit;
      delete props.onclick;
      delete props.onsubmit;

      if (inlineClick && !isWhatsAppLink)
        props.onClick = (event) => handleInlineHandler(inlineClick, event);
      if (inlineSubmit)
        props.onSubmit = (event) => handleInlineHandler(inlineSubmit, event);

      if (node.name === "textarea") {
        props.defaultValue = node.children
          .map((child) => child.data || "")
          .join("");
        return createElement(node.name, props);
      }

      if (node.children.length === 0) return createElement(node.name, props);
      return createElement(
        node.name,
        props,
        domToReact(node.children, options),
      );
    },
  };

  return createElement(
    "div",
    { className: "pb-24 md:pb-0" },
    parse(markup, options),
  );
}

export default function App() {
  useEffect(() => {
    window.__API_BASE_URL__ = import.meta.env.VITE_API_URL || "";
    window.__ORDER_SUCCESS_MESSAGE__ = document
      .getElementById("order-feedback")
      .textContent.trim();
    window.__GENERATE_ORDER_RECEIPT__ = generateOrderReceiptPdf;

    const script = document.createElement("script");
    script.textContent = legacyBehavior;
    document.body.appendChild(script);

    return () => {
      script.remove();
      delete window.__API_BASE_URL__;
      delete window.__ORDER_SUCCESS_MESSAGE__;
      delete window.__GENERATE_ORDER_RECEIPT__;
    };
  }, []);

  return renderPage();
}
