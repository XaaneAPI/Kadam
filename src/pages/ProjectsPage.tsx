import { Check, Circle, FolderKanban, Plus } from "lucide-react";
import { useState } from "react";
import { Badge, Card, Modal, PageHeader, Progress } from "../components/UI";
import type { Project } from "../domain/types";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";

export function ProjectsPage() {
  const { data, update } = useApp();
  const [tab, setTab] = useState<"university" | "personal">("personal");
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [projectType, setProjectType] = useState<NonNullable<Project["projectType"]>>("portfolio");
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const projects = data.projects.filter((project) => project.category === tab);
  const openProject = data.projects.find((project) => project.id === openProjectId) ?? null;

  const toggle = (projectId: string, milestoneId: string) =>
    update((draft) => {
      const project = draft.projects.find((item) => item.id === projectId);
      const milestone = project?.milestones.find((item) => item.id === milestoneId);
      if (milestone) milestone.complete = !milestone.complete;
      if (project)
        project.progress = Math.round(
          (project.milestones.filter((item) => item.complete).length /
            Math.max(1, project.milestones.length)) *
            100
        );
      return draft;
    });

  const add = () => {
    update((draft) => {
      draft.projects.push({
        id: createId(),
        title: title.trim(),
        category: tab,
        projectType,
        progress: 0,
        milestones: [{ id: createId(), title: "Plan the first milestone", complete: false }]
      });
      return draft;
    });
    setAdding(false);
    setTitle("");
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Build and apply"
        title="Projects"
        description="Break meaningful work into visible milestones and keep evidence of what you built."
        actions={
          <button className="button primary" onClick={() => setAdding(true)}>
            <Plus size={18} /> New project
          </button>
        }
      />
      <div className="tabs">
        <button className={tab === "personal" ? "active" : ""} onClick={() => setTab("personal")}>
          Personal
        </button>
        <button
          className={tab === "university" ? "active" : ""}
          onClick={() => setTab("university")}
        >
          University
        </button>
      </div>
      <div className="project-grid">
        {projects.map((project) => (
          <Card key={project.id} className="project-card">
            <div className="card-title-row">
              <span className="soft-icon">
                <FolderKanban />
              </span>
              <Badge tone={project.progress === 100 ? "success" : "info"}>
                {project.progress === 100 ? "Complete" : "In progress"}
              </Badge>
            </div>
            <h2>{project.title}</h2>
            <Progress value={project.progress} label="Milestones" />
            <div className="milestone-list">
              {project.milestones.map((milestone) => (
                <button key={milestone.id} onClick={() => toggle(project.id, milestone.id)}>
                  {milestone.complete ? <Check className="success-icon" /> : <Circle />}
                  <span className={milestone.complete ? "struck" : ""}>{milestone.title}</span>
                </button>
              ))}
            </div>
            <button className="button secondary" onClick={() => setOpenProjectId(project.id)}>
              Open project workspace
            </button>
          </Card>
        ))}
        {!projects.length && (
          <Card>
            <div className="empty-state">
              <h3>No {tab} projects yet</h3>
              <p>
                Create a project when you have a real idea or assignment. A tiny finished project is
                a good start.
              </p>
              <button className="button primary" onClick={() => setAdding(true)}>
                Create project
              </button>
            </div>
          </Card>
        )}
      </div>
      {openProject && (
        <ProjectWorkspace
          project={openProject}
          onToggleMilestone={(milestoneId) => toggle(openProject.id, milestoneId)}
          onClose={() => setOpenProjectId(null)}
        />
      )}
      {adding && (
        <Modal title={`Create a ${tab} project`} onClose={() => setAdding(false)}>
          <div className="form-stack">
            <label>
              Project title
              <input
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What will you build?"
              />
            </label>
            <label>
              Project type
              <select
                value={projectType}
                onChange={(event) =>
                  setProjectType(event.target.value as NonNullable<Project["projectType"]>)
                }
              >
                <option value="first_year_mini">First-year mini project</option>
                <option value="subject">Subject project</option>
                <option value="laboratory">Laboratory project</option>
                <option value="hackathon">Hackathon</option>
                <option value="group">Group project</option>
                <option value="internship">Internship</option>
                <option value="third_year">Third-year project</option>
                <option value="capstone">Final-year capstone</option>
                <option value="portfolio">Personal portfolio project</option>
              </select>
            </label>
            <div className="modal-actions">
              <button className="button ghost" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button className="button primary" disabled={!title.trim()} onClick={add}>
                Create project
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/**
 * The project workspace reached from "Open project workspace": milestones the student
 * can tick off, where the code lives, and what they learned building it.
 */
function ProjectWorkspace({
  project,
  onToggleMilestone,
  onClose
}: {
  project: Project;
  onToggleMilestone: (milestoneId: string) => void;
  onClose: () => void;
}) {
  const { update } = useApp();
  const [milestone, setMilestone] = useState("");
  const [repoUrl, setRepoUrl] = useState(project.repoUrl ?? "");
  const [reflection, setReflection] = useState(project.reflection ?? "");

  const patch = (recipe: (target: Project) => void) =>
    update((draft) => {
      const found = draft.projects.find((item) => item.id === project.id);
      if (found) recipe(found);
      return draft;
    });

  const addMilestone = () => {
    const title = milestone.trim();
    if (!title) return;
    patch((target) => {
      target.milestones.push({ id: createId(), title, complete: false });
      target.progress = Math.round(
        (target.milestones.filter((item) => item.complete).length /
          Math.max(1, target.milestones.length)) *
          100
      );
    });
    setMilestone("");
  };

  return (
    <Modal title={project.title} onClose={onClose} wide>
      <div className="form-stack">
        <Progress value={project.progress} label="Milestones complete" />
        <div>
          <h3>Milestones</h3>
          <div className="milestone-list">
            {project.milestones.map((item) => (
              <button key={item.id} onClick={() => onToggleMilestone(item.id)}>
                {item.complete ? <Check className="success-icon" /> : <Circle />}
                <span className={item.complete ? "struck" : ""}>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
        <label>
          Add a milestone
          <input
            value={milestone}
            onChange={(event) => setMilestone(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addMilestone();
              }
            }}
            placeholder="For example, make the calculator handle division by zero"
          />
        </label>
        <label>
          Repository link (optional)
          <input
            value={repoUrl}
            onChange={(event) => setRepoUrl(event.target.value)}
            onBlur={() =>
              patch((target) => {
                target.repoUrl = repoUrl.trim() || undefined;
              })
            }
            placeholder="https://github.com/your-name/your-project"
          />
        </label>
        <div className="project-lifecycle-grid">
          <ProjectTextField
            label="Problem statement"
            value={project.problemStatement}
            placeholder="What specific problem does this project address?"
            onSave={(value) => patch((target) => (target.problemStatement = value))}
          />
          <ProjectTextField
            label="Motivation"
            value={project.motivation}
            placeholder="Why is this worth building?"
            onSave={(value) => patch((target) => (target.motivation = value))}
          />
          <ProjectTextField
            label="Requirements"
            value={project.requirements}
            placeholder="List testable functional and quality requirements."
            onSave={(value) => patch((target) => (target.requirements = value))}
          />
          <ProjectTextField
            label="Research and feasibility"
            value={project.research}
            placeholder="Record sources, constraints, assumptions, and feasibility findings."
            onSave={(value) =>
              patch((target) => {
                target.research = value;
                target.feasibility = value;
              })
            }
          />
          <ProjectTextField
            label="Architecture"
            value={project.architecture}
            placeholder="Components, data flow, dependencies, and trade-offs."
            onSave={(value) => patch((target) => (target.architecture = value))}
          />
          <ProjectTextField
            label="Testing evidence"
            value={project.testingEvidence}
            placeholder="Tests run, expected results, defects, and screenshots or file locations."
            onSave={(value) => patch((target) => (target.testingEvidence = value))}
          />
          <ProjectTextField
            label="Individual contribution"
            value={project.individualContribution}
            placeholder="Only work you personally completed."
            onSave={(value) => patch((target) => (target.individualContribution = value))}
          />
          <ProjectTextField
            label="Teacher feedback"
            value={project.teacherFeedback}
            placeholder="Record feedback accurately; do not rewrite it as an achievement."
            onSave={(value) => patch((target) => (target.teacherFeedback = value))}
          />
          <ProjectTextField
            label="Portfolio summary"
            value={project.portfolioSummary}
            placeholder="A factual résumé-ready summary based on the evidence above."
            onSave={(value) => patch((target) => (target.portfolioSummary = value))}
          />
        </div>
        <label>
          What did you learn building this? (optional)
          <textarea
            value={reflection}
            onChange={(event) => setReflection(event.target.value)}
            onBlur={() =>
              patch((target) => {
                target.reflection = reflection.trim() || undefined;
              })
            }
            placeholder="One thing that broke, and how you fixed it. This is what interviews ask about."
            rows={3}
          />
        </label>
        <div className="modal-actions">
          <button className="button ghost" onClick={onClose}>
            Close
          </button>
          <button className="button primary" disabled={!milestone.trim()} onClick={addMilestone}>
            <Plus size={17} /> Add milestone
          </button>
        </div>
      </div>
    </Modal>
  );
}

function ProjectTextField({
  label,
  value,
  placeholder,
  onSave
}: {
  label: string;
  value?: string;
  placeholder: string;
  onSave: (value: string | undefined) => void;
}) {
  return (
    <label>
      {label}
      <textarea
        defaultValue={value ?? ""}
        placeholder={placeholder}
        rows={3}
        onBlur={(event) => onSave(event.target.value.trim() || undefined)}
      />
    </label>
  );
}
