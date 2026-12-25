import { createElement, useEffect, useRef, useState } from "react";
import parse, { attributesToProps, domToReact } from "html-react-parser";
import pageMarkup from "./pageMarkup.js";
import generateOrderReceiptPdf from "./receipt.js";
import legacyBehavior from "./legacyBehavior.js?raw";
import "./reels.css";
import "./referenceMandala.css";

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
    thumbnail: "/assets/reels/reel-1.jpg",
    profileImage: "/assets/reels/profile-ramadhani_ni_mahima.jpg",
    author: "Ramadhani ni Mahima",
    caption: "Baba sabki sunte hai ❤️",
  },
  "Baba Ramdev Ji Maharaj Instagram reel 2": {
    thumbnail: "/assets/reels/reel-2.jpg",
    profileImage: "/assets/reels/profile-ramadhani_ni_mahima.jpg",
    author: "Ramadhani ni Mahima",
    caption: "Baba se jo maangte hai vo milta he",
  },
  "Baba Ramdev Ji Maharaj Instagram reel 3": {
    thumbnail: "/assets/reels/reel-3.jpg",
    profileImage: "/assets/reels/profile-ramadhani_ni_mahima.jpg",
    author: "Ramadhani ni Mahima",
    caption: "Baba Ramdev ji ke parche 🙏 jai baba ri sa",
  },
  "Baba Ramdev Ji Maharaj Instagram reel 4": {
    thumbnail: "/assets/reels/reel-4.jpg",
    profileImage: "/assets/reels/profile-lifewith.kapil.jpg",
    author: "Kapil vyas",
    caption: "Baba Ramdev ji Temple, Jodhpur ❤️",
  },
};

const whatsappEnquiryUrl = "https://wa.me/917976653204";

function isFloralOrnament(node) {
  return node.name === "svg" && node.children?.some(
    (child) => child.name === "use" && child.attribs?.href?.startsWith("#floral-"),
  );
}

function ReelCard({ title, embedUrl, reel }) {
  const dialogRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const reelUrl = embedUrl.replace(/\/embed\/?$/, "/");

  function openPlayer() {
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  return (
    <div className="reel-card-wrap">
      <button
        type="button"
        className="reel-card"
        onClick={openPlayer}
        aria-label={title + " खोलें"}
        aria-haspopup="dialog"
      >
        <span className="reel-card__header">
          <span className="reel-card__avatar" aria-hidden="true">
            <img src={reel.profileImage} alt="" loading="lazy" />
          </span>
          <span className="reel-card__identity">
            <strong>{reel.author}</strong>
            <small>Instagram Reel</small>
          </span>
          <svg className="reel-card__mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
            <path d="M3 9h18M8 3l4 6M15 3l4 6" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
        <img className="reel-card__image" src={reel.thumbnail} alt="" loading="lazy" />
        <span className="reel-card__footer">
          <strong>{reel.caption}</strong>
          <span className="reel-card__line" />
        </span>
      </button>
      <dialog
        ref={dialogRef}
        className="reel-dialog"
        aria-label={title}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="reel-dialog__bar">
          <strong>{reel.author}</strong>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="बंद करें">✕</button>
        </div>
        {isOpen && (
          <iframe
            className="reel-dialog__frame"
            src={embedUrl}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
        <a className="reel-dialog__link" href={reelUrl} target="_blank" rel="noopener noreferrer">
          Instagram पर देखें ↗
        </a>
      </dialog>
    </div>
  );
}

function renderReelCard(node) {
  const title = node.attribs.title;
  return <ReelCard title={title} embedUrl={node.attribs.src} reel={reelCardDetails[title]} />;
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
      "reel-grid",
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
      if (isFloralOrnament(node)) {
        return <></>;
      }
      if (
        node.name === "a" &&
        node.attribs.class?.split(/\s+/).includes("fixed") &&
        node.attribs.class.includes("border-whatsapp-green")
      ) {
        return <></>;
      }
      if (node.name === "iframe" && reelCardDetails[node.attribs.title]) {
        return renderReelCard(node);
      }

      const props = attributesToProps(node.attribs);
      if (
        node.name === "section" &&
        node.attribs.id !== "home" &&
        node.children.some(isFloralOrnament)
      ) {
        props.className += " reference-mandala-section";
      }
      const isWhatsAppLink =
        node.name === "a" &&
        node.attribs.class?.includes("border-whatsapp-green");
      if (isWhatsAppLink) {
        props.href = whatsappEnquiryUrl;
        props.target = "_blank";
        props.rel = "noopener noreferrer";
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
