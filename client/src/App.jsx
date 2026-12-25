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

      const props = attributesToProps(node.attribs);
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

      if (inlineClick)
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

  return parse(markup, options);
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
