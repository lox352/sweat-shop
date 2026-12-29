import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { familyOf, offered, sweaterById } from "../../library/catalogue";
import {
  Project,
  bareIdFor,
  chartPath,
  overviewPath,
  listProjects,
  projectsChanged,
  renameProject,
  deleteProject,
} from "../../projects/projects";
import { countedAt, yokeRounds } from "../../reading/counted";
import { useKnitting, usePlaces } from "../useSweater";
import KnittingBoundary from "./KnittingBoundary";
import type { SweaterStitches } from "../../pattern/knitted";
import type { Design } from "../../pattern/design";
import { editionOf } from "../../library/editions";
import { positionOf, totals } from "../../reading/progress";
import type { SoFar } from "../../reading/places";
import { colourwayLabel, paletteOf, trimmed } from "../../reading/palette";
import PageLayout from "./ui/PageLayout";
import Button from "./ui/Button";
import Dialog from "./ui/Dialog";
import NameDialog from "./ui/NameDialog";
import BodyStrip from "./BodyStrip";
import { cardPicture } from "./bodyPicture";
import { useKnittingTime } from "../useKnittingTime";
import { formatDate, timeLine } from "../../projects/timing/format";
import { safariTab } from "../../projects/keeping";
import { updateSettings, useSettings } from "../../projects/settings";
import "./Home.css";

/** How far through a project is, and what it is called. */
const describe = (project: Project, sweater: Design, built: SweaterStitches, soFar: SoFar) => {
  const size = sweater.sizes.find((s) => s.id === project.sizeId) ?? sweater.sizes[0];
  const { stitches } = built;
  // Counted as the project's own pages count it, from the beginning of the round in force, each piece where it is.
  const { index } = countedAt(sweater, built, soFar);
  const counts = totals(index, soFar);
  const position = positionOf(stitches, soFar.progress, index);
  const colourway = trimmed(sweater.colourways.find((c) => c.id === project.colourwayId) ?? sweater.colourways[0], project.trim);
  return { sweater, counts, position, colourway, size, stitches };
};

type CardProps = { project: Project; onRename: () => void; onDelete: () => void };

/** A project's card, once its knitting is to hand: see useKnitting. A project of a design no longer known has none. */
const ProjectCard: React.FC<CardProps> = (props) => {
  const sweater = sweaterById(props.project.sweaterId);
  return sweater ? (
    <KnittingBoundary compact>
      <Suspense fallback={<li className="project-card" aria-busy="true" />}>
        <KnownProjectCard {...props} sweater={sweater} />
      </Suspense>
    </KnittingBoundary>
  ) : null;
};

const KnownProjectCard: React.FC<CardProps & { sweater: Design }> = ({ project, onRename, onDelete, sweater: design }) => {
  const sizeId = (design.sizes.find((s) => s.id === project.sizeId) ?? design.sizes[0]).id;
  // The edition the project knits: see library/editions.
  const built = useKnitting(design, sizeId, editionOf(project), project.bottomUp);
  // Pictured as it is worn: knitted from the bottom up, as the same sweater from the top down that it was turned over from, whose first piece is the yoke.
  const pictured = useKnitting(design, sizeId, built.twins?.from ?? editionOf(project), project.bottomUp && !built.twins?.from);
  const { soFar } = usePlaces(built, project);
  const described = describe(project, design, built, soFar);
  const time = useKnittingTime(project.id, described.stitches, soFar);
  const { sweater, counts, position, colourway, size } = described;
  const id = bareIdFor(project.id);
  const palette = paletteOf(colourway, project.shades);
  const done = counts.percent >= 100;
  const status = done
    ? `Finished · ${counts.total.toLocaleString()} stitches`
    : `${position.piece ? `${position.piece.label}, round ${position.row} · ` : ""}` +
      `started ${formatDate(project.startedAt)}`;

  /*
   * The yoke in this project's own wool, with a line along its foot for how
   * far through the whole sweater the knitting is. The card opens the jumper;
   * its button goes straight to the needles; and beside that, quietly, it is
   * renamed or deleted without being opened first.
   */
  return (
    <li className="project-card">
      <Link to={overviewPath(id)} className="project-card-body">
        <span className="project-card-picture">
          <BodyStrip stitches={pictured.stitches} rounds={yokeRounds(pictured)} palette={palette} front={cardPicture(pictured, !!sweater.globe)} className="design-card-body" />
          <span className="project-card-bar" aria-hidden="true">
            <span style={{ width: `${counts.percent}%` }} />
          </span>
        </span>
        <span className="project-card-text">
          <strong>{project.name ?? sweater.name}</strong>
          <span className="quiet">
            {project.name ? `${sweater.name} · ` : ""}
            {size.label}
            {project.bottomUp ? " · bottom up" : ""} · {colourwayLabel(colourway, project.shades)}
          </span>
          <span className="quiet">
            {done
              ? status
              : `${counts.worked > 0 && counts.percent < 1 ? "Under 1" : Math.floor(counts.percent)}% knitted · ${status}`}
          </span>
          {time && <span className="quiet">{timeLine(time, done)}</span>}
        </span>
      </Link>
      <div className="project-card-actions">
        {!done && (
          <Link to={chartPath(id, true)} className="btn btn-primary">
            {counts.worked > 0 ? "Keep knitting" : "Start knitting"}
          </Link>
        )}
        <span className="project-card-manage">
          <Button variant="quiet" aria-label={`Rename ${project.name ?? sweater.name}`} onClick={onRename}>
            Rename
          </Button>
          <Button variant="quiet" aria-label={`Delete ${project.name ?? sweater.name}`} onClick={onDelete}>
            Delete
          </Button>
        </span>
      </div>
    </li>
  );
};

