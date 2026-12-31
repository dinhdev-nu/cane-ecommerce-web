// GSAP owns the shell's transform and opacity. These short-lived native
// animations leave the live controls, selection and focus in React's care.
const settle = "cubic-bezier(.37, 0, .63, 1)";
const enter = "cubic-bezier(.22, 1, .36, 1)";
const timings = {
  step: 230,
  result: 250,
  tab: 240,
  cancel: 210,
  choice: 180,
  copy: 170,
  quantity: 120,
  cart: 220,
  feedback: 160,
};

function layout(dialog: HTMLDialogElement) {
  const rows = new Map<HTMLElement, number>();
  const scale = dialog.getBoundingClientRect().width / dialog.offsetWidth || 1;
  // Local coordinates prevent a shift in a nested group from being applied twice.
  for (const group of dialog.querySelectorAll<HTMLElement>("[data-panel-flow]")) {
    const top = group.getBoundingClientRect().top;
    for (const child of group.children) {
      if (!(child instanceof HTMLElement) || !child.offsetHeight) continue;
      rows.set(child, (child.getBoundingClientRect().top - top) / scale + group.scrollTop);
    }
  }
  const tab = dialog.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
  const choice = dialog.querySelector<HTMLElement>(
    '[data-panel-choice], fieldset + [role="status"]',
  );
  const bank = dialog.querySelector<HTMLElement>('[data-panel-flow="bank"]');
  return {
    rows,
    height: dialog.offsetHeight,
    top: dialog.offsetTop,
    tab,
    choice,
    bank,
    bankHeight: bank?.offsetHeight ?? 0,
    tabHeight: tab?.offsetHeight ?? 0,
    choiceHeight: choice?.offsetHeight ?? 0,
  };
}

function transition(dialog: HTMLDialogElement, changes: MutationRecord[]) {
  const changed = (name: string) => changes.some((record) => record.attributeName === name);
  if (changed("data-panel-step")) {
    return dialog.querySelector('[data-panel-step="result"]') ? "result" : "step";
  }
  if (changed("aria-selected")) return "tab";
  if (changed("data-confirming")) return "cancel";
  if (changed("aria-pressed")) return "choice";
  if (changed("data-quantity")) return "quantity";
  if (dialog.dataset.motion === "cart") return "cart";
  if (
    changes.some(({ target }) => target instanceof Element && target.closest("[data-panel-copy]"))
  )
    return "copy";
  return "feedback";
}

