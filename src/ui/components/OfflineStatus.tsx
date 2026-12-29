import { useEffect, useState } from "react";
import { bodyUrl, wearerOf } from "../../library/bodies";
import { sweaterById } from "../../library/catalogue";
import { editionKnitting, editionOf, editionUrl } from "../../library/editions";
import { shapeOf, shapeUrl } from "../../library/shapes";
import { earthOf, listProjects } from "../../projects/projects";

export default function OfflineStatus() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let alive = true;
    const say = (text: string) => { if (alive) setMessage(text); };
    // A release takes over as soon as it is downloaded; a page open on the last one says so.
    const updating = navigator.serviceWorker.controller !== null;
    const updated = () => {
      if (updating) say("A newer version of Sweat Shop is ready. Reload the page to use it.");
    };
    navigator.serviceWorker.addEventListener("controllerchange", updated);
    say("Downloading the site for offline knitting…");
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL, updateViaCache: "none",
    }).then(registration => {
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "redundant" && !registration.active) {
            say("Offline download failed. Reopen this page online to try again.");
          }
        });
      });
      navigator.serviceWorker.ready.then(async (ready) => {
        // A project's pattern fetched before the worker was up is kept now: see scripts/service-worker.js.
        const keep = listProjects().flatMap((project) => {
          // How its size is worn, and by whom: see ui/useShape.
          const size = sweaterById(project.sweaterId)?.sizes.find((one) => one.id === project.sizeId);
          const shape = shapeOf(project.sweaterId, project.sizeId);
          const worn = size && shape ? [shapeUrl(shape), bodyUrl(wearerOf(size))] : [];
          const edition = editionOf(project);
          // Knitting that is the project's own is on the device already, and at no address: see library/editions/own.
          if (!edition || project.fit || earthOf(project)) return worn;
          // Knitted from the bottom up, it is drawn as the edition it was turned over from, where that is known yet: see SweaterModel.
          const twin = project.bottomUp ? editionKnitting(project.sweaterId, project.sizeId, edition)?.twins?.from : undefined;
          return [...worn, ...[edition, ...(twin ? [twin] : [])].map((one) => editionUrl(project.sweaterId, project.sizeId, one))];
        });
        await new Promise<void>((kept) => {
          const { port1, port2 } = new MessageChannel();
          port1.onmessage = () => kept();
          setTimeout(kept, 10_000);
          ready.active?.postMessage({ keep }, [port2]);
        });
        say("Ready for offline knitting. External pattern and yarn links need an internet connection.");
      });
    }).catch(() => say("Offline access is unavailable in this browser. Your projects are still saved locally when browser storage is available."));
    return () => {
      alive = false;
      navigator.serviceWorker.removeEventListener("controllerchange", updated);
    };
  }, []);
  return message ? <p className="quiet" role="status">{message}</p> : null;
}