/** A design's yoke, in its first colourway, across its card - or its front, where it is a picture down the front: see cardPicture. */
const DesignStrip: React.FC<{ sweater: Design }> = ({ sweater }) => {
  const built = useKnitting(sweater, sweater.sizes[0].id);
  const palette = useMemo(() => paletteOf(sweater.colourways[0]), [sweater]);
  return <BodyStrip stitches={built.stitches} rounds={yokeRounds(built)} palette={palette} front={cardPicture(built, !!sweater.globe)} className="design-card-body" />;
};

const Home: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [renaming, setRenaming] = useState<Project>();
  const [deleting, setDeleting] = useState<Project>();

  const refresh = useCallback(() => setProjects(listProjects()), []);
  const { homeScreenSaid } = useSettings();
  const device = safariTab();

  useEffect(() => {
    refresh();
    window.addEventListener(projectsChanged, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(projectsChanged, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return (
    <PageLayout
      home
      title="Sweat Shop"
      eyebrow="Fair Isle yokes, from the top down or the bottom up"
      lede={
        <>
          A place to knit a Fair Isle jumper. Pick a design, a size and your
          wool, and watch the sweater come up stitch by stitch as you knit it.
        </>
      }
    >
      {projects.length > 0 && (
        <section className="section">
          <h2>On your needles</h2>
          <ul className="project-list">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onRename={() => setRenaming(project)} onDelete={() => setDeleting(project)} />
            ))}
          </ul>
          {/* Said once, where it is so: in Safari, to a knitter with something to lose, and as their device does it (see projects/keeping). */}
          {device && !homeScreenSaid && (
            <aside className="keep-note" aria-label="Keeping your jumpers">
              {device === "mac" ? (
                <>
                  {/* A Mac has no Home Screen; and that an app in its Dock is spared Safari's week, as one on a Home Screen is, nobody says. So the link and the backup first, which keep a jumper wherever it is. */}
                  <p>
                    <strong>Safari clears what a site keeps once a week has gone by unopened</strong>, and your jumpers with it. A jumper's link makes it
                    again: copy it from the jumper's page and keep it somewhere, or save a backup from Settings.
                  </p>
                  <p className="quiet">
                    Sweat Shop can also be an app of its own on this Mac: File, then Add to Dock. It keeps its own jumpers apart from Safari's, so one
                    started here is brought across by its link, opened from Settings there.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Safari clears what a site keeps once a week has gone by unopened</strong>, and your jumpers with it. Add Sweat Shop to your
                    Home Screen - Share, then Add to Home Screen - and it is an app of its own on this {device === "ipad" ? "iPad" : "iPhone"}, which
                    keeps them.
                  </p>
                  <p className="quiet">
                    A jumper started here is brought across by its link: copy it from the jumper's page here, and open it from Settings there.
                  </p>
                </>
              )}
              <Button variant="quiet" onClick={() => updateSettings({ homeScreenSaid: true })}>
                Understood
              </Button>
            </aside>
          )}
        </section>
      )}

      <div className="peerie-rule" aria-hidden="true" />

      <section className="section">
        <h2>The designs</h2>
        <ul className="design-list">
          {/* A family of designs - one jumper made different ways - is one card, its first design's, which its page opens as: see pattern/design's Family. */}
          {offered.map((sweater) => {
            const family = familyOf(sweater.id);
            return (
              <li key={family?.id ?? sweater.id}>
                <Link to={`/sweater/${sweater.id}`} className="design-card">
                  <KnittingBoundary compact>
                    <Suspense fallback={<div className="design-card-body" aria-busy="true" />}>
                      <DesignStrip sweater={sweater} />
                    </Suspense>
                  </KnittingBoundary>
                  <span className="design-card-text">
                    <span className="eyebrow">
                      {/* Two halves, each whole: on a narrow card the line breaks between them, not after a number. */}
                      <span>{sweater.sizes.length} sizes ·</span> <span>{sweater.colourways.length} colourways</span>
                    </span>
                    <strong>{family?.name ?? sweater.name}</strong>
                    <span className="quiet">{sweater.designer}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {renaming && (
        <NameDialog
          open
          title="Name this project"
          text="Something to tell it apart from the others."
          initialValue={renaming.name ?? ""}
          onCancel={() => setRenaming(undefined)}
          onConfirm={(name) => {
            renameProject(renaming.id, name);
            setRenaming(undefined);
          }}
        />
      )}
      {deleting && (
        <Dialog
          open
          title={`Delete ${deleting.name ?? sweaterById(deleting.sweaterId)?.name ?? "this project"}?`}
          text="This only forgets how far you had got. The design itself is not going anywhere."
          confirmLabel="Delete"
          confirmVariant="danger"
          onCancel={() => setDeleting(undefined)}
          onConfirm={() => {
            deleteProject(deleting.id);
            setDeleting(undefined);
          }}
        />
      )}
    </PageLayout>
  );
};

export default Home;