export function animatePanelContent(dialog: HTMLDialogElement) {
  let previous = layout(dialog);
  const running = new Set<Animation>();
  let resizing: Animation | undefined;
  const shifts = new Map<HTMLElement, { animation: Animation; distance: number }>();

  function stop() {
    for (const animation of running) animation.cancel();
    shifts.clear();
    running.clear();
    resizing = undefined;
    dialog.removeAttribute("data-resizing");
  }

  function play(element: Element, frames: Keyframe[], duration: number, easing = enter) {
    const animation = element.animate(frames, { duration, easing });
    running.add(animation);
    animation.onfinish = () => {
      running.delete(animation);
      if (animation === resizing) {
        resizing = undefined;
        dialog.removeAttribute("data-resizing");
      }
      if (element instanceof HTMLElement && shifts.get(element)?.animation === animation)
        shifts.delete(element);
    };
    return animation;
  }

  // Ignore typing, text updates, scroll hints and GSAP's style writes.
  const observer = new MutationObserver((changes) => {
    const added = changes
      .flatMap(({ addedNodes }) => Array.from(addedNodes))
      .filter((node): node is HTMLElement => node instanceof HTMLElement);
    if (
      !added.length &&
      !changes.some(
        ({ attributeName, removedNodes }) =>
          attributeName || Array.from(removedNodes).some((node) => node instanceof HTMLElement),
      )
    )
      return;

    const kind = transition(dialog, changes);
    const duration = timings[kind];
    const old = previous;
    // Retarget from the current frame, including when the next tab is pressed
    // before the previous transition has settled.
    const height = resizing?.playState === "running" ? dialog.offsetHeight : old.height;
    for (const [row, { animation, distance }] of shifts) {
      const progress = animation.effect?.getComputedTiming().progress ?? 1;
      old.rows.set(row, (old.rows.get(row) ?? 0) + distance * (1 - progress));
    }
    stop();
    const next = layout(dialog);
    previous = next;
    const growth = next.height - height;
    if (growth) {
      // Only the fixed shell changes height. Its existing CSS anchors the cart
      // to the bottom, the order tabs to the top and checkout to the centre.
      dialog.setAttribute("data-resizing", "");
      resizing = play(
        dialog,
        [{ height: height + "px" }, { height: next.height + "px" }],
        duration,
        settle,
      );
    }

    function reveal(element: Element | null, x = 0, y = 0, opacity = 0) {
      if (!element) return;
      play(
        element,
        [
          { opacity, translate: x + "px " + y + "px" },
          { opacity: 1, translate: "0 0" },
        ],
        duration,
      );
    }
    function uncover(element: Element | null, amount: number) {
      if (!element || amount <= 0) return;
      play(
        element,
        [{ clipPath: "inset(-4px -4px " + amount + "px)" }, { clipPath: "inset(-4px)" }],
        duration,
        settle,
      );
    }

    if (kind === "step" || kind === "result") {
      const back = dialog.querySelector('[data-panel-step="details"]');
      for (const el of dialog.querySelectorAll("h2, [data-panel-kicker], [data-panel-step]")) {
        reveal(el, 0, kind === "result" ? 5 : back ? -6 : 6);
      }
      const mascot = dialog.querySelector("[data-panel-mascot]");
      if (mascot) {
        play(
          mascot,
          [
            { transform: "translateY(3px) rotate(-5deg)", transformOrigin: "50% 88%" },
            { transform: "none", transformOrigin: "50% 88%" },
          ],
          320,
          "cubic-bezier(.34, 1.56, .64, 1)",
        );
      }
      return;
    }

    // From loading to order details the anchor moves from centre to top.
    // Cancellation also swaps the item list for a compact summary. Move the
    // whole region so individual rows cannot overlap the new reason field.
    if (kind === "cancel" || (next.tab && !old.tab)) {
      if (old.top !== next.top)
        play(
          dialog,
          [{ translate: "0 " + (old.top - next.top) + "px" }, { translate: "0 0" }],
          duration,
          settle,
        );
      reveal(dialog.querySelector("h2"));
      if (kind === "cancel") reveal(next.tab);
      for (const el of added) reveal(el, 0, 3);
      return;
    }

    for (const [row, top] of next.rows) {
      const distance = (old.rows.get(row) ?? top) - top;
      if (Math.abs(distance) < 1) continue;
      const animation = play(
        row,
        [{ translate: "0 " + distance + "px" }, { translate: "0 0" }],
        duration,
        settle,
      );
      shifts.set(row, { animation, distance });
    }
    if (kind === "tab") {
      const forward =
        old.tab?.compareDocumentPosition(next.tab ?? dialog) === Node.DOCUMENT_POSITION_FOLLOWING;
      reveal(next.tab, forward ? 8 : -8);
      uncover(next.tab, Math.max(growth, next.tabHeight - old.tabHeight));
    } else if (kind === "choice") {
      reveal(next.choice);
      uncover(next.choice, Math.max(growth, next.choiceHeight - old.choiceHeight));
    } else if (kind === "quantity") {
      reveal(dialog.querySelector("[data-cart-total]"), 0, 0, 0.62);
      for (const { target, attributeName } of changes) {
        if (attributeName !== "data-quantity" || !(target instanceof Element)) continue;
        for (const el of target.querySelectorAll("p, [data-cart-line-price]"))
          reveal(el, 0, 0, 0.62);
      }
    } else {
      if (kind === "copy") uncover(next.bank, next.bankHeight - old.bankHeight);
      const prompt = changes.find(({ attributeName }) => attributeName === "data-error")?.target;
      if (prompt instanceof Element) reveal(prompt, 0, -2);
      const transfer = changes.find(
        ({ attributeName }) => attributeName === "data-panel-transfer",
      )?.target;
      if (transfer instanceof Element)
        reveal(transfer.querySelector(":scope > div:not([inert])"), 0, 3);
      for (const el of added) {
        if (el.matches("[data-cart-empty]")) reveal(el, 0, 2);
        if (!prompt && el.matches("[role=alert], [role=status]")) {
          reveal(el, 0, -2);
          const line = kind === "copy" || el.tagName === "SMALL";
          uncover(el, line ? el.offsetHeight : Math.min(el.offsetHeight, growth));
        }
      }
    }
  });
  observer.observe(dialog, {
    subtree: true,
    childList: true,
    attributeFilter: [
      "aria-selected",
      "data-panel-step",
      "data-panel-transfer",
      "data-confirming",
      "aria-pressed",
      "data-quantity",
      "data-error",
    ],
  });
  function resize() {
    stop();
    previous = layout(dialog);
  }
  window.addEventListener("resize", resize);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", resize);
    stop();
  };
}
