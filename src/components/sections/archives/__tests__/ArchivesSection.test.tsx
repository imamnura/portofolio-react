import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DATA, DICT } from "../../../../constants";
import type { Lang } from "../../../../constants/dictionary";
import { LangProvider } from "../../../../hooks/useLang";
import { ModalsProvider, useModals } from "../../../../hooks/useModals";
import { ProjectModal } from "../../../modals/ProjectModal";
import { ArchivesSection } from "../ArchivesSection";

const t = DICT.en;
const projects = DATA.projects;
const liveProjects = projects.filter((p) => p.demoUrl.startsWith("http"));
const deadProjects = projects.filter((p) => p.demoUrl === "#");

function OpenedProbe() {
  const { project } = useModals();
  return <output data-testid="opened">{project?.title ?? ""}</output>;
}

function ModalHost() {
  const { project, closeAll } = useModals();
  return project ? <ProjectModal project={project} onClose={closeAll} /> : null;
}

function renderSection(lang: Lang = "en", withModal = false) {
  return render(
    <LangProvider initial={lang}>
      <ModalsProvider>
        <ArchivesSection />
        <OpenedProbe />
        {withModal ? <ModalHost /> : null}
      </ModalsProvider>
    </LangProvider>,
  );
}

const cardFor = (title: string) => screen.getByRole("article", { name: title });

afterEach(() => {
  document.body.style.overflow = "";
});

describe("ArchivesSection", () => {
  it("renders #archives labelled by the localized title with one dossier per project", () => {
    const { container } = renderSection();
    const section = screen.getByRole("region", { name: t.sections.archives.title });
    expect(section).toHaveAttribute("id", "archives");
    expect(container.querySelector("#archives")).toBe(section);
    const cards = within(section).getAllByRole("article");
    expect(cards).toHaveLength(6);
    expect(cards.map((c) => within(c).getByRole("heading", { level: 3 }).textContent)).toEqual(
      projects.map((p) => p.title),
    );
  });

  it("shows a dossier number, English description and every tag on each card", () => {
    renderSection();
    projects.forEach((p, i) => {
      const card = cardFor(p.title);
      expect(within(card).getByText(String(i + 1).padStart(2, "0"))).toBeInTheDocument();
      expect(within(card).getByText(p.descEn)).toBeInTheDocument();
      expect(within(card).queryByText(p.descId)).not.toBeInTheDocument();
      const tags = within(card).getByRole("list", { name: t.archives2.stack });
      expect(
        within(tags)
          .getAllByRole("listitem")
          .map((li) => li.textContent),
      ).toEqual(p.tags);
    });
  });

  it("uses Indonesian copy in id", () => {
    renderSection("id");
    expect(
      screen.getByRole("region", { name: DICT.id.sections.archives.title }),
    ).toBeInTheDocument();
    const card = cardFor(projects[0].title);
    expect(within(card).getByText(projects[0].descId)).toBeInTheDocument();
    expect(
      within(card).getByRole("button", { name: `${DICT.id.archives2.open}: ${projects[0].title}` }),
    ).toBeInTheDocument();
    expect(screen.queryByText(t.archives2.open)).not.toBeInTheDocument();
  });

  it("renders the preview image lazily with intrinsic size and decorative alt", () => {
    renderSection();
    for (const p of projects) {
      const img = cardFor(p.title).querySelector("img")!;
      expect(img).toHaveAttribute("src", p.images[0]);
      expect(img).toHaveAttribute("alt", "");
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
    }
  });

  it("opens the project via useModals when the card button is clicked", async () => {
    const user = userEvent.setup();
    renderSection();
    const target = projects[2];
    await user.click(
      within(cardFor(target.title)).getByRole("button", {
        name: `${t.archives2.open}: ${target.title}`,
      }),
    );
    expect(screen.getByTestId("opened")).toHaveTextContent(target.title);
  });

  it("opens the dossier with the keyboard and returns focus to the card button", async () => {
    const user = userEvent.setup();
    renderSection("en", true);
    const target = projects[0];
    const button = within(cardFor(target.title)).getByRole("button", {
      name: `${t.archives2.open}: ${target.title}`,
    });
    button.focus();
    await user.keyboard("{Enter}");
    const dialog = screen.getByRole("dialog", { name: target.title });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(button);
  });

  it("links to the live demo only for real http URLs", () => {
    renderSection();
    expect(liveProjects.length).toBeGreaterThan(0);
    for (const p of liveProjects) {
      const links = within(cardFor(p.title)).getAllByRole("link");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAccessibleName(`${t.archives2.live}: ${p.title}`);
      expect(links[0]).toHaveAttribute("href", p.demoUrl);
      expect(links[0]).toHaveAttribute("target", "_blank");
      expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it('never renders a dead live link for demoUrl "#" (card or modal)', async () => {
    const user = userEvent.setup();
    const { container } = renderSection("en", true);
    expect(deadProjects.length).toBeGreaterThan(0);
    expect(container.querySelector('a[href="#"]')).toBeNull();
    for (const p of deadProjects) {
      expect(within(cardFor(p.title)).queryAllByRole("link")).toHaveLength(0);
    }

    const target = deadProjects[0];
    await user.click(
      within(cardFor(target.title)).getByRole("button", {
        name: `${t.archives2.open}: ${target.title}`,
      }),
    );
    const dialog = screen.getByRole("dialog", { name: target.title });
    expect(within(dialog).queryAllByRole("link")).toHaveLength(0);
    expect(document.querySelector('a[href="#"]')).toBeNull();
  });

  it("closes the opened dossier with Escape", async () => {
    const user = userEvent.setup();
    renderSection("en", true);
    await user.click(
      within(cardFor(projects[1].title)).getByRole("button", {
        name: `${t.archives2.open}: ${projects[1].title}`,
      }),
    );
    expect(screen.getByRole("dialog", { name: projects[1].title })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("opened")).toHaveTextContent("");
  });
});
