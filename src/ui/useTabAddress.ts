import { useCallback, useEffect, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import type { PagesHandle } from "./components/ui/Pages";

/**
 * The tab of a page laid out in pages (see Pages), kept in its address.
 *
 * The tab shown is the pages' own to know, and changes at once. It is part
 * of the address too, so a reload keeps it - but written there after, once
 * the pages have come to rest, and replacing what was there, so back leaves
 * the page and does not walk its tabs. The first tab is the address without
 * one. An address that comes to ask for another tab while the page is open -
 * back or forward, a link followed - is gone to.
 *
 * `renamed` is tabs an older address may ask for, and where each is now: a
 * tab, or a page of one.
 */
export const useTabAddress = <Tab extends string>(tabs: readonly Tab[], renamed: Record<string, readonly [tab: Tab, page: string]> = {}) => {
  const [params, setParams] = useSearchParams();
  const { pathname } = useLocation();
  const asked = params.get("tab");
  const [movedTo, wantedPage] = (asked ? renamed[asked] : undefined) ?? [];
  const wanted = tabs.find((tab) => tab === (movedTo ?? asked)) ?? tabs[0];
  const home = tabs[0];
  /** The tab the page opens on, and the page of it, where an older address asked for what is now one. */
  const first = useRef(wanted).current;
  const firstPage = useRef(wantedPage).current;
  const written = useRef<string>(first);
  /** The tab shown last, written yet or not. */
  const showing = useRef<string>(first);
  const settling = useRef<number>();
  const onShown = useCallback(
    (tab: string) => {
      showing.current = tab;
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(() => {
        if (written.current === tab) return;
        /*
         * Not once the knitter is on their way elsewhere - a tab tapped, and
         * at once the way on from it. The address changes at once and the
         * page a moment after, longer on a slow device: written in between,
         * the tab would be written over where they were going, and they
         * would be brought back here.
         */
        if (window.location.hash.slice(1).split("?")[0] !== pathname) return;
        written.current = tab;
        setParams(
          (now) => {
            const next = new URLSearchParams(now);
            if (tab === home) next.delete("tab");
            else next.set("tab", tab);
            return next;
          },
          { replace: true },
        );
      }, 600);
    },
    [setParams, home, pathname],
  );
  useEffect(() => () => window.clearTimeout(settling.current), []);
  /*
   * A tab shown while the page was on its way to another address of its own
   * (see keepingTab), and not written for being shown at the last: written
   * now it has come, as it would have been.
   */
  useEffect(() => {
    if (showing.current !== written.current) onShown(showing.current);
  }, [onShown]);
  /*
   * The query of an address with the tab shown in it, for the page to go to
   * another address of its own and stay on its tab (see Sweater's makeAs):
   * the tab is written there at once, as it is about to be, and not after.
   */
  const keepingTab = useCallback(
    (search: string) => {
      const next = new URLSearchParams(search);
      if (showing.current === home) next.delete("tab");
      else next.set("tab", showing.current);
      written.current = showing.current;
      const query = next.toString();
      return query ? `?${query}` : "";
    },
    [home],
  );
  const pager = useRef<PagesHandle>(null);
  const go = useCallback((tab: Tab, page?: string) => pager.current?.go(tab, page), []);
  useEffect(() => {
    if (wanted === written.current) return;
    written.current = wanted;
    pager.current?.go(wanted, wantedPage);
  }, [wanted, wantedPage]);
  return { first, firstPage, onShown, pager, go, keepingTab };
};
